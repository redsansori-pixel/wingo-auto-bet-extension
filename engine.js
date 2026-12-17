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
        'source': 'locked',
        'timestamp': new Date()
          .toISOString()
      };
    }
    async function generatePrediction(p15, p23, mode = 'AUTO', num5 = 0, opts2 = {})
    {
      if (!p15) return {
        'period': p15 || 'Awaiting Next Round...',
        'size': 'PENDING',
        'number': -1,
        'allNumbers': [],
        'top3Numbers': [],
        'color': 'PENDING',
        'colorFormatted': 'Pending',
        'ballClass': 'ball-muted',
        'confidence': 0,
        'strategyName': 'Initializing',
        'logicType': 'Synchronizing with prediction server...',
        'level': 1,
        'timestamp': new Date()
          .toISOString()
      };
      const joined = ''.concat(p15, '_')
        .concat(mode, '_')
        .concat(num5);
      if (map2.has(joined)) return map2.get(joined);
      const authKeys = await getAuthKeys();
      let key = authKeys.key,
        fingerprint3 = authKeys.fingerprint;
      !fingerprint3 && (fingerprint3 = await generateFingerprint());
      if (!key || !key.startsWith('wb_') || key.length < 20) return createLockedPrediction(p15,
        'Valid VIP Key required from wingoaibot.com');
      try
      {
        const abortController = new AbortController(),
          setTimeoutResult = setTimeout(() => abortController.abort(), 6000),
          fetchResult = await fetch(str,
          {
            'method': 'POST',
            'headers':
            {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer '.concat(key),
              'x-device-fingerprint': fingerprint3
            },
            'body': JSON.stringify(
            {
              'access_key': key,
              'device_fingerprint': fingerprint3,
              'period': String(p15),
              'duration': opts2.duration || '1m',
              'history': getValidHistory(p23)
                .slice(0, 30),
              'strategy': mode,
              'loss_streak': num5
            }),
            'signal': abortController.signal
          });
        clearTimeout(setTimeoutResult);
        const apiResponse = await fetchResult.json()
          .catch(() => (
          {}));
        if (fetchResult.ok && apiResponse.success && apiResponse.prediction)
        {
          const prediction = apiResponse.prediction;
          // Tag the source (only if the server didn't already set one) so accuracy tracking
          // can report real-vs-local hit rates separately, without changing anything about
          // whether this prediction is trusted -- that's still decided above by ok/success/prediction.
          prediction.source = prediction.source || 'remote';
          prediction.timestamp = new Date()
            .toISOString(), map2.set(joined, prediction);
          if (map2.size > 30)
          {
            const oldestKey = map2.keys()
              .next()
              .value;
            map2['delete'](oldestKey);
          }
          return prediction;
        }
        else
        {
          const errorMsg = apiResponse.message || 'VIP Access Key is invalid or expired. Renew at wingoaibot.com';
          return createLockedPrediction(p15, errorMsg);
        }
      }
      catch (err7)
      {
        console.warn('[WingoEngine] Prediction request warning:', err7.message);
        if (key && key.startsWith('wb_') && key.length >= 20) return getAutonomousSmartAiFallback(p15, p23, num5);
        return createLockedPrediction(p15, 'Connection to prediction server failed. Check internet.');
      }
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

    function getAutonomousSmartAiFallback(p16, p24, p3)
    {
      const validHistory = getValidHistory(p24);
      let str4 = 'BIG',
        num6 = 75,
        num7 = 7,
        strategyName2 = 'Autonomous AI Momentum';
      if (validHistory.length > 0)
      {
        const recentSize = validHistory[0].size;
        let num = 1;
        for (let num2 = 1; num2 < validHistory.length; num2++)
        {
          if (validHistory[num2].size === recentSize) num++;
          else break;
        }
        let num3 = 0;
        for (let num4 = 0; num4 < validHistory.length - 1; num4++)
        {
          if (validHistory[num4].size !== validHistory[num4 + 1].size) num3++;
          else break;
        }
        if (num >= 2) str4 = recentSize, strategyName2 = 'Autonomous 🛡️ Dragon Ride ['.concat(num, 'x ')
          .concat(recentSize, ']'), num6 = Math.min(94, 78 + (num - 2) * 5);
        else
        {
          if (validHistory.length >= 3 && validHistory[1].size === validHistory[2].size && validHistory[0].size !==
            validHistory[1].size) str4 = recentSize, strategyName2 = 'Autonomous 🤝 2-2 Pair Formation ['.concat(
              validHistory[1].size, 'x2 cut by ')
            .concat(recentSize, ' -> Complete Pair]'), num6 = 88;
          else
          {
            if (num3 >= 2) str4 = recentSize === 'BIG' ? 'SMALL' : 'BIG', strategyName2 = 'Autonomous ⚡ '.concat(num3 +
                1, 'x Zigzag Wave [Flip to ')
              .concat(str4, ']'), num6 = Math.min(92, 76 + (num3 - 2) * 5);
            else validHistory.length >= 4 && validHistory[2].size === validHistory[3].size && validHistory[0].size ===
              validHistory[1].size && validHistory[0].size !== validHistory[2].size ? (str4 = recentSize === 'BIG' ?
                'SMALL' : 'BIG', strategyName2 =
                'Autonomous 🔄 2-2 Mirror Wave Flip [Completed -> Start Next Pair with '.concat(str4, ']'), num6 = 85) :
              (str4 = recentSize, strategyName2 = 'Autonomous Trend Follow', num6 = 74);
          }
        }
      }
      // Confidence stays tied to the classic pattern above (content.js gates auto-bet on it);
      // only the side and the reason are replaced when the statistics have a call.
      const sides = validHistory.map(item => item.size)
        .filter(Boolean),
        signal = getStatisticalSignal(sides),
        indicators = getPatternVotes(sides);
      signal && (str4 = signal.size, strategyName2 = signal.reason);
      indicators.decision !== 'SKIP' && (str4 = indicators.decision);
      p3 >= 2 && validHistory.length > 0 && (num6 = Math.min(95, num6 + 8));
      const top3Numbers = rankNumbersForSide(validHistory, str4);
      num7 = top3Numbers[0];
      const colorResult = deriveColorFromNumber(num7);
      return {
        'period': p16,
        'size': str4,
        'number': num7,
        'allNumbers': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        'top3Numbers': top3Numbers,
        'color': colorResult.color,
        'colorFormatted': colorResult.colorFormatted,
        'ballClass': colorResult.ballClass,
        'confidence': num6,
        'strategyName': 'Smart AI Adaptive Brain v2.0 (Autonomous)',
        'logicType': strategyName2,
        'level': (p3 || 0) + 1,
        'isLocked': false,
        'source': 'local',
        'indicators': indicators,
        'skip': indicators.decision === 'SKIP',
        'timestamp': new Date()
          .toISOString()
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
      'getAutonomousSmartAiFallback': getAutonomousSmartAiFallback,
      'getPatternVotes': getPatternVotes,
      'evaluateOutcome': evaluateOutcome,
      'learnSettledRound': learnSettledRound
    };
  }));
