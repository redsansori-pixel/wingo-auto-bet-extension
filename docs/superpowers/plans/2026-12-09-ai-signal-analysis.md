# AI Signal Analysis Tools — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add five live pattern-analysis signals (Parity Deviation, Boundary Transition, Streak Defense, Trend Momentum, PRNG Disclaimer) to both the popup panel and the floating HUD overlay, computed locally from existing history arrays.

**Architecture:** Approach B — a pure `computeSignals(history)` function is written identically into `popup.js` and `content.js`. Popup renders into a new `<section class="signal-card">` inserted between the strategy engine card and analytics card. The HUD renders into a new compact `<div id="hudSignalStrip">` inserted between the strategy footnote and auto-bet section in content.js's injected HTML string.

**Tech Stack:** Vanilla JS (ES2020), Chrome Extension MV3, existing popup.css design tokens.

**Spec:** `docs/superpowers/specs/` (see brainstorming conversation; design approved 2026-12-09)

---

## Global Constraints

- No new files; no manifest changes; no npm packages
- All digit comparisons use `Number(r.number)` — history records may store number as string or integer
- Even digits: 0 2 4 6 8 (Red). Odd digits: 1 3 5 7 9 (Green). Boundary (Violet): 0 and 5
- Parity flag threshold: < 35% of 20-round window (minimum 10 samples required to flag)
- Streak defense threshold: ≥ 5 consecutive same-side (BIG or SMALL)
- Momentum levels: `Math.min(5, Math.max(1, streak))`, bar width = `momentum * 20`%
- CSS uses existing design tokens: `--bg-card`, `--border-subtle`, `--text-muted`, `--text-secondary`, `--win-green`, `--loss-red`, `--violet-purple`, `--accent-gold`
- HUD styles are inline (consistent with rest of content.js injected HTML)
- `node --check` must pass on every modified JS file before commit

## Review Focus

- **History entries with `number` stored as string `"0"`** — `Number("0") % 2 === 0` correctly classifies as even/boundary; test with mixed string/int history
- **Empty or < 10 entries history** — `computeSignals` must return safe zero-state; popup must not crash or show misleading flags (parity flag suppressed below 10 samples)
- **`onScreenHistory` updating after `updateHudUI` already fired** — `updateHudSignals` reads `onScreenHistory` at call time; since it is called inside `updateHudUI`, it always uses the most recently scraped array
- **`streakSide` when first record has `size === undefined`** — guard: `history[0].size` falsy → `streakSide = null`, `streak = 0`, no defense flag shown
- **HUD DOM elements absent** — all HUD updaters guard with `if (!evenBar) return;` early exit; popup updaters use `if (el) el.xxx` guards throughout

---

## Task 1: `computeSignals()` pure function — popup.js

**Files:**
- Modify: `popup.js` (insert before the closing `});` of `DOMContentLoaded`, after `streak14` function ~line 262)

**Interfaces:**
- Produces: `computeSignals(history: Array<{number: number|string, size: string, period: string|number}>) → SignalResult`
- `SignalResult`: `{ sampleSize, evenCount, oddCount, evenPct, oddPct, parityFlag, parityLabel, boundaryHits, boundaryFlag, lastBoundary, streak, streakSide, streakDefense, momentum, momentumPct }`

- [ ] **Step 1: Add `computeSignals` function to popup.js after `streak14` (line ~262)**

Insert this exact function after the closing `}` of `streak14`:

```js
function computeSignals(history) {
    if (!Array.isArray(history) || history.length === 0) {
        return { sampleSize: 0, evenCount: 0, oddCount: 0, evenPct: 50, oddPct: 50,
                 parityFlag: false, parityLabel: 'NO DATA',
                 boundaryHits: [], boundaryFlag: false, lastBoundary: null,
                 streak: 0, streakSide: null, streakDefense: false,
                 momentum: 0, momentumPct: 0 };
    }
    const w20 = history.slice(0, 20);
    const evenCount = w20.filter(r => r.number !== null && r.number !== undefined && Number(r.number) % 2 === 0).length;
    const oddCount = w20.length - evenCount;
    const evenPct = w20.length > 0 ? Math.round(evenCount / w20.length * 100) : 50;
    const oddPct = 100 - evenPct;
    const parityFlag = w20.length >= 10 && (evenPct < 35 || oddPct < 35);
    const parityLabel = !parityFlag ? 'BALANCED' : (evenPct <= oddPct ? 'ODD DOMINANT' : 'EVEN DOMINANT');
    const w5 = history.slice(0, 5);
    const boundaryHits = w5.filter(r => Number(r.number) === 0 || Number(r.number) === 5);
    const boundaryFlag = boundaryHits.length > 0;
    const lastBoundary = boundaryFlag ? boundaryHits[0] : null;
    let streak = 0;
    const streakSide = (history.length > 0 && history[0].size) ? history[0].size : null;
    if (streakSide) {
        for (let i = 0; i < history.length; i++) {
            if (history[i].size === streakSide) streak++;
            else break;
        }
    }
    const streakDefense = streak >= 5;
    const momentum = Math.min(5, Math.max(1, streak));
    const momentumPct = Math.min(100, momentum * 20);
    return { sampleSize: w20.length, evenCount, oddCount, evenPct, oddPct,
             parityFlag, parityLabel,
             boundaryHits, boundaryFlag, lastBoundary,
             streak, streakSide, streakDefense,
             momentum, momentumPct };
}
```

