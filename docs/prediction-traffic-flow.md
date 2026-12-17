# Prediction Traffic Flow

> Reference doc. Describes the **existing** behavior of the prediction pipeline as implemented
> today across `engine.js`, `background.js`, and `content.js`. Not an implementation plan — if
> a change is needed, write a plan doc under `docs/superpowers/plans/` that references this one.

## 1. Overview

A "prediction" (which side — BIG/SMALL — and up to 3 candidate numbers to bet) can come from
one of two sources, gated by license status:

1. **Remote, licensed**: a signed request to the real backend
   (`https://server.wingoaibot.com/api/v1/extension/predict`), requiring a valid VIP key.
2. **Local, unlicensed**: a fully offline statistical/pattern engine
   (`getAutonomousSmartAiFallback`), used when no key is present, the key is malformed, or the
   remote call fails.

Both paths are reached through one entry point, `WingoEngine.generatePrediction(...)`, and both
return the same result shape, so every caller downstream is agnostic to which source produced it.

```
                        ┌─────────────────────────────────────────┐
                        │        WingoEngine.generatePrediction     │
                        │              (engine.js:350)               │
                        └───────────────────┬───────────────────────┘
                                             │
                 ┌───────────────────────────┼───────────────────────────┐
                 │                            │                            │
          no/invalid key                 valid key                  fetch() throws
                 │                            │                            │
                 ▼                            ▼                            ▼
       createLockedPrediction       POST server.wingoaibot.com   getAutonomousSmartAiFallback
      (🔒 VIP Key Required)         /api/v1/extension/predict     (local statistical engine,
                                             │                      only if key still valid)
                              ok && success && prediction?
                                   /                  \
                                 yes                   no
                                  │                     │
                                  ▼                     ▼
                         real prediction         createLockedPrediction
                         (cached in map2)          (server error message)
```

## 2. Entry point: `generatePrediction` — [engine.js:350-434](../engine.js#L350)

```js
async function generatePrediction(period, history, mode = 'AUTO', lossStreak = 0, opts = {})
```

Called with: current round `period`, recent `history` array, active `mode`/strategy string,
current Martingale `lossStreak`, and `opts.duration` (`30s`/`1m`/`3m`/`5m`).

Steps, in order:

1. **No period** → returns a `PENDING`/"Initializing" placeholder immediately. No network call.
2. **Cache check**: key = `${period}_${mode}_${lossStreak}`. If this exact combination was already
   resolved, the cached result is returned — no duplicate network traffic for retried calls on
   the same round/strategy/streak.
3. **Auth lookup**: `getAuthKeys()` → `{key, fingerprint}` (see §3). If no `fingerprint`,
   `generateFingerprint()` derives/reuses one (see §4).
4. **Key validation**: `key` must exist, start with `wb_`, and be ≥20 chars. If not →
   `createLockedPrediction(period, 'Valid VIP Key required...')` — **no network request is ever
   made** for an invalid/missing key. This is the sole gate on outbound traffic to the real
   server.
5. **Network request** (only reached with a structurally valid key) — see §5.
6. **Response handling** — see §6.
7. **Catch block** (network error, timeout, abort) — see §7.

## 3. `getAuthKeys()` — [engine.js:240-275](../engine.js#L240)

Resolves `{key, fingerprint}` by trying, in order:

1. Page context: `window.__WINGO_SEC_AUTH__.key` → `localStorage['wingo_access_key']` →
   `localStorage['vip_access_key']` (fingerprint has the equivalent chain).
2. Extension context: `chrome.storage.local.get(['vip_access_key', 'device_fingerprint'])`.
3. Fallback: `{key: '', fingerprint: ''}` — the state that trips the lock in §2 step 4.

## 4. `generateFingerprint()` — [engine.js:276-328](../engine.js#L276)

Produces a stable per-install identifier sent alongside the key, so the backend can bind a
license to a device:

1. Reuse an existing fingerprint from `window`/`localStorage`/`chrome.storage.local` if one is
   already stored and ≥16 chars.
