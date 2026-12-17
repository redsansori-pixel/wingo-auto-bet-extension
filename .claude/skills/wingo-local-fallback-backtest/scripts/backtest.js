#!/usr/bin/env node
/**
 * Walk-forward backtest for the LOCAL, no-VIP-key fallback prediction engine
 * (getAutonomousSmartAiFallback in engine.js, plus its helpers getStatisticalSignal /
 * getPatternVotes). This script never touches the network, never reads an auth key,
 * and never calls Engine.generatePrediction's real-server branch — it only exercises
 * the offline statistical engine, which is exactly what runs for a user with no VIP key.
 *
 * Usage:
 *   node backtest.js <history.json> [--warmup 15] [--out report.json]
 *
 * <history.json> is an array of round records in ANY of the shapes normalizeRecord()
 * already accepts, e.g.:
 *   [{ "period": "20261217100012345", "number": 7 }, ...]
 *   [{ "issueNumber": "...", "size": "BIG" }, ...]
 * Order in the file doesn't matter — the script sorts by period itself.
 *
 * Methodology ("walk-forward"):
 *   For round i (after a warmup window), call the local engine with ONLY the rounds
 *   strictly before i as its history, exactly like the live extension would at that
 *   moment in time. Compare the predicted side (BIG/SMALL) to round i's actual side.
 *   This avoids the classic backtesting mistake of letting the model "see the future"
 *   (i.e. never includes round i or later in the history passed to the predictor).
 *
 * Baseline: BIG = numbers 5-9, SMALL = numbers 0-4 — an exact 5/5 split, so a fair,
 * patternless RNG gives a 50% hit rate on SIZE by definition. Any measured deviation
 * from 50% has to be read against sampling noise (see the margin-of-error figure in
 * the report) before it means anything.
 */

const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const args = { warmup: 15, out: null, input: null };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--warmup') { args.warmup = parseInt(argv[++i], 10); }
    else if (argv[i] === '--out') { args.out = argv[++i]; }
    else rest.push(argv[i]);
  }
  args.input = rest[0];
  return args;
}

function loadEngine() {
  // engine.js is a UMD module; require() runs its factory and returns the same
  // object it assigns to module.exports. We call getAutonomousSmartAiFallback
  // DIRECTLY (not generatePrediction) so this script can never reach a network
  // path or an auth check, regardless of how engine.js evolves.
  const enginePath = path.join(__dirname, '..', '..', '..', '..', 'engine.js');
  return require(enginePath);
}

function sizeOf(record) {
  if (record.size === 'BIG' || record.size === 'SMALL') return record.size;
  const n = Number(record.number);
  if (!Number.isNaN(n)) return n >= 5 ? 'BIG' : 'SMALL';
  return null;
}

function periodOf(record) {
  return String(record.issueNumber || record.period || '').trim();
}

function sortAscendingByPeriod(records) {
  return [...records].sort((a, b) => {
    try {
      const pa = BigInt(periodOf(a).replace(/\D/g, '') || '0');
      const pb = BigInt(periodOf(b).replace(/\D/g, '') || '0');
      return pa < pb ? -1 : pa > pb ? 1 : 0;
    } catch (e) {
      return periodOf(a).localeCompare(periodOf(b));
    }
  });
}

function confidenceBucket(conf) {
  // Floor (not round) into 10-point buckets, capped at 90-99 so a 95-100 confidence
  // value never produces a nonsensical "100-109%" label.
  const c = Math.max(0, Math.min(90, Math.floor(conf / 10) * 10));
  return `${c}-${c + 9}%`;
}