- [ ] **Step 2: Verify syntax**

```
node --check popup.js
```
Expected: no output (pass).

---

## Task 2: Popup HTML section + CSS styles

**Files:**
- Modify: `popup.html` (insert new section between line 170 `</section>` and line 172 `<!-- 6. ANALYTICS -->`)
- Modify: `popup.css` (append ~65 lines after line 1042)

**Interfaces:**
- Produces DOM IDs consumed by Task 3: `sigBarEven`, `sigBarOdd`, `sigParityVal`, `sigParityFlag`, `sigBoundaryVal`, `sigBoundaryFlag`, `sigStreakVal`, `sigStreakFlag`, `sigMomentumBar`, `sigMomentumVal`

- [ ] **Step 3: Insert signal section into popup.html after the strategy-selector-card `</section>` (line 170) and before `<!-- 6. ANALYTICS -->`**

```html
        <!-- 5b. AI SIGNAL ANALYSIS -->
        <section class="signal-card">
            <div class="section-title">🔬 AI SIGNAL ANALYSIS</div>

            <!-- Parity Deviation -->
            <div class="signal-row">
                <span class="signal-label">PARITY (20R)</span>
                <div class="signal-bar-wrap">
                    <div class="signal-bar-even" id="sigBarEven" style="width:50%"></div>
                    <div class="signal-bar-odd" id="sigBarOdd" style="width:50%"></div>
                </div>
                <span class="signal-val" id="sigParityVal">E:-- O:--</span>
                <span class="signal-flag hidden" id="sigParityFlag"></span>
            </div>

            <!-- Boundary Transition -->
            <div class="signal-row">
                <span class="signal-label">BOUNDARY (5R)</span>
                <span class="signal-val" id="sigBoundaryVal">None in last 5</span>
                <span class="signal-flag" id="sigBoundaryFlag"></span>
            </div>

            <!-- Streak Defense -->
            <div class="signal-row">
                <span class="signal-label">STREAK DEFENSE</span>
                <span class="signal-val" id="sigStreakVal">--</span>
                <span class="signal-flag" id="sigStreakFlag"></span>
            </div>

            <!-- Trend Momentum -->
            <div class="signal-row">
                <span class="signal-label">MOMENTUM</span>
                <div class="momentum-bar-bg">
                    <div class="momentum-bar-fill" id="sigMomentumBar" style="width:20%"></div>
                </div>
                <span class="signal-val" id="sigMomentumVal">1×</span>
            </div>

            <!-- PRNG Disclaimer -->
            <div class="signal-prng">
                ⚖️ Each round is PRNG-independent. Past patterns show trend context only — per-round probability is 50/50.
            </div>
        </section>
```

- [ ] **Step 4: Append signal styles to end of popup.css (after line 1042)**