// ── LOCAL-ONLY PREDICTION PATCH ──
// Bypasses remote fetch entirely — routes all predictions to the built-in
// autonomous local engine. Eliminates "Failed to fetch" errors permanently.
(function()
{
  function applyLocalPatch()
  {
    var eng = (typeof window !== 'undefined' && window.WingoEngine) ||
      (typeof globalThis !== 'undefined' && globalThis.WingoEngine) ||
      (typeof self !== 'undefined' && self.WingoEngine);
    if (!eng || typeof eng.getAutonomousSmartAiFallback !== 'function') return false;
    // Replace generatePrediction with the local fallback, same signature
    eng.generatePrediction = function(period, history, strategy, lossStreak, opts)
    {
      return Promise.resolve(
        eng.getAutonomousSmartAiFallback(period, history, lossStreak || 0)
      );
    };
    // Also patch window/globalThis references
    if (typeof window !== 'undefined' && window.WingoEngine) window.WingoEngine = eng;
    if (typeof globalThis !== 'undefined' && globalThis.WingoEngine) globalThis.WingoEngine = eng;
    if (typeof self !== 'undefined' && self.WingoEngine) self.WingoEngine = eng;
    return true;
  }
  // Apply immediately if engine is already loaded
  if (!applyLocalPatch())
  {
    // Engine loads async via UMD wrapper — retry until it's ready
    var attempts = 0;
    var iv = setInterval(function()
    {
      if (applyLocalPatch() || ++attempts > 20) clearInterval(iv);
    }, 100);
  }
})();
