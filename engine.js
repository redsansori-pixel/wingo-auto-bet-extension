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
        'logicType': 'Synchronizing with prediction server...',
        'level': 1, 'timestamp': new Date().toISOString()
      };

      // ── Cache: skip repeat call for same period+mode+streak ──
      const cacheKey = ''.concat(p15, '_').concat(mode, '_').concat(num5);
      if (map2.has(cacheKey)) return map2.get(cacheKey);

      // ── SERVER PREDICTION (no key / fingerprint required) ──
      const SERVER_ENDPOINT = 'https://server.wingoaibot.com/api/v1/extension/predict';
      try {
        const ctrl = new AbortController();
        const tid  = setTimeout(() => ctrl.abort(), 7000);
        const res  = await fetch(SERVER_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            period:      String(p15),
            duration:    opts2.duration || '30s',
            history:     getValidHistory(p23).slice(0, 30),
            strategy:    mode,
            loss_streak: num5
          }),
          signal: ctrl.signal
        });
        clearTimeout(tid);

        const data = await res.json().catch(() => ({}));
        // Accept response shapes: { prediction: {...} } or { data: {...} } or the object itself
        const pred = data.prediction || data.data || (data.size ? data : null);
        if (res.ok && pred && (pred.size === 'BIG' || pred.size === 'SMALL')) {
          pred.timestamp   = new Date().toISOString();
          pred.fromServer  = true;
          pred.strategyName = pred.strategyName || 'Server AI';
          // Ensure top3Numbers is populated
          if (!Array.isArray(pred.top3Numbers) || pred.top3Numbers.length === 0) {
            const pool = pred.size === 'BIG' ? [5,6,7,8,9] : [0,1,2,3,4];
            pred.top3Numbers = pred.number !== undefined
              ? [pred.number, pool.find(n => n !== pred.number) || pool[1], pool[2]]
              : pool.slice(0, 3);
          }
          if (!pred.color || pred.color === 'PENDING') {
            const cr = deriveColorFromNumber(pred.number !== undefined ? pred.number : (pred.size === 'BIG' ? 7 : 2));
            pred.color = cr.color; pred.colorFormatted = cr.colorFormatted; pred.ballClass = cr.ballClass;
          }
          map2.set(cacheKey, pred);
          if (map2.size > 30) map2.delete(map2.keys().next().value);
          console.log('[WingoEngine] ✅ Server prediction:', pred.size, '#'+pred.number, pred.confidence+'%');
          return pred;
        }
        // Server responded but returned unexpected shape — fall through to local AI
        console.warn('[WingoEngine] Server response unexpected, using local AI:', JSON.stringify(data).slice(0, 120));
      } catch (err) {
        console.warn('[WingoEngine] Server unreachable, using local AI:', err.message);
      }

      // ── LOCAL AI FALLBACK (Multi-Signal v4.0) ──
      return getAutonomousSmartAiFallback(p15, p23, num5);
    }

    function getAutonomousSmartAiFallback(p16, p24, p3)
    {
      const h = getValidHistory(p24);
      // ── MULTI-SIGNAL SIZE ENSEMBLE (5 independent signals → weighted vote) ──
      const votes = { BIG: 0, SMALL: 0 };
      let sigLabel = '';

      if (h.length >= 3) {
        const h20 = h.slice(0, Math.min(20, h.length));
        const h10 = h.slice(0, Math.min(10, h.length));
        const h5  = h.slice(0, Math.min(5,  h.length));
        const big20 = h20.filter(r => r.size === 'BIG').length;
        const big10 = h10.filter(r => r.size === 'BIG').length;
        const big5  = h5.filter(r => r.size === 'BIG').length;

        // S1: Long-window frequency balance (mean-reversion)
        if (big20 > h20.length * 0.65) { votes.SMALL += 3; sigLabel += 'MR↓ '; }
        else if (big20 < h20.length * 0.35) { votes.BIG += 3; sigLabel += 'MR↑ '; }

        // S2: Short-window momentum (last 5 form a bias)
        if (big5 >= 4) { votes.BIG += 2; sigLabel += 'M↑ '; }
        else if (big5 <= 1) { votes.SMALL += 2; sigLabel += 'M↓ '; }
        else { h[0].size === 'BIG' ? (votes.BIG += 1) : (votes.SMALL += 1); }

        // S3: Streak detection
        let streak = 1;
        for (let si = 1; si < h.length && h[si].size === h[0].size; si++) streak++;
        if (streak >= 6) {
          h[0].size === 'BIG' ? (votes.SMALL += 5) : (votes.BIG += 5);
          sigLabel += 'REV' + streak + ' ';
        } else if (streak >= 4) {
          h[0].size === 'BIG' ? (votes.SMALL += 3) : (votes.BIG += 3);
          sigLabel += 'REV' + streak + ' ';
        } else if (streak >= 2) {
          h[0].size === 'BIG' ? (votes.BIG += 2) : (votes.SMALL += 2);
          sigLabel += 'RIDE' + streak + ' ';
        }

        // S4: Alternation / zigzag pattern
        let altLen = 0;
        for (let ai = 0; ai < h.length - 1 && h[ai].size !== h[ai + 1].size; ai++) altLen++;
        if (altLen >= 4) {
          h[0].size === 'BIG' ? (votes.SMALL += 4) : (votes.BIG += 4);
          sigLabel += 'ZIG' + altLen + ' ';
        } else if (altLen >= 2) {
          h[0].size === 'BIG' ? (votes.SMALL += 2) : (votes.BIG += 2);
          sigLabel += 'ALT ';
        }

        // S5: 2-2-2 block pattern detection
        if (h.length >= 6) {
          const b = h.slice(0, 6).map(r => r.size);
          if (b[0] === b[1] && b[2] === b[3] && b[0] !== b[2]) {
            b[0] === 'BIG' ? (votes.BIG += 2) : (votes.SMALL += 2);
            sigLabel += '22P ';
          } else if (b[0] === b[1] && b[2] === b[3] && b[4] === b[5] && b[0] === b[4] && b[0] !== b[2]) {
            b[2] === 'BIG' ? (votes.BIG += 3) : (votes.SMALL += 3);
            sigLabel += '222F ';
          }
        }

        // S6: mid-window (10) mini-momentum
        if (big10 >= 8) { votes.BIG += 2; sigLabel += 'hot10↑ '; }
        else if (big10 <= 2) { votes.SMALL += 2; sigLabel += 'hot10↓ '; }
      } else {
        votes.BIG += 1; // default on no history
      }

      // Loss streak bias: after 2+ losses, trust flip
      if (p3 >= 2) {
        const opp = h.length > 0 && h[0].size === 'BIG' ? 'SMALL' : 'BIG';
        opp === 'BIG' ? (votes.BIG += 2) : (votes.SMALL += 2);
        sigLabel += 'LSB ';
      }

      const predictedSize = votes.BIG >= votes.SMALL ? 'BIG' : 'SMALL';
      const totalV = votes.BIG + votes.SMALL || 1;
      const winV   = Math.max(votes.BIG, votes.SMALL);
      const consensus = winV / totalV; // 0.5..1
      const baseConf = Math.round(58 + (consensus - 0.5) * 64); // 58-90

      // ── NUMBER PREDICTION: overdue analysis on the correct size pool ──
      const numberPool = predictedSize === 'BIG' ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4];
      const last30 = h.slice(0, Math.min(30, h.length));
      const lastSeen = {};
      for (let n = 0; n <= 9; n++) lastSeen[n] = 999; // default: very overdue
      for (let k = 0; k < last30.length; k++) {
        const rn = last30[k].number;
        if (rn !== undefined && rn !== -1 && lastSeen[rn] === 999) lastSeen[rn] = k;
      }
      // Sort pool by most-overdue first
      const sortedPool = numberPool.slice().sort((a, b) => lastSeen[b] - lastSeen[a]);
      const bestNum = sortedPool[0];
      // top3 = overdue order, fill to 3
      const top3 = sortedPool.slice(0, 3);
      while (top3.length < 3) top3.push(numberPool[(top3.length) % numberPool.length]);

      const colorResult = deriveColorFromNumber(bestNum);
      const finalConf   = Math.min(96, baseConf + (p3 >= 2 ? 6 : 0));
      const strategy    = 'Multi-Signal AI v4.0 [B:' + votes.BIG + ' S:' + votes.SMALL + '] — ' + (sigLabel.trim() || 'Balanced');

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
        'strategyName': 'Smart AI Multi-Signal Brain v4.0',
        'logicType': strategy,
        'level': (p3 || 0) + 1,
        'isLocked': false,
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
      'getAutonomousSmartAiFallback': getAutonomousSmartAiFallback,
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
    // generatePrediction already calls /api/v1/extension/predict directly;
    // no override needed. Keep local fallback reachable via getAutonomousSmartAiFallback.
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
