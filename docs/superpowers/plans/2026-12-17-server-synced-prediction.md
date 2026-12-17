# Server-synced `generatePrediction`

**Goal:** `WingoEngine.generatePrediction()` returns the prediction server's answer for the target round. The local engine is used only when the server gives no usable answer, and is labelled as local.

## Root cause

1. `engine.js` `generatePrediction()` no longer calls the server. It returns `getAutonomousSmartAiFallback()` unconditionally, so every `logicType` is a local strategy name.
2. `background.js` `_mergeServerPrediction()` patches a server size onto the local object afterwards. The next DOM sync recomputes locally and overwrites it, `ensureLiveRoundSync()` never calls it, and number/color/logicType stay local.
3. `content.js` and `popup.js` send their own `API_PREDICT` with `targetId = history[0].period`, the round that has already settled.
4. `content.js` copies the background prediction into `_apiPred` whatever its source, so local results are labelled "SERVER AI".
5. Auto-bet takes a weighted vote of LOCAL + SERVER + MOMENTUM, so the server can be outvoted.

## Data flow after the fix

```
content.js ── generatePrediction ── GET_PREDICTION message ──┐
                                                             ├─> background.fetchServerPrediction
background.js ── generatePrediction ── direct transport ─────┘     (one request per duration+period+latest settled round)
                                                                        │
                                               POST /api/v1/extension/predict
                                                                        │
engine.buildServerPrediction  <── raw response ─────────────────────────┘
   ├─ valid BIG/SMALL  → { fromServer: true,  size, number, top3, confidence, logicType }
   └─ anything else    → { fromServer: false, ...local engine }   (retried after 5s)
```

## Tasks

- [ ] 1. Failing test against the current code (engine with a stub server; background with stub `chrome` + `fetch`).
- [ ] 2. `engine.js`: add server transport, response normalisation, server-first `generatePrediction` with a 5s wait limit.
- [ ] 3. `background.js`: replace `_mergeServerPrediction` with cached, de-duplicated `fetchServerPrediction`; add `GET_PREDICTION`; route all state updates through one helper that drops stale rounds and never replaces a server result with a local one for the same round.
- [ ] 4. `content.js`: retry while showing local; no server-to-local downgrade; HUD renders the server size without re-stabilising; remove the wrong-period request; auto-bet follows the server side when present.
- [ ] 5. `popup.js`: remove the wrong-period request; show server results regardless of the 55% local display threshold.
- [ ] 6. Verify: tests pass, `node --check` on all changed files.

## Unchanged

- Request URL, headers, body and auth of the existing `/api/v1/extension/predict` call.
- Local engine algorithm.
- Auto-bet stakes, martingale, gates.
- `deobfuscated/` (not loaded by the manifest).