2. Otherwise derive one: `SHA-256(navigator.userAgent + language + screen.colorDepth + screen
   dimensions)`, take the first 24 hex chars, prefix `ext_hw_`, persist to
   `chrome.storage.local`.
3. Last-resort fallback: `'ext_hw_default'`, or a random `ext_hw_<random>` id if `crypto.subtle`
   is unavailable.

## 5. The outbound request — [engine.js:380-403](../engine.js#L380)

```js
const abortController = new AbortController();
setTimeout(() => abortController.abort(), 6000);

fetch('https://server.wingoaibot.com/api/v1/extension/predict', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${key}`,
    'x-device-fingerprint': fingerprint
  },
  body: JSON.stringify({
    access_key: key,
    device_fingerprint: fingerprint,
    period: String(period),
    duration: opts.duration || '1m',
    history: getValidHistory(history).slice(0, 30),
    strategy: mode,
    loss_streak: lossStreak
  }),
  signal: abortController.signal
});
```

- **Timeout**: 6 seconds, via `AbortController`.
- **History sent**: cleaned/deduped/sorted via `getValidHistory` (engine.js:174), capped at the
  most recent 30 rounds.
- Every field in headers/body is derived from legitimate local state (`getAuthKeys`,
  `generateFingerprint`, the caller's own `period`/`mode`/`lossStreak`/`opts`) — none of it is
  fabricated or overridden to force a result.

## 6. Response handling — [engine.js:404-426](../engine.js#L404)

```js
const apiResponse = await fetchResult.json().catch(() => ({}));