```css
/* ============================================================
   AI SIGNAL ANALYSIS
   ============================================================ */
.signal-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 10px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
}
.signal-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
}
.signal-label {
    color: var(--text-muted);
    font-weight: 700;
    font-size: 9px;
    letter-spacing: 0.4px;
    min-width: 90px;
    flex-shrink: 0;
}
.signal-bar-wrap {
    display: flex;
    flex: 1;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
    background: #0F172A;
}
.signal-bar-even { background: #EF4444; height: 100%; transition: width 0.4s; }
.signal-bar-odd  { background: #10B981; height: 100%; transition: width 0.4s; }
.signal-val {
    color: var(--text-secondary);
    font-size: 10px;
    font-weight: 600;
    white-space: nowrap;
}
.signal-flag {
    font-size: 9px;
    font-weight: 800;
    padding: 1px 5px;
    border-radius: 3px;
    white-space: nowrap;
}
.signal-flag.flag-warn {
    color: #F59E0B;
    background: rgba(245,158,11,0.15);
    border: 1px solid rgba(245,158,11,0.3);
}
.signal-flag.flag-danger {
    color: #EF4444;
    background: rgba(239,68,68,0.15);
    border: 1px solid rgba(239,68,68,0.3);
}
.signal-flag.flag-violet {
    color: #9333EA;
    background: rgba(147,51,234,0.15);
    border: 1px solid rgba(147,51,234,0.3);
}
.momentum-bar-bg {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: #0F172A;
    overflow: hidden;
}
.momentum-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #10B981, #F59E0B, #EF4444);
    transition: width 0.4s;
}
.signal-prng {
    font-size: 9px;
    color: var(--text-muted);
    line-height: 1.4;
    padding: 5px 0 2px;
    border-top: 1px solid var(--border-subtle);
    margin-top: 2px;
}
```

---

## Task 3: `renderSignals()` in popup.js + wire into `streak7()`

**Files:**
- Modify: `popup.js` (add `renderSignals` after `computeSignals`; add one call in `streak7`)

**Interfaces:**
- Consumes: `computeSignals(history)` from Task 1; DOM IDs from Task 2
- `renderSignals(sig: SignalResult): void`

- [ ] **Step 5: Add `renderSignals` function after `computeSignals` in popup.js**

```js
function renderSignals(sig) {
    const barEven = document.getElementById('sigBarEven');
    const barOdd  = document.getElementById('sigBarOdd');
    const valParity  = document.getElementById('sigParityVal');
    const flagParity = document.getElementById('sigParityFlag');
    if (barEven) barEven.style.width = sig.evenPct + '%';
    if (barOdd)  barOdd.style.width  = sig.oddPct  + '%';
    if (valParity) valParity.textContent = 'E:' + sig.evenCount + '/' + sig.sampleSize +
                                           ' O:' + sig.oddCount + '/' + sig.sampleSize;
    if (flagParity) {
        if (sig.parityFlag) {
            flagParity.textContent = '⚠️ ' + sig.parityLabel;
            flagParity.className = 'signal-flag flag-warn';
            flagParity.classList.remove('hidden');
        } else if (sig.sampleSize >= 10) {
            flagParity.textContent = '✓ BALANCED';
            flagParity.className = 'signal-flag';
            flagParity.classList.remove('hidden');
        } else {
            flagParity.classList.add('hidden');
        }
    }
    const valBoundary  = document.getElementById('sigBoundaryVal');
    const flagBoundary = document.getElementById('sigBoundaryFlag');
    if (valBoundary) {
        if (sig.boundaryFlag && sig.lastBoundary) {
            valBoundary.textContent = '🟣 Digit ' + sig.lastBoundary.number +
                                      ' @ ...' + String(sig.lastBoundary.period).slice(-6);
            valBoundary.style.color = '#9333EA';
        } else {
            valBoundary.textContent = 'None in last 5';
            valBoundary.style.color = '';
        }
    }
    if (flagBoundary) {
        flagBoundary.textContent = sig.boundaryFlag ? '⚠️ REVERSAL SIGNAL' : '';
        flagBoundary.className = sig.boundaryFlag ? 'signal-flag flag-violet' : 'signal-flag';
    }
    const valStreak  = document.getElementById('sigStreakVal');
    const flagStreak = document.getElementById('sigStreakFlag');
    if (valStreak) valStreak.textContent = sig.streakSide
        ? sig.streakSide + ' ×' + sig.streak
        : '--';
    if (flagStreak) {
        if (sig.streakDefense) {
            flagStreak.textContent = '⛔ ' + sig.streak + '+ RUN — Do not fade';
            flagStreak.className = 'signal-flag flag-danger';
        } else {
            flagStreak.textContent = '';
            flagStreak.className = 'signal-flag';
        }
    }
    const barMom = document.getElementById('sigMomentumBar');
    const valMom = document.getElementById('sigMomentumVal');
    if (barMom) barMom.style.width = sig.momentumPct + '%';
    if (valMom) valMom.textContent = sig.momentum + '×' + (sig.momentum >= 5 ? ' MAX' : '');
}
```

- [ ] **Step 6: Wire `renderSignals` into `streak7()` — add one line after `streak14(val.stats)` on line 144**

