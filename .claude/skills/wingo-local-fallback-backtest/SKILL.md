---
name: wingo-local-fallback-backtest
description: Measures the real walk-forward accuracy of this project's no-VIP-key local prediction engine (getAutonomousSmartAiFallback in engine.js) against historical round data, without ever calling the real server or touching any auth key. Use this whenever the user asks to check, test, measure, or improve the accuracy/win-rate of the free or local or no-key or offline prediction logic in this repo, wants to backtest engine.js's statistical/pattern engine, or asks whether the fallback predictions actually work before changing getStatisticalSignal, getPatternVotes, or getAutonomousSmartAiFallback. Also use it before and after any change to that local engine to confirm the change didn't silently regress accuracy.
---

# Wingo local-fallback backtest

## What this measures, and why it's safe

`engine.js` has two prediction sources (see `docs/prediction-traffic-flow.md` for the full
picture): the real, licensed server call, and `getAutonomousSmartAiFallback` — a fully local,
offline statistical engine that runs when there's no VIP key. This skill backtests **only** the
second one. It never reads a key, never calls `fetch`, and never touches `generatePrediction`'s
network branch — the bundled script calls `getAutonomousSmartAiFallback` directly, so there is no
path by which running this skill talks to the real backend or needs authentication.

This matters because "does the free/local prediction logic actually work" is a legitimate,
answerable question about code already in this repo — it's just a different question from "make
the paid server treat every request as valid," which is a different (and refused) kind of
request. If a user's ask sounds like the latter, don't use this skill for that; use it only to
measure the already-free local heuristic engine.

## Methodology: walk-forward, never peeking at the future

For each round after a warmup window, the backtest calls the local engine using **only the
rounds strictly before it** as history — exactly what the live extension would have had available
at that moment — then compares the predicted side (BIG/SMALL) to what actually happened. This
avoids the single most common backtesting mistake: accidentally letting a predictor "see" the
round it's being graded on (or any round after it), which inflates accuracy numbers to something
no live system could ever reproduce. Confirm any history you receive is sorted/filterable by a
real period identifier before trusting a backtest run on it — the script sorts by period itself,
but it can't invent a missing timeline.

## Baseline to compare against

In WinGo-style games, BIG = numbers 5-9 and SMALL = numbers 0-4 — an exact 5-vs-5 split of a
single uniformly-random digit. That means a truly fair RNG gives **exactly 50% expected accuracy**
on SIZE, by construction, not by estimation. Any backtest result has to be read against that 50%
line, with a margin of error for sample size (the script computes one) — a small sample reading
53% is not evidence of anything; `risk.js`'s own `WingoRisk.report()` already encodes this same
honesty principle ("too few rounds to tell skill from luck" below 500 rounds), and this skill's
report follows the same standard.

## Running it

1. Get a history file: a JSON array of round records, in any shape
   `engine.js`'s `normalizeRecord` already accepts — e.g.
   `[{"period": "20261217100012345", "number": 7}, ...]` or
   `[{"issueNumber": "...", "size": "BIG"}, ...]`. Real data for this comes from the user (e.g.
   exported from `chrome.storage.local`'s `histories` object, or pasted from the game's own "My
   History"/results table) — never fabricate "real" historical results yourself.
2. If there's no real data to test against yet, generate a synthetic **fair-RNG** dataset first
   as a sanity check on the harness itself:
   ```bash
   node .claude/skills/wingo-local-fallback-backtest/scripts/gen-synthetic.js 2000 /tmp/synthetic.json
   ```
   A fair-RNG dataset has no exploitable pattern by construction. If the backtest reports a win
   rate meaningfully above 50% on this file, that means the harness has a bug (most likely future
   leakage), not that the engine found a real edge — fix the harness before trusting any result on
   real data.
3. Run the backtest:
   ```bash
   node .claude/skills/wingo-local-fallback-backtest/scripts/backtest.js <history.json> --warmup 15 --out report.json
   ```
   `--warmup` (default 15) is how many early rounds to skip before scoring starts, since the
   statistical/pattern-vote modules need a minimum sample size to produce a non-skip call.
4. Read the console summary (win rate, margin of error, a plain verdict, and a breakdown by
   confidence bucket and by which internal strategy branch fired) and/or the full JSON report
   (includes a `perRound` array for digging into specific misses).

## Interpreting results and iterating

- If accuracy is within the margin of error of 50%, say so plainly rather than rounding it up to
  "it works" — that's the honest reading of a 50/50 game.
- If a particular strategy branch (e.g. `Dragon Ride`, `Zigzag Wave`) or confidence bucket shows a
  real, outside-the-margin edge on a large enough sample, that's the useful signal: it tells you
  which part of `getStatisticalSignal`/`getPatternVotes`/`getAutonomousSmartAiFallback` to look at
  first, rather than changing the whole engine speculatively.
- After changing any of those functions, rerun the same history file and compare the new report
  to the old one before and after, the same way you'd compare a before/after diff for any other
  code change — don't just eyeball the code and assume an improvement.
- Keep the real/no-key distinction in mind throughout: a change made here must stay inside
  `getAutonomousSmartAiFallback` and its helpers. It must never alter `getAuthKeys`,
  `generateFingerprint`, or the real `fetch()` call in `generatePrediction` — those aren't part of
  this skill's scope, and changing them to "make requests always valid" is refused work regardless
  of how the request is phrased.