function run() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error('Usage: node backtest.js <history.json> [--warmup 15] [--out report.json]');
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(args.input, 'utf8'));
  if (!Array.isArray(raw) || raw.length === 0) {
    console.error('Input must be a non-empty JSON array of round records.');
    process.exit(1);
  }

  const Engine = loadEngine();
  const rounds = sortAscendingByPeriod(raw).filter(r => periodOf(r) && sizeOf(r) !== null);

  if (rounds.length <= args.warmup) {
    console.error(`Need more than --warmup (${args.warmup}) rounds; got ${rounds.length} usable rounds.`);
    process.exit(1);
  }

  let resolved = 0, wins = 0, skips = 0;
  let lossStreak = 0;
  const byConfidence = new Map(); // bucket -> {calls, hits}
  const byStrategy = new Map();   // logicType keyword -> {calls, hits}
  const perRound = [];

  for (let i = args.warmup; i < rounds.length; i++) {
    // History passed to the predictor is STRICTLY the rounds before i — the engine
    // itself expects newest-first-ish input and sorts it internally, so order here
    // doesn't matter, only that round i (and later) is never included.
    const priorHistory = rounds.slice(0, i);
    const actual = rounds[i];
    const actualSize = sizeOf(actual);

    const pred = Engine.getAutonomousSmartAiFallback(periodOf(actual), priorHistory, lossStreak);
    const isSkip = pred.skip === true;
    const hit = !isSkip && pred.size === actualSize;

    if (isSkip) {
      skips++;
    } else {
      resolved++;
      if (hit) wins++;
      lossStreak = hit ? 0 : lossStreak + 1;

      const bucket = confidenceBucket(pred.confidence);
      const cb = byConfidence.get(bucket) || { calls: 0, hits: 0 };
      cb.calls++; if (hit) cb.hits++;
      byConfidence.set(bucket, cb);

      // Bucket by a short strategy keyword pulled out of the human-readable logicType.
      const label = (pred.logicType || pred.strategyName || 'Unknown')
        .replace(/\[[^\]]*\]/g, '')
        .replace(/[^\w\s]/g, '')
        .trim()
        .split(/\s+/).slice(0, 3).join(' ') || 'Unknown';
      const sb = byStrategy.get(label) || { calls: 0, hits: 0 };
      sb.calls++; if (hit) sb.hits++;
      byStrategy.set(label, sb);
    }

    perRound.push({
      period: periodOf(actual),
      predicted: isSkip ? 'SKIP' : pred.size,
      actual: actualSize,
      confidence: pred.confidence,
      hit: isSkip ? null : hit
    });
  }

  const winRate = resolved ? wins / resolved : 0;
  // Standard error of a proportion, vs the 50% null hypothesis (fair RNG).
  const marginPct = resolved ? 196 * Math.sqrt(0.25 / resolved) : 0; // ~95% CI half-width, in pct points

  const report = {
    inputFile: args.input,
    totalUsableRounds: rounds.length,
    warmup: args.warmup,
    resolvedCalls: resolved,
    skippedCalls: skips,
    wins,
    losses: resolved - wins,
    winRatePct: Math.round(winRate * 1000) / 10,
    marginOfErrorPct: Math.round(marginPct * 10) / 10,
    baselinePct: 50,
    verdict: resolved < 500
      ? 'Too few resolved rounds to distinguish real edge from RNG noise (need ~500+).'
      : (winRate * 100 - 50) > marginPct
        ? 'Win rate is above 50% by more than the margin of error — worth a closer look, but still verify on a larger/independent sample before trusting it.'
        : 'Win rate is within noise of the 50% fair-RNG baseline — no demonstrated edge on this data.',
    byConfidenceBucket: Object.fromEntries(
      [...byConfidence.entries()].map(([k, v]) => [k, {
        calls: v.calls, hits: v.hits, hitRatePct: Math.round((v.hits / v.calls) * 1000) / 10
      }])
    ),
    byStrategy: Object.fromEntries(
      [...byStrategy.entries()].map(([k, v]) => [k, {
        calls: v.calls, hits: v.hits, hitRatePct: Math.round((v.hits / v.calls) * 1000) / 10
      }])
    )
  };

  console.log(`\nWingo local fallback backtest — ${args.input}`);
  console.log(`Usable rounds: ${rounds.length} | Warmup: ${args.warmup} | Resolved calls: ${resolved} | Skipped: ${skips}`);
  console.log(`Win rate: ${report.winRatePct}%  (baseline 50%, margin of error ±${report.marginOfErrorPct}pp)`);
  console.log(`Verdict: ${report.verdict}\n`);
  console.log('By confidence bucket:');
  for (const [bucket, v] of Object.entries(report.byConfidenceBucket)) {
    console.log(`  ${bucket}: ${v.hitRatePct}% (${v.hits}/${v.calls})`);
  }
  console.log('\nBy strategy branch:');
  for (const [name, v] of Object.entries(report.byStrategy)) {
    console.log(`  ${name}: ${v.hitRatePct}% (${v.hits}/${v.calls})`);
  }
  console.log('\n(Per-bucket/per-strategy figures above are diagnostic only. A bucket with a');
  console.log(' small call count, e.g. under 30, can show 0% or 100% by pure chance -- only the');
  console.log(' overall win rate + margin of error above is a real statistical read.)');

  if (args.out) {
    fs.writeFileSync(args.out, JSON.stringify({ ...report, perRound }, null, 2));
    console.log(`\nFull report (incl. per-round detail) written to ${args.out}`);
  }
}

run();
