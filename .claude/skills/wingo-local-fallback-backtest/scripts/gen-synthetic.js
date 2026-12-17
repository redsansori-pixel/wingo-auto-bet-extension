#!/usr/bin/env node
/**
 * Generates a synthetic, uniformly-random round history (fair RNG, no exploitable
 * pattern by construction) for sanity-testing backtest.js itself. If the local
 * fallback engine's measured win rate on THIS data is meaningfully above 50%,
 * that's a bug in the backtest harness (future leakage, mislabeling, etc.) rather
 * than a real edge — a fair coin has nothing to find.
 *
 * Usage: node gen-synthetic.js <count> <out.json> [--seed 42]
 */
const fs = require('fs');

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const [countArg, outArg, ...rest] = process.argv.slice(2);
const count = parseInt(countArg, 10) || 2000;
const out = outArg || 'synthetic-history.json';
const seedIdx = rest.indexOf('--seed');
const seed = seedIdx >= 0 ? parseInt(rest[seedIdx + 1], 10) : 42;
const rand = mulberry32(seed);

const startPeriod = 20261217100000000n;
const records = [];
for (let i = 0; i < count; i++) {
  const number = Math.floor(rand() * 10); // uniform 0-9, fair RNG
  records.push({ period: String(startPeriod + BigInt(i)), number });
}

fs.writeFileSync(out, JSON.stringify(records, null, 2));
console.log(`Wrote ${count} synthetic fair-RNG rounds to ${out} (seed ${seed}).`);