Change:
```js
streak13(val.currentPrediction), streak14(val.stats), streak15(streak12), streak16();
```
To:
```js
streak13(val.currentPrediction), streak14(val.stats), renderSignals(computeSignals(streak12)), streak15(streak12), streak16();
```

- [ ] **Step 7: Verify syntax**

```
node --check popup.js
```
Expected: no output (pass).

---

## Task 4: HUD signal strip in content.js

**Files:**
- Modify: `content.js`
  - Insert HUD HTML string (~line 729, between strategy footnote and auto-bet section)
  - Add `computeSignals` function (~after line 1770 `updateLiveResultUI` / existing helpers)
  - Add `updateHudSignals` function after `computeSignals`
  - Call `updateHudSignals(onScreenHistory)` inside `updateHudUI` try-block after line 3482

**Interfaces:**
- `computeSignals`: same signature as Task 1 (exact copy)
- `updateHudSignals(history: Array): void` — reads `onScreenHistory` passed in; updates HUD elements

- [ ] **Step 8: Insert HUD signal strip HTML in content.js between the strategy footnote and the auto-bet section**

Find the comment `<!-- Auto-Bet Control Panel -->` (line ~730). Insert immediately before it:

```html
                <!-- AI Signal Strip -->
                <div id="hudSignalStrip" style="background:#0A0F1E;border:1px solid #1E293B;border-radius:6px;padding:5px 8px;margin-bottom:4px;font-size:10px;">
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                        <span style="color:#475569;font-size:9px;font-weight:700;min-width:32px;">PAR</span>
                        <div style="flex:1;height:5px;border-radius:2px;overflow:hidden;background:#0F172A;display:flex;">
                            <div id="hudSigEvenBar" style="width:50%;background:#EF4444;height:100%;transition:width 0.4s;"></div>
                            <div id="hudSigOddBar" style="width:50%;background:#10B981;height:100%;transition:width 0.4s;"></div>
                        </div>
                        <span id="hudSigParityVal" style="color:#94A3B8;font-size:9px;min-width:52px;text-align:right;">E:-- O:--</span>
                        <span id="hudSigParityFlag" style="font-size:9px;color:#F59E0B;font-weight:800;min-width:30px;"></span>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
                        <span style="color:#475569;font-size:9px;font-weight:700;min-width:32px;">BNDRY</span>
                        <span id="hudSigBoundaryVal" style="color:#94A3B8;flex:1;font-size:9px;">None</span>
                        <span style="color:#475569;font-size:9px;font-weight:700;">STREAK</span>
                        <span id="hudSigStreakVal" style="color:#94A3B8;font-size:9px;">--</span>
                        <span id="hudSigStreakFlag" style="font-size:9px;font-weight:800;color:#EF4444;"></span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                        <span style="color:#475569;font-size:9px;font-weight:700;min-width:32px;">MOM</span>
                        <div style="flex:1;height:5px;border-radius:2px;overflow:hidden;background:#0F172A;">
                            <div id="hudSigMomBar" style="width:20%;height:100%;background:linear-gradient(90deg,#10B981,#F59E0B,#EF4444);transition:width 0.4s;"></div>
                        </div>
                        <span id="hudSigMomVal" style="color:#94A3B8;font-size:9px;min-width:30px;text-align:right;">1×</span>
                    </div>
                    <div style="font-size:8px;color:#334155;text-align:center;padding-top:2px;">PRNG Independent · Each round is 50/50</div>
                </div>
```

- [ ] **Step 9: Add `computeSignals` and `updateHudSignals` functions to content.js**

Insert after the `updateLiveResultUI` function block (~line 1771, before `updateAutoBetLog`):

