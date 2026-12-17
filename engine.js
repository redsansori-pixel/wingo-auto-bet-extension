(function(globalObj, factory)
{
  var WingoEngine = factory();
  typeof define === 'function' && define.amd && define([], function()
  {
    return WingoEngine;
  });
  typeof module === 'object' && module.exports && (module.exports = WingoEngine);
  if (globalObj) globalObj.WingoEngine = WingoEngine;
  if (typeof self !== 'undefined') self.WingoEngine = WingoEngine;
  if (typeof window !== 'undefined') window.WingoEngine = WingoEngine;
  if (typeof globalThis !== 'undefined') globalThis.WingoEngine = WingoEngine;
}(typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ?
  globalThis : this,
  function()
  {
    'use strict';
    const str = 'https://server.wingoaibot.com/api/v1/extension/predict',
      map2 = new Map();

    function digitalRoot(numStr)
    {
      let absVal = Math.abs(parseInt(numStr, 10) || 0);
      while (absVal > 9)
      {
        absVal = absVal.toString()
          .split('')
          .reduce((acc, numStr2) => acc + (parseInt(numStr2, 10) || 0), 0);
      }
      return absVal === 0 ? 9 : absVal;
    }

    function calculateReferencePeriod(p1, p2 = 9)
    {
      if (!p1) return null;
      const string = String(p1)
        .trim();
      try
      {
        return String(BigInt(string) - BigInt(p2));
      }
      catch (err2)
      {
        const sliced = parseInt(string.slice(-6), 10) || 0;
        return String(sliced - Number(p2));
      }
    }

    function calculateNextPeriod(p12)
    {
      if (!p12) return '';
      const string2 = String(p12)
        .trim();
      try
      {
        return String(BigInt(string2) + 0x1n);
      }
      catch (err3)
      {
        const sliced2 = parseInt(string2.slice(-6), 10) || 0,
          prefix = string2.slice(0, -6);
        return prefix + String(sliced2 + 1)
          .padStart(6, '0');
      }
    }

    function getLiveTargetPeriod(duration = '1m', val3 = null, now = new Date())
    {
      let str2 = '';
      const string3 = String(duration || '1m')
        .toLowerCase(),
        datePrefix = String(now.getFullYear()) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0'),
        totalSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      if (string3 === '30s' || string3 === '30')
      {
        const floorVal = Math.floor(totalSeconds / 30) + 1;
        str2 = datePrefix + '10005' + String(floorVal)
          .padStart(4, '0');
      }
      else
      {
        if (string3 === '1m' || string3 === '1')
        {
          const floorVal2 = Math.floor(totalSeconds / 60) + 1;
          str2 = datePrefix + '10001' + String(floorVal2)
            .padStart(4, '0');
        }
        else
        {
          if (string3 === '3m' || string3 === '2')
          {
            const floorVal3 = Math.floor(totalSeconds / 180) + 1;
            str2 = datePrefix + '10002' + String(floorVal3)
              .padStart(4, '0');
          }
          else
          {
            if (string3 === '5m' || string3 === '3')
            {
              const floorVal4 = Math.floor(totalSeconds / 300) + 1;
              str2 = datePrefix + '10003' + String(floorVal4)
                .padStart(4, '0');
            }
            else
            {
              const floorVal5 = Math.floor(totalSeconds / 60) + 1;
              str2 = datePrefix + '10001' + String(floorVal5)
                .padStart(4, '0');
            }
          }
        }
      }
      if (val3)
      {
        const durationCode = string3 === '30s' || string3 === '30' ? '10005' : string3 === '3m' || string3 === '2' ?
          '10002' : string3 === '5m' || string3 === '3' ? '10003' : '10001';
        if (String(val3)
          .includes(durationCode)) try
        {
          const string4 = String(BigInt(val3) + 0x1n);
          if (BigInt(str2) >= BigInt(string4)) return str2;
          return string4;
        }
        catch (err4)
        {
          return str2;
        }
      }
      return str2;
    }

    function normalizeRecord(record)
    {
      if (!record) return null;
      const string5 = String(record.issueNumber || record.period || '')
        .trim();
      if (!string5) return null;
      let val = null;
      if (record.number !== undefined && record.number !== null && record.number !== '')
      {
        const intVal = parseInt(record.number, 10);
        if (!isNaN(intVal) && intVal >= 0 && intVal <= 9) val = intVal;
      }
      let val2 = null;
      if (record.size)
      {
        const string6 = String(record.size)
          .toUpperCase()
          .trim();
        if (string6 === 'BIG' || string6 === 'B') val2 = 'BIG';
        else
        {
          if (string6 === 'SMALL' || string6 === 'S') val2 = 'SMALL';
        }
      }
      else val !== null && (val2 = val >= 5 ? 'BIG' : 'SMALL');
      if (val2 === 'PENDING' || record.result === 'PENDING' || val === null && !val2) return null;
      const colorInfo = val !== null ? deriveColorFromNumber(val) :
      {
        'color': 'UNKNOWN',
        'colorFormatted': 'Unknown',
        'ballClass': 'ball-muted'
      };
      return {
        'period': string5,
        'number': val,
        'size': val2,
        'color': record.color || colorInfo.color,
        'colorFormatted': colorInfo.colorFormatted,
        'ballClass': colorInfo.ballClass
      };
    }

    function getValidHistory(rawArr)
    {
      if (!Array.isArray(rawArr)) return [];
      const filtered = rawArr.map(normalizeRecord)
        .filter(Boolean),
        seen = new Set(),
        deduped = [];
      for (const item of filtered)
      {
        !seen.has(item.period) && (seen.add(item.period), deduped.push(item));
      }
      return deduped.sort((record3, record4) =>
      {
        try
        {
          if (BigInt(record4.period) > BigInt(record3.period)) return 1;
          if (BigInt(record4.period) < BigInt(record3.period)) return -1;
          return 0;
        }
        catch (err5)
        {
          return String(record4.period)
            .localeCompare(String(record3.period));
        }
      });
    }

    function deriveColorFromNumber(p13)
    {
      const numInt = parseInt(p13, 10);
      if (numInt === 0) return {
        'color': 'RED VIOLET',
        'colorFormatted': 'Red + Violet',
        'hex': '#9333EA',
        'secondaryHex': '#EF4444',
        'ballClass': 'ball-dual-red'
      };
      if (numInt === 5) return {
        'color': 'GREEN VIOLET',
        'colorFormatted': 'Green + Violet',
        'hex': '#9333EA',
        'secondaryHex': '#10B981',
        'ballClass': 'ball-dual-green'
      };
      if ([1, 3, 7, 9].includes(numInt)) return {
        'color': 'GREEN',
        'colorFormatted': 'Green',
        'hex': '#10B981',
        'secondaryHex': null,
        'ballClass': 'ball-green'
      };
      if ([2, 4, 6, 8].includes(numInt)) return {
        'color': 'RED',
        'colorFormatted': 'Red',
        'hex': '#EF4444',
        'secondaryHex': null,
        'ballClass': 'ball-red'
      };
      return {
        'color': 'UNKNOWN',
        'colorFormatted': 'Unknown',
        'hex': '#64748B',
        'secondaryHex': null,
        'ballClass': 'ball-muted'
      };
    }
    async function getAuthKeys()
    {
      if (typeof window !== 'undefined')
      {
        const __WINGO_SEC_AUTH__ = window.__WINGO_SEC_AUTH__,
          fingerprint4 = (__WINGO_SEC_AUTH__?.key || localStorage.getItem('wingo_access_key') || localStorage
            .getItem('vip_access_key') || '')
          .trim(),
          fingerprint5 = (__WINGO_SEC_AUTH__?.fingerprint || localStorage.getItem('wingo_device_fingerprint') ||
            localStorage.getItem('device_fingerprint') || '')
          .trim();
        if (fingerprint4) return {
          'key': fingerprint4,
          'fingerprint': fingerprint5
        };
      }
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) return new Promise(resolve =>
      {
        chrome.storage.local.get(['vip_access_key', 'device_fingerprint'], storageResult =>
        {
          const vipKey = (storageResult?.vip_access_key || '')
            .trim(),
            deviceFP = (storageResult?.device_fingerprint || '')
            .trim();
          resolve(
          {
            'key': vipKey,
            'fingerprint': deviceFP
          });
        });
      });
      return {
        'key': '',
        'fingerprint': ''
      };
    }
    async function generateFingerprint()
    {
      if (typeof window !== 'undefined')
      {
        const fingerprint = (window.__WINGO_SEC_AUTH__?.fingerprint || localStorage.getItem(
            'wingo_device_fingerprint') || localStorage.getItem('device_fingerprint') || '')
          .trim();
        if (fingerprint && fingerprint.length >= 16) return fingerprint;
      }
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) return new Promise(arr =>
      {
        chrome.storage.local.get(['device_fingerprint'], async arr2 =>
        {
          if (arr2?.device_fingerprint && arr2.device_fingerprint.length >= 16) return arr(arr2
            .device_fingerprint);
          try
          {
            const rawStr = (navigator.userAgent || '') + ':' + (navigator.language || '') + ':' + (screen
                .colorDepth || 24) + ':' + screen.width + 'x' + screen.height,
              encoded = new TextEncoder()
              .encode(rawStr),
              hashBuf = await crypto.subtle.digest('SHA-256', encoded),
              mapped = Array.from(new Uint8Array(hashBuf))
              .map(byte => byte.toString(16)
                .padStart(2, '0'))
              .join(''),
              fingerprintId = 'ext_hw_' + mapped.substring(0, 24);
            chrome.storage.local.set(
            {
              'device_fingerprint': fingerprintId
            }), arr(fingerprintId);
          }
          catch (err6)
          {
            const str3 = 'ext_hw_' + Math.random()
              .toString(36)
              .substring(2, 18);
            chrome.storage.local.set(
            {
              'device_fingerprint': str3
            }), arr(str3);
          }
        });
      });
      if (typeof window !== 'undefined')
      {
        const fingerprint2 = (window.__WINGO_SEC_AUTH__?.fingerprint || localStorage.getItem(
            'wingo_device_fingerprint') || '')
          .trim();
        if (fingerprint2) return fingerprint2;
      }
      return 'ext_hw_default';
    }

    function createLockedPrediction(p14, p22)
    {
      return {
        'period': p14 || 'Awaiting Next Round...',
        'size': 'LOCKED',
        'number': -1,
        'allNumbers': [],
        'top3Numbers': [],
        'color': 'LOCKED',
        'colorFormatted': 'VIP Key Required',
        'ballClass': 'ball-muted',
        'confidence': 0,
        'strategyName': '🔒 VIP Key Required',
        'logicType': p22 || 'Enter your valid VIP Key from wingoaibot.com to unlock predictions.',
        'level': 1,
        'isLocked': true,
        'timestamp': new Date()
          .toISOString()
      };
    }
    async function generatePrediction(p15, p23, mode = 'AUTO', num5 = 0, opts2 = {})
    {
      if (!p15) return {
        'period': p15 || 'Awaiting Next Round...',
        'size': 'PENDING', 'number': -1, 'allNumbers': [], 'top3Numbers': [],
        'color': 'PENDING', 'colorFormatted': 'Pending', 'ballClass': 'ball-muted',
        'confidence': 0, 'strategyName': 'Initializing',
        'logicType': 'Connecting to server...',
        'level': 1, 'timestamp': new Date().toISOString()
      };
      // Server first. The local engine answers only if the server has no usable reply.
      const local = getAutonomousSmartAiFallback(p15, p23, num5);
      let raw = null, timer = null;
      try
      {
        raw = await Promise.race([
          serverTransport(String(p15), getValidHistory(p23), (opts2 && opts2.duration) || '1m'),
          new Promise(resolve => { timer = setTimeout(() => resolve(null), SERVER_WAIT_MS); })
        ]);
      }
      catch (err7)
      {
        raw = null;
      }
      clearTimeout(timer);
      return buildServerPrediction(p15, raw, local) || { ...local, 'fromServer': false };
    }

    const SERVER_WAIT_MS = 5000;

    // Default transport: ask the service worker, which owns auth, the request and the cache.
    // The service worker itself replaces this with a direct call (setServerTransport).
    let serverTransport = function(period, history, duration)
    {
      return new Promise(resolve =>
      {
        try
        {
          if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.id) return resolve(null);
          chrome.runtime.sendMessage(
          {
            'action': 'GET_PREDICTION',
            'payload': { 'period': period, 'history': history.slice(0, 100), 'duration': duration }
          }, resp =>
          {
            if (chrome.runtime.lastError || !resp || !resp.success) return resolve(null);
            resolve(resp.prediction || null);
          });
        }
        catch (err8)
        {
          resolve(null);
        }
      });
    };

    function setServerTransport(fn)
    {
      serverTransport = fn;
    }

    // Maps a raw /extension/predict reply onto the prediction shape the UI and auto-bet use.
    // Returns null if the reply has no usable BIG/SMALL.
    function buildServerPrediction(period, raw, local)
    {
      if (!raw || (raw.size !== 'BIG' && raw.size !== 'SMALL')) return null;
      // Only digits the server actually sent, 0-9, in its order. Nothing is filled in.
      const toDigit = v =>
      {
        const x = (v !== null && typeof v === 'object') ? (v.number !== undefined ? v.number : v.num) : v;
        if (x === null || x === undefined || x === '') return null;
        const n = Number(x);
        return Number.isInteger(n) && n >= 0 && n <= 9 ? n : null;
      };
      const picks = [];
      const add = v =>
      {
        const n = toDigit(v);
        if (n !== null && !picks.includes(n)) picks.push(n);
      };
      add(raw.number);
      for (const list of [raw.candidates, raw.top3Numbers, raw.numbers])
      {
        if (Array.isArray(list)) list.forEach(add);
      }
      const top3 = picks.slice(0, 3);
      const color = top3.length ? deriveColorFromNumber(top3[0])
        : { 'color': 'UNKNOWN', 'colorFormatted': '—', 'ballClass': 'ball-muted' };
      const srvConf = Number(raw.confidence);
      const confidence = srvConf > 0 && srvConf <= 100 ? Math.round(srvConf)
        : (local.size === raw.size ? local.confidence : 55);
      return {
        'period': period,
        'size': raw.size,
        'number': top3.length ? top3[0] : -1,
        'allNumbers': [],
        'top3Numbers': top3,
        'color': color.color,
        'colorFormatted': color.colorFormatted,
        'ballClass': color.ballClass,
        'confidence': confidence,
        'strategyName': raw.strategyName || 'Server AI Prediction',
        'logicType': raw.logicType || raw.logic || raw.strategy || raw.strategyName || 'Server AI',
        'level': local.level,
        'isLocked': false,
        'fromServer': true,
        'indicators': local.indicators,
        // auto-bet sits out unless the pattern indicators agree with the server's side
        'skip': !local.indicators || local.indicators.decision !== raw.size,
        'timestamp': new Date().toISOString()
      };
    }

    // ── Strategy namer: maps dominant signals → human-readable strategy label ──
    function nameStrategy(sigHits, predictedSize, streak, altLen) {
      var keys = Object.keys(sigHits);
      // Long-streak reversal
      if (streak >= 5 && keys.some(function(k){ return /^REV/.test(k) && sigHits[k] >= 5; })) {
        return 'Tiger Strike [' + streak + 'x→' + predictedSize + ']';
      }
      // Short-streak ride
      if (streak >= 2 && keys.some(function(k){ return /^RIDE/.test(k); })) {
        return 'Dragon Ride [' + streak + 'x ' + predictedSize + ']';
      }
      // Zigzag alternation
      if (altLen >= 4 && keys.some(function(k){ return /^ZIG/.test(k) && sigHits[k] >= 4; })) {
        return 'Zigzag Wave [' + altLen + 'z ' + predictedSize + ']';
      }
      // Local anomaly (frequency deviation spike)
      if (sigHits['ANOM↓'] || sigHits['ANOM↑']) {
        return 'Anomaly Break [' + predictedSize + ']';
      }
      // Cluster (low volatility ride)
      if (sigHits['CLUST']) {
        return 'Storm Cluster [' + predictedSize + ']';
      }
      // Macro mean-reversion
      if (keys.some(function(k){ return k === 'MR50↓' || k === 'MR50↑' || k === 'MR20↓' || k === 'MR20↑'; })) {
        return predictedSize === 'BIG' ? 'Iron Surge [' + predictedSize + ']' : 'Iron Wall [' + predictedSize + ']';
      }
      // 5-round momentum
      if (sigHits['M5↑'] || sigHits['M5↓']) {
        return predictedSize === 'BIG' ? 'Bull Charge [5R ' + predictedSize + ']' : 'Bear Wave [5R ' + predictedSize + ']';
      }
      // Loss-streak recovery
      if (sigHits['LSB']) { return 'Phoenix Rise [' + predictedSize + ']'; }
      return 'Balanced Field [' + predictedSize + ']';
    }

    // ── Autonomous AI Momentum: statistical side selection ──
    // All arrays of sides are newest-first; index i describes the state "just after round i settled".
    const STAT_MIN_SAMPLES = 3,
      STAT_MIN_PROBABILITY = 0.65,
      MOMENTUM_DECAY = 0.8,
      MOMENTUM_MIN_STRENGTH = 0.6,
      MOMENTUM_MIN_HISTORY = 10;

    // Names the trap the board was in at index i, so identical situations can be compared.
    function getTrapKey(sides, i)
    {
      let run = 1;
      while (i + run < sides.length && sides[i + run] === sides[i]) run++;
      let prevRun = 0;
      for (let j = i + run; j < sides.length && sides[j] === sides[i + run]; j++) prevRun++;
      if (run === 1 && prevRun === 1)
      {
        let zig = 2;
        while (i + zig < sides.length && sides[i + zig] !== sides[i + zig - 1]) zig++;
        return 'Zigzag ' + Math.min(zig, 5) + 'x';
      }
      return 'Run ' + Math.min(run, 5) + ' after ' + Math.min(prevRun, 3);
    }

    // Laplace-smoothed probability that the next round is BIG, over past rounds matching keyAt(i) === keyAt(0).
    function estimateNextBig(sides, keyAt)
    {
      const key = keyAt(0);
      let samples = 0,
        big = 0;
      for (let i = 1; i < sides.length; i++)
      {
        if (keyAt(i) !== key) continue;
        samples++;
        if (sides[i - 1] === 'BIG') big++;
      }
      return {
        'key': key,
        'samples': samples,
        'pBig': (big + 1) / (samples + 2)
      };
    }

    // Returns { size, reason } when the history supports a call, otherwise null (classic rules decide).
    function getStatisticalSignal(sides)
    {
      const decide = (stat, label) =>
      {
        const p = Math.max(stat.pBig, 1 - stat.pBig);
        if (stat.samples < STAT_MIN_SAMPLES || p < STAT_MIN_PROBABILITY) return null;
        const size = stat.pBig > 0.5 ? 'BIG' : 'SMALL';
        return {
          'size': size,
          'reason': label + ' [' + stat.samples + ' samples, ' + Math.round(p * 100) + '% ' + size + ']'
        };
      };
      const trap = estimateNextBig(sides, i => getTrapKey(sides, i)),
        trapCall = decide(trap, 'Autonomous 🎯 Trap Stats: ' + trap.key);
      if (trapCall) return trapCall;
      for (let order = 3; order >= 2; order--)
      {
        if (sides.length <= order) continue;
        const call = decide(estimateNextBig(sides, i => i + order <= sides.length ? sides.slice(i, i + order)
          .join() : null), 'Autonomous 🧮 Markov-' + order);
        if (call) return call;
      }
      if (sides.length >= MOMENTUM_MIN_HISTORY)
      {
        let sum = 0,
          total = 0,
          w = 1;
        for (const side of sides)
        {
          sum += side === 'BIG' ? w : -w, total += w, w *= MOMENTUM_DECAY;
        }
        const m = sum / total;
        if (Math.abs(m) >= MOMENTUM_MIN_STRENGTH)
        {
          const size = m > 0 ? 'BIG' : 'SMALL';
          return {
            'size': size,
            'reason': 'Autonomous 📈 AI Momentum [' + Math.round(Math.abs(m) * 100) + '% ' + size + ']'
          };
        }
      }
      return null;
    }

    // ── Pattern indicators: each votes BIG / SMALL / null, weighted by its recent hit rate ──
    const VOTE_MIN_HISTORY = 10,
      VOTE_SCORE_WINDOW = 30,
      VOTE_MIN_MARGIN = 0.2;
    const otherSide = side => side === 'BIG' ? 'SMALL' : 'BIG';
    const sideFromStat = stat => stat.samples < STAT_MIN_SAMPLES || stat.pBig === 0.5 ? null :
      stat.pBig > 0.5 ? 'BIG' : 'SMALL';
    const PATTERN_INDICATORS = [
      ['Trap', s => sideFromStat(estimateNextBig(s, i => getTrapKey(s, i)))],
      ['Markov', s => s.length < 3 ? null : sideFromStat(estimateNextBig(s, i => i + 2 <= s.length ? s[i] + s[i + 1] :
        null))],
      ['Momentum', s =>
      {
        let sum = 0,
          w = 1;
        for (const side of s.slice(0, 20)) sum += side === 'BIG' ? w : -w, w *= MOMENTUM_DECAY;
        return Math.abs(sum) < 0.75 ? null : sum > 0 ? 'BIG' : 'SMALL';
      }],
      ['Streak', s => s.length >= 3 && s[0] === s[1] && s[1] === s[2] ? s[0] : null],
      ['Zigzag', s => s.length >= 3 && s[0] !== s[1] && s[1] !== s[2] ? otherSide(s[0]) : null]
    ];

    function getPatternVotes(sides)
    {
      let score = 0,
        totalWeight = 0,
        voters = 0;
      const votes = PATTERN_INDICATORS.map(([name, predict]) =>
      {
        let calls = 0,
          hits = 0;
        for (let i = 1; i <= VOTE_SCORE_WINDOW && i < sides.length; i++)
        {
          const call = predict(sides.slice(i));
          if (!call) continue;
          calls++;
          if (call === sides[i - 1]) hits++;
        }
        const rate = (hits + 1) / (calls + 2),
          side = predict(sides);
        if (side)
        {
          // An indicator that has been no better than a coin flip gets only a token weight.
          const weight = Math.max(0.02, rate - 0.5);
          score += side === 'BIG' ? weight : -weight, totalWeight += weight, voters++;
        }
        return {
          'name': name,
          'side': side,
          'accuracy': calls ? Math.round(100 * hits / calls) : null
        };
      });
      const margin = totalWeight ? Math.abs(score) / totalWeight : 0,
        decided = sides.length >= VOTE_MIN_HISTORY && voters > 0 && totalWeight >= 0.1 && margin >= VOTE_MIN_MARGIN;
      return {
        'votes': votes,
        'decision': decided ? score > 0 ? 'BIG' : 'SMALL' : 'SKIP'
      };
    }

    // Digits of the chosen side, most frequent first; ties go to the most recently seen.
    function rankNumbersForSide(history, size)
    {
      const pool = size === 'BIG' ? [7, 8, 6, 9, 5] : [2, 3, 1, 4, 0],
        score = new Map(pool.map(n => [n, 0]));
      history.forEach((item, i) =>
      {
        if (score.has(item.number)) score.set(item.number, score.get(item.number) + 1 + 1 / (i + 2) / 1000);
      });
      return pool.sort((a, b) => score.get(b) - score.get(a))
        .slice(0, 3);
    }

    function getAutonomousSmartAiFallback(p16, p24, p3) {
      const h = getValidHistory(p24);
      // ── SMART AI ADAPTIVE BRAIN v2.0 (Autonomous) ──
      // 10 independent signals: multi-window static frequency + anomaly detection + pattern engine
      const votes = { BIG: 0, SMALL: 0 };
      const sigHits = {};

      if (h.length >= 3) {
        // ── Multi-window static frequency analysis ──
        const wSizes = [5, 10, 20, 30, 50];
        const freq = {};
        for (const w of wSizes) {
          const hw = h.slice(0, Math.min(w, h.length));
          const bigC = hw.filter(r => r.size === 'BIG').length;
          freq[w] = { n: hw.length, big: bigC, ratio: hw.length ? bigC / hw.length : 0.5 };
        }

        // S1: 50-round macro mean-reversion (highest weight, slow-moving)
        if (freq[50].n >= 20) {
          if (freq[50].ratio > 0.60) { votes.SMALL += 4; sigHits['MR50↓'] = 4; }
          else if (freq[50].ratio < 0.40) { votes.BIG += 4; sigHits['MR50↑'] = 4; }
        }

        // S2: 20-round medium mean-reversion
        if (freq[20].n >= 10) {
          if (freq[20].ratio > 0.65) { votes.SMALL += 3; sigHits['MR20↓'] = 3; }
          else if (freq[20].ratio < 0.35) { votes.BIG += 3; sigHits['MR20↑'] = 3; }
        }

        // S3: 10-round hot-side momentum
        if (freq[10].n >= 5) {
          if (freq[10].ratio >= 0.80) { votes.BIG += 2; sigHits['hot10↑'] = 2; }
          else if (freq[10].ratio <= 0.20) { votes.SMALL += 2; sigHits['hot10↓'] = 2; }
        }

        // S4: 5-round short momentum
        if (freq[5].n >= 3) {
          if (freq[5].ratio >= 0.80) { votes.BIG += 3; sigHits['M5↑'] = 3; }
          else if (freq[5].ratio <= 0.20) { votes.SMALL += 3; sigHits['M5↓'] = 3; }
          else { h[0].size === 'BIG' ? (votes.BIG += 1) : (votes.SMALL += 1); }
        }

        // S5: Run-length streak detection
        let streakV = 1;
        for (let si = 1; si < h.length && h[si].size === h[0].size; si++) streakV++;
        if (streakV >= 7) {
          h[0].size === 'BIG' ? (votes.SMALL += 7) : (votes.BIG += 7); sigHits['REV' + streakV] = 7;
        } else if (streakV >= 5) {
          h[0].size === 'BIG' ? (votes.SMALL += 5) : (votes.BIG += 5); sigHits['REV' + streakV] = 5;
        } else if (streakV >= 3) {
          h[0].size === 'BIG' ? (votes.SMALL += 3) : (votes.BIG += 3); sigHits['REV' + streakV] = 3;
        } else if (streakV >= 2) {
          h[0].size === 'BIG' ? (votes.BIG += 3) : (votes.SMALL += 3); sigHits['RIDE' + streakV] = 3;
        }

        // S6: Alternation / zigzag pattern
        let altLenV = 0;
        for (let ai = 0; ai < h.length - 1 && h[ai].size !== h[ai + 1].size; ai++) altLenV++;
        if (altLenV >= 6) {
          h[0].size === 'BIG' ? (votes.SMALL += 6) : (votes.BIG += 6); sigHits['ZIG' + altLenV] = 6;
        } else if (altLenV >= 4) {
          h[0].size === 'BIG' ? (votes.SMALL += 4) : (votes.BIG += 4); sigHits['ZIG' + altLenV] = 4;
        } else if (altLenV >= 2) {
          h[0].size === 'BIG' ? (votes.SMALL += 2) : (votes.BIG += 2); sigHits['ALT'] = 2;
        }

        // S7: 2-2 / 2-2-2 block pattern
        if (h.length >= 6) {
          const b = h.slice(0, 6).map(r => r.size);
          if (b[0] === b[1] && b[2] === b[3] && b[0] !== b[2]) {
            b[0] === 'BIG' ? (votes.BIG += 2) : (votes.SMALL += 2); sigHits['22P'] = 2;
          } else if (b[0] === b[1] && b[2] === b[3] && b[4] === b[5] && b[0] !== b[2]) {
            b[2] === 'BIG' ? (votes.BIG += 3) : (votes.SMALL += 3); sigHits['222F'] = 3;
          }
        }

        // S8: Local anomaly — frequency deviation spike (10r vs 30r)
        if (freq[10].n >= 8 && freq[30].n >= 15) {
          const dev = freq[10].ratio - freq[30].ratio;
          if (dev > 0.30) { votes.SMALL += 3; sigHits['ANOM↓'] = 3; }
          else if (dev < -0.30) { votes.BIG += 3; sigHits['ANOM↑'] = 3; }
        }

        // S9: Cluster analysis (volatility indicator)
        if (h.length >= 10) {
          let changes = 0;
          for (let ci = 0; ci < 9; ci++) { if (h[ci].size !== h[ci + 1].size) changes++; }
          if (changes <= 2) {
            h[0].size === 'BIG' ? (votes.BIG += 3) : (votes.SMALL += 3); sigHits['CLUST'] = 3;
          } else if (changes >= 7) {
            h[0].size === 'BIG' ? (votes.SMALL += 2) : (votes.BIG += 2); sigHits['VOLAT'] = 2;
          }
        }
      } else {
        votes.BIG += 1;
      }

      // S10: Loss streak recovery bias
      if (p3 >= 2) {
        const opp = h.length > 0 && h[0].size === 'BIG' ? 'SMALL' : 'BIG';
        opp === 'BIG' ? (votes.BIG += 2) : (votes.SMALL += 2); sigHits['LSB'] = 2;
      }

      // Adaptive Brain picks the fallback side; the statistics and the indicator vote override it.
      const sides = h.map(item => item.size).filter(Boolean),
        signal = getStatisticalSignal(sides),
        indicators = getPatternVotes(sides);
      let predictedSize = votes.BIG >= votes.SMALL ? 'BIG' : 'SMALL';
      if (signal) predictedSize = signal.size;
      if (indicators.decision !== 'SKIP') predictedSize = indicators.decision;
      const totalV = votes.BIG + votes.SMALL || 1;
      const winV   = Math.max(votes.BIG, votes.SMALL);
      const consensus = winV / totalV;
      const baseConf  = Math.round(55 + (consensus - 0.5) * 72); // 55–91

      // ── Strategy naming ──
      let streakFinal = 1;
      for (let si2 = 1; si2 < h.length && h[si2].size === h[0].size; si2++) streakFinal++;
      let altFinal = 0;
      for (let ai2 = 0; ai2 < h.length - 1 && h[ai2].size !== h[ai2 + 1].size; ai2++) altFinal++;
      const stratLabel = signal && signal.size === predictedSize ? signal.reason : nameStrategy(sigHits, predictedSize, streakFinal, altFinal);

      const top3 = rankNumbersForSide(h, predictedSize);
      const bestNum = top3[0];

      const colorResult = deriveColorFromNumber(bestNum);
      const finalConf   = Math.min(96, baseConf + (p3 >= 2 ? 6 : 0));

      return {
        'period': p16,
        'size': predictedSize,
        'number': bestNum,
        'allNumbers': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        'top3Numbers': top3,
        'color': colorResult.color,
        'colorFormatted': colorResult.colorFormatted,
        'ballClass': colorResult.ballClass,
        'confidence': finalConf,
        'strategyName': 'Smart AI Adaptive Brain v2.0 (Autonomous)',
        'logicType': stratLabel,
        'level': (p3 || 0) + 1,
        'isLocked': false,
        'indicators': indicators,
        'skip': indicators.decision === 'SKIP',
        'timestamp': new Date().toISOString()
      };
    }
    if (typeof window !== 'undefined') window.getAutonomousSmartAiFallback = getAutonomousSmartAiFallback;
    if (typeof globalThis !== 'undefined') globalThis.getAutonomousSmartAiFallback = getAutonomousSmartAiFallback;

    function evaluateOutcome(record2, p17)
    {
      const normalizedRecord = normalizeRecord(p17);
      if (!normalizedRecord || !record2 || record2.size === 'PENDING' || record2.size === 'LOCKED' || record2.isLocked)
        return {
          'outcome': 'PENDING',
          'isWin': false,
          'hitNumber': false
        };
      const sizeMatch = record2.size === normalizedRecord.size,
        numberMatch = record2.number !== -1 && record2.number === normalizedRecord.number;
      return {
        'period': record2.period,
        'actualPeriod': normalizedRecord.period,
        'predictedSize': record2.size,
        'actualSize': normalizedRecord.size,
        'predictedNumber': record2.number,
        'actualNumber': normalizedRecord.number,
        'actualColor': normalizedRecord.color,
        'isWin': sizeMatch,
        'hitNumber': numberMatch,
        'outcome': sizeMatch ? 'WIN' : 'LOSE'
      };
    }

    function learnSettledRound()
    {}
    return {
      'digitalRoot': digitalRoot,
      'calculateReferencePeriod': calculateReferencePeriod,
      'calculateNextPeriod': calculateNextPeriod,
      'getLiveTargetPeriod': getLiveTargetPeriod,
      'normalizeRecord': normalizeRecord,
      'getValidHistory': getValidHistory,
      'deriveColorFromNumber': deriveColorFromNumber,
      'generatePrediction': generatePrediction,
      'setServerTransport': setServerTransport,
      'getAutonomousSmartAiFallback': getAutonomousSmartAiFallback,
      'getPatternVotes': getPatternVotes,
      'evaluateOutcome': evaluateOutcome,
      'learnSettledRound': learnSettledRound
    };
  }));