if (fetchResult.ok && apiResponse.success && apiResponse.prediction) {
  // accept: timestamp it, cache it (map2, capped at 30 entries), return it
} else {
  // reject: createLockedPrediction(period, apiResponse.message || 'VIP Access Key is invalid or expired...')
}
```

All three conditions (`ok`, `success`, `prediction` present) must hold for the result to be
trusted — an HTTP 200 with `success: false`, or a malformed body, is treated the same as a
rejected key.

## 7. Failure path — [engine.js:427-433](../engine.js#L427)

On a thrown error (network failure, abort/timeout, DNS failure, etc.):

- If the key still looks structurally valid → falls back to the **local** engine,
  `getAutonomousSmartAiFallback(period, history, lossStreak)` (§8). This is a deliberate
  availability fallback: a paying user isn't locked out just because the request failed — they
  get a local heuristic prediction instead of the real one.
- Otherwise → `createLockedPrediction(period, 'Connection to prediction server failed...')`.

## 8. Local fallback engine — [engine.js:597-671](../engine.js#L597)

`getAutonomousSmartAiFallback(period, history, lossStreak)` — pure, offline, no network:

1. Cleans history via `getValidHistory`.
2. Detects streak/zigzag/pair patterns in recent results → picks a base side + confidence
   (`Dragon Ride`, `2-2 Pair Formation`, `Zigzag Wave`, `2-2 Mirror Wave Flip`, or plain
   `Trend Follow`).
3. Overridden, if confident enough, by two statistical modules:
   - `getStatisticalSignal` (engine.js:480) — Trap-stats / Markov-2/3 / momentum probability
     models, each requiring a minimum sample size and ≥65% confidence to fire.
   - `getPatternVotes` (engine.js:546) — a 5-indicator weighted-voting ensemble
     (Trap/Markov/Momentum/Streak/Zigzag), each weighted by its own 30-round backtested
     accuracy; can return `SKIP` if no indicator clears the confidence/margin thresholds.
4. Loss-streak confidence boost (+8, capped at 95) once `lossStreak >= 2`.
5. Picks top-3 candidate numbers via `rankNumbersForSide` (frequency ranking over a fixed
   per-side candidate pool), derives color via `deriveColorFromNumber`.
6. Returns the same result shape as a real server prediction, labeled
   `strategyName: 'Smart AI Adaptive Brain v2.0 (Autonomous)'`, with `isLocked: false`.

**Note** — a separate, always-applied patch block appended after the engine's UMD wrapper
([engine.js:717-751](../engine.js#L717)) overwrites `generatePrediction` entirely to always call
this local engine, skipping the network path described in §5-§7 altogether. If that patch is
active, every prediction — licensed or not — comes from this local engine.

## 9. Who calls `generatePrediction`, and why

Two independent layers of this extension call the entry point in §2, each for a different
purpose, and neither forces or bypasses the auth gate above — they just consume whatever comes
back (real, locked, or local-fallback):

### `background.js` — canonical state owner

Six call sites, all routed through this same `generatePrediction`:

| Trigger | Location |
|---|---|
| `ensureLiveRoundSync()` — periodic poll (`chrome.alarms`, 6s) and on init | [background.js:132-158](../background.js#L132) |
| `processNewHistory()` — new settled round detected | [background.js:159-223](../background.js#L159) |
| `processNewHistory()` — history refresh, no new round | same |
| DOM-sync message handler (`'Autonomous DOM Sync'`) | [background.js:384-406](../background.js#L384) |
| `'SET_DURATION'` message handler | [background.js:412-427](../background.js#L412) |
| `'SET_STRATEGY'` message handler | [background.js:428-449](../background.js#L428) |

Every settled round also triggers `evaluateSettledPrediction()` → `Engine.evaluateOutcome()` —
a **separate, virtual-balance accuracy tracker** (`state.stats`, `state.evaluationLog`), distinct
from the real risk ledger below.

### `content.js` — DOM-driven consumer

| Trigger | Location |
|---|---|
| Pre-auto-bet safe-window re-check (fresh prediction right before a bet) | [content.js:3330-3340](../content.js#L3330) |
| Main per-round HUD/cache update loop | [content.js:4185-4209](../content.js#L4185) |

## 10. Prediction → real bet (downstream of this doc's scope, for context)

`currentPrediction.size`/`.top3Numbers` feed `executeAutoBet` → `WingoRisk.check()` (stake/
reserve/stop-loss/take-profit gating) → DOM automation
(`findSizeButton`/`findNumberButton` → `selectStakeChip` → `clickConfirmButton`) → settlement via
`evaluateAutoBetOutcome` (win-popup → official draw → My-History table → animation-wait-then-halt
cascade, never guesses) → `settleRisk` updates the real P&L ledger. This is a separate concern
from the prediction traffic itself; see the risk/bet-automation code in `content.js`/`risk.js`
for details if a future doc needs to cover it.

## 11. content.js ↔ background.js sync (how a prediction actually reaches the HUD)

- **Port heartbeat** (`'wingo_game_port'`): `content.js` connects; `background.js` pushes
  `PULSE_TICK` (current `period`/`prediction`/`duration`) on connect, then every 1s while any
  port is connected, plus on every `wingo_poll_alarm` tick (6s, survives service-worker
  suspension).
- **One-off messages**: `content.js` → `background.js`: `SET_DURATION`, `DOM_PERIOD_SYNC` (pushes
  freshly-scraped DOM history up), `GET_STATE` (pulls full state down). `background.js` →
  `content.js`: `PULSE_TICK`, `TOGGLE_HUD`, `NEW_PREDICTION` broadcasts.

## 12. Summary of what gates outbound traffic

The **only** check standing between "want a prediction" and "an HTTP request leaves the
browser" is the key-format check in §2 step 4 (`key.startsWith('wb_') && key.length >= 20`).
There is no separate rate limiter, no request signing beyond the `Authorization`/
`x-device-fingerprint` headers, and no client-side mechanism that forces the server to treat a
request as valid — validity is entirely the server's call, based on `apiResponse.success` and
`apiResponse.prediction` in the response body (§6). Any change to make requests "always valid"
would have to happen server-side, or forge the response body itself, which this document does not
cover and which no change in this repo can legitimately do.