```js
    function computeSignals(history) {
        if (!Array.isArray(history) || history.length === 0) {
            return { sampleSize: 0, evenCount: 0, oddCount: 0, evenPct: 50, oddPct: 50,
                     parityFlag: false, parityLabel: 'NO DATA',
                     boundaryHits: [], boundaryFlag: false, lastBoundary: null,
                     streak: 0, streakSide: null, streakDefense: false,
                     momentum: 0, momentumPct: 0 };
        }
        const w20 = history.slice(0, 20);
        const evenCount = w20.filter(r => r.number !== null && r.number !== undefined && Number(r.number) % 2 === 0).length;
        const oddCount = w20.length - evenCount;
        const evenPct = w20.length > 0 ? Math.round(evenCount / w20.length * 100) : 50;
        const oddPct = 100 - evenPct;
        const parityFlag = w20.length >= 10 && (evenPct < 35 || oddPct < 35);
        const parityLabel = !parityFlag ? 'BALANCED' : (evenPct <= oddPct ? 'ODD DOMINANT' : 'EVEN DOMINANT');
        const w5 = history.slice(0, 5);
        const boundaryHits = w5.filter(r => Number(r.number) === 0 || Number(r.number) === 5);
        const boundaryFlag = boundaryHits.length > 0;
        const lastBoundary = boundaryFlag ? boundaryHits[0] : null;
        let streak = 0;
        const streakSide = (history.length > 0 && history[0].size) ? history[0].size : null;
        if (streakSide) {
            for (let i = 0; i < history.length; i++) {
                if (history[i].size === streakSide) streak++;
                else break;
            }
        }
        const streakDefense = streak >= 5;
        const momentum = Math.min(5, Math.max(1, streak));
        const momentumPct = Math.min(100, momentum * 20);
        return { sampleSize: w20.length, evenCount, oddCount, evenPct, oddPct,
                 parityFlag, parityLabel,
                 boundaryHits, boundaryFlag, lastBoundary,
                 streak, streakSide, streakDefense,
                 momentum, momentumPct };
    }

    function updateHudSignals(history) {
        const sig = computeSignals(history);
        const evenBar    = document.getElementById('hudSigEvenBar');
        if (!evenBar) return;
        const oddBar     = document.getElementById('hudSigOddBar');
        const parityVal  = document.getElementById('hudSigParityVal');
        const parityFlag = document.getElementById('hudSigParityFlag');
        const boundaryVal = document.getElementById('hudSigBoundaryVal');
        const streakVal  = document.getElementById('hudSigStreakVal');
        const streakFlag = document.getElementById('hudSigStreakFlag');
        const momBar     = document.getElementById('hudSigMomBar');
        const momVal     = document.getElementById('hudSigMomVal');
        evenBar.style.width = sig.evenPct + '%';
        if (oddBar) oddBar.style.width = sig.oddPct + '%';
        if (parityVal) parityVal.textContent = 'E:' + sig.evenCount + ' O:' + sig.oddCount;
        if (parityFlag) parityFlag.textContent = sig.parityFlag ? '⚠️ ' + sig.parityLabel : '';
        if (boundaryVal) {
            boundaryVal.textContent = (sig.boundaryFlag && sig.lastBoundary)
                ? '🟣 Digit ' + sig.lastBoundary.number : 'None';
            boundaryVal.style.color = sig.boundaryFlag ? '#9333EA' : '#94A3B8';
        }
        if (streakVal) streakVal.textContent = sig.streakSide
            ? sig.streakSide + ' ×' + sig.streak : '--';
        if (streakFlag) streakFlag.textContent = sig.streakDefense
            ? '⛔ ' + sig.streak + '+' : '';
        if (momBar) momBar.style.width = sig.momentumPct + '%';
        if (momVal) momVal.textContent = sig.momentum + '×' + (sig.momentum >= 5 ? ' MAX' : '');
    }
```

- [ ] **Step 10: Wire `updateHudSignals` into `updateHudUI` — add one line at end of try-block, after the `if (elFoot)` line (~line 3482)**

After:
```js
            if (elFoot) elFoot.textContent = `⚡ ${effectivePred.strategyName || 'Unified Pattern Master'}: ${effectivePred.logicType || 'Algorithmic Sureshot'}`;
```
Add:
```js
            updateHudSignals(onScreenHistory);
```

- [ ] **Step 11: Verify syntax**

```
node --check content.js
```
Expected: no output (pass).

---

## Task 5: Syntax check all files + commit

**Files:** all modified files

- [ ] **Step 12: Run full syntax check**

```
node --check popup.js && node --check content.js
```
Expected: both pass silently.

- [ ] **Step 13: Commit**

```bash
git add popup.html popup.css popup.js content.js docs/superpowers/plans/2026-12-09-ai-signal-analysis.md
git commit -m "feat: Add AI Signal Analysis panel to popup and HUD

Five live pattern signals computed from draw history:
- Parity Deviation: rolling 20-round Even/Odd split with <35% flag
- Boundary Transition: Violet digit 0/5 detected in last 5 draws
- Streak Defense: 5+ consecutive same-side run warning
- Trend Momentum: 1-5x bar showing streak depth
- PRNG Disclaimer: always-visible independence note

Approach B: computeSignals() pure function in popup.js and content.js.
New signal-card section in popup, compact hudSignalStrip in HUD.

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```
