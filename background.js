import './engine.js';
const Engine = self.WingoEngine,
  DURATIONS = {
    '30s':
    {
      'id': 30,
      'gameName': 'WinGo_30S',
      'label': 'WinGo 30s',
      'cycleSeconds': 30
    },
    '1m':
    {
      'id': 1,
      'gameName': 'WinGo_1M',
      'label': 'WinGo 1M',
      'cycleSeconds': 60
    },
    '3m':
    {
      'id': 2,
      'gameName': 'WinGo_3M',
      'label': 'WinGo 3M',
      'cycleSeconds': 180
    },
    '5m':
    {
      'id': 3,
      'gameName': 'WinGo_5M',
      'label': 'WinGo 5M',
      'cycleSeconds': 300
    }
  },
  DURATION_CODES = {
    '30s': '10005',
    '1m': '10001',
    '3m': '10002',
    '5m': '10003'
  };
let state = {
  'activeDuration': '1m',
  'activeStrategy': 'SMART_AI',
  'histories':
  {
    '30s': [],
    '1m': [],
    '3m': [],
    '5m': []
  },
  'latestPeriods':
  {},
  'currentPrediction': null,
  'lossStreaks':
  {
    '30s': 0,
    '1m': 0,
    '3m': 0,
    '5m': 0
  },
  'evaluationLog': [],
  // ── Paper-First Pipeline ───────────────────────────────────────────────────
  // paperJournal: each settled round logs a paper "trade" with outcomes.
  // paperAccuracy: rolling accuracy windows (5 / 10 / 20 rounds).
  // liveGate: { unlocked, level, reason } — nothing shown as LIVE until ≥65%.
  // serverHealth: { ok, latencyMs, checkedAt } — base-URL reachability state.
  'paperJournal': [],       // last 50 paper entries
  'paperAccuracy': { 'w5': 0, 'w10': 0, 'w20': 0, 'sample': 0 },
  'liveGate': { 'unlocked': false, 'level': 'PAPER', 'reason': 'Calibrating…' },
  'serverHealth': { 'ok': false, 'latencyMs': null, 'checkedAt': null },
  'stats':
  {
    'totalRounds': 0,
    'wins': 0,
    'losses': 0,
    'winRate': 0,
    'currentStreak': 0,
    'maxWinStreak': 0,
    'virtualBalance': 1000,
    'initialBalance': 1000,
    'baseStake': 10,
    'netProfit': 0,
    'martingaleMultiplier': 2
  },
  'floatingHudVisible': true,
  'lastPolledTime': null,
  'isPolling': false
};
function generateDeviceId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = 'wingo-';
  for (let i = 0; i < 24; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}
// Pre-establish server session at startup so first predict call is instant.
async function initServerSession() {
  try {
    const cfg = await chrome.storage.local.get(['wingoPredApiKey', 'wingoPredDeviceId']);
    let deviceId = cfg.wingoPredDeviceId;
    if (!deviceId) {
      deviceId = generateDeviceId();
      await chrome.storage.local.set({ wingoPredDeviceId: deviceId });
    }
    if (!cfg.wingoPredApiKey) {
      const token = await bootstrapServerSession(deviceId);
      if (token) console.log('[WinGo] ✅ Server auto-connected');
      else await chrome.storage.local.set({ wingoPredApiKey: 'ext-' + deviceId.slice(6, 22) });
    }
  } catch(e) {}
}

// ── Module-scope server auth helpers ──────────────────────────────────────
// Duplicated from API_PREDICT handler so the prediction pipeline can call
// them directly without going through the message router.
async function _signCall(deviceId, ts) {
  try {
    const enc = new TextEncoder();
    const keyData = enc.encode(deviceId.split('').reverse().join('') + ':wingo-vip-ext');
    const msgData = enc.encode(deviceId + ':' + ts + ':wingo');
    const ck = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const buf = await crypto.subtle.sign('HMAC', ck, msgData);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch(_) {
    let h = 0;
    for (let i = 0; i < deviceId.length; i++) h = Math.imul(31, h) + deviceId.charCodeAt(i) | 0;
    return Math.abs(h).toString(16).padStart(8, '0') + deviceId.slice(-8);
  }
}

async function _bootstrapKey(deviceId) {
  try {
    const ts = Math.floor(Date.now() / 60000);
    const sig = await _signCall(deviceId, ts);
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch('https://server.wingoaibot.com/api/v1/extension/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Client': 'wingo-extension', 'X-Client-Version': '1.1', 'X-Device-Signature': sig },
      signal: ctrl.signal,
      body: JSON.stringify({ deviceId, platform: 'chrome-extension', version: '1.1', timestamp: ts })
    });
    clearTimeout(tid);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.success && (data.apiKey || data.sessionToken || data.token)) {
      const token = data.apiKey || data.sessionToken || data.token;
      await chrome.storage.local.set({ wingoPredApiKey: token, wingoPredServerTier: data.tier || 'registered' });
      return token;
    }
  } catch(_) {}
  return null;
}

// Fuse a server prediction into state.currentPrediction then rebroadcast.
// Called async after every local prediction so both popup and HUD receive
// the same server-enhanced result.
async function _mergeServerPrediction(period, history, duration) {
  try {
    const cfg = await chrome.storage.local.get(['wingoPredApiKey', 'wingoPredDeviceId']);
    let devId = cfg.wingoPredDeviceId;
    if (!devId) { devId = generateDeviceId(); await chrome.storage.local.set({ wingoPredDeviceId: devId }); }
    let key = cfg.wingoPredApiKey;
    if (!key) {
      key = await _bootstrapKey(devId);
      if (!key) key = 'ext-' + devId.slice(6, 22);
      await chrome.storage.local.set({ wingoPredApiKey: key });
    }
    const doFetch = async (k) => {
      const ts = Math.floor(Date.now() / 60000);
      const sig = await _signCall(devId, ts);
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch('https://server.wingoaibot.com/api/v1/extension/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Client': 'wingo-extension', 'X-Client-Version': '1.1', 'X-Device-Signature': sig, 'Authorization': 'Bearer ' + k },
        signal: ctrl.signal,
        body: JSON.stringify({ apiKey: k, deviceId: devId, gameType: 'wingo', period: duration || '30s', targetId: period, timestamp: ts, signature: sig, history: history.slice(0, 100) })
      });
      clearTimeout(tid);
      return res;
    };
    let res = await doFetch(key);
    if (res.status === 401) {
      await chrome.storage.local.remove(['wingoPredApiKey']);
      const nk = await _bootstrapKey(devId);
      key = nk || ('ext-' + devId.slice(6, 22));
      await chrome.storage.local.set({ wingoPredApiKey: key });
      res = await doFetch(key);
    }
    const data = await res.json().catch(() => ({}));
    const pred = data.prediction || data.data || (data.size ? data : null);
    if (!pred || (pred.size !== 'BIG' && pred.size !== 'SMALL')) return;
    if (data.tier) chrome.storage.local.set({ wingoPredServerTier: data.tier });

    // Guard: only merge if still for the same period
    if (!state.currentPrediction || state.currentPrediction.period !== period) return;

    const srvSize = pred.size;
    const srvConf = (pred.confidence >= 50 && pred.confidence <= 99) ? pred.confidence : 85;
    const localConf = state.currentPrediction.confidence || 65;
    const fusedConf = (srvSize === state.currentPrediction.size)
      ? Math.min(97, Math.round(localConf * 0.35 + srvConf * 0.65 + 5))
      : srvConf;

    // Merge top-3 numbers from server candidates (validate size range)
    let top3 = state.currentPrediction.top3Numbers || [];
    if (Array.isArray(pred.candidates) && pred.candidates.length >= 2) {
      const rMin = srvSize === 'BIG' ? 5 : 0, rMax = srvSize === 'BIG' ? 9 : 4;
      const v = pred.candidates
        .map(c => Number(c.number !== undefined ? c.number : c.num))
        .filter(n => !isNaN(n) && n >= rMin && n <= rMax)
        .slice(0, 3);
      if (v.length >= 2) top3 = v;
    }

    state.currentPrediction = {
      ...state.currentPrediction,
      size: srvSize,
      confidence: fusedConf,
      top3Numbers: top3.length >= 2 ? top3 : (state.currentPrediction.top3Numbers || top3),
      fromServer: true,
      serverFused: (srvSize === state.currentPrediction.size),
      serverConf: srvConf
    };
    console.log('[WinGo Background] 🔀 Server-Local Fusion: ' + srvSize + ' @ ' + fusedConf + '% (srv:' + srvConf + '% local:' + localConf + '% ' + (state.currentPrediction.serverFused ? 'AGREE' : 'OVERRIDE') + ')');
    await syncStateToStorage();
    broadcastUpdate('NEW_PREDICTION', { duration: state.activeDuration, prediction: state.currentPrediction, lossStreak: state.lossStreaks[state.activeDuration] || 0, stats: state.stats });
  } catch(_) {
    // Silent — local prediction stays active
  }
}

async function init()
{
  console.log(
    '[WinGo Background] 🚀 Service Worker Initializing...'
    );
  try
  {
    const savedData = await chrome.storage.local.get(['activeDuration', 'activeStrategy', 'histories', 'stats',
      'floatingHudVisible', 'evaluationLog', 'paperJournal', 'paperAccuracy', 'liveGate'
    ]);
    savedData.activeDuration && DURATIONS[savedData.activeDuration] && (state.activeDuration = savedData
        .activeDuration), savedData.activeStrategy && (state.activeStrategy = savedData.activeStrategy), savedData
      .histories && (state.histories = {
        ...state.histories,
        ...savedData.histories
      }), savedData.stats && (state.stats = {
        ...state.stats,
        ...savedData.stats
      }), savedData.floatingHudVisible !== undefined && (state.floatingHudVisible = savedData.floatingHudVisible),
      savedData.evaluationLog && Array.isArray(savedData.evaluationLog) && (state.evaluationLog = savedData.evaluationLog),
      savedData.paperJournal && Array.isArray(savedData.paperJournal) && (state.paperJournal = savedData.paperJournal),
      savedData.paperAccuracy && (state.paperAccuracy = savedData.paperAccuracy),
      savedData.liveGate && (state.liveGate = savedData.liveGate),
      state.paperJournal.length > 0 && _recomputePaperGate(),
      console.log('[WinGo Background] Pure Screen-Only Config loaded: Duration='.concat(state.activeDuration,
          ', Strategy=')
        .concat(state.activeStrategy)), initServerSession(), checkServerHealth(), ensureLiveRoundSync(), chrome.alarms.create('wingo_poll_alarm',
      {
        'periodInMinutes': 0.1
      });
  }
  catch (err)
  {
    console.error('[WinGo Background] Init error:', err);
  }
}
chrome.runtime.onInstalled.addListener(() =>
{
  try
  {
    chrome.tabs && chrome.tabs.query && chrome.tabs.query(
    {
      'url': ['*://*.maanwin1.com/*', '*://*.veer.game/*']
    }, arr =>
    {
      arr && arr.length > 0 && arr.forEach(tab =>
      {
        try
        {
          chrome.tabs.reload(tab.id);
        }
        catch (err2)
        {}
      });
    });
  }
  catch (err3)
  {}
});
async function ensureLiveRoundSync()
{
  const activeDuration = state.activeDuration,
    durationCode = DURATION_CODES[activeDuration] || '10001';
  state.currentPrediction && !String(state.currentPrediction.period)
    .includes(durationCode) && (state.currentPrediction = null);
  const latestPeriods = state.latestPeriods[activeDuration],
    targetPeriod2 = Engine.getLiveTargetPeriod(activeDuration, latestPeriods),
    histories3 = state.histories[activeDuration] || [];
  if (targetPeriod2 && (!state.currentPrediction || state.currentPrediction.period !== targetPeriod2))
  {
    const lossStreaks = state.lossStreaks[activeDuration] || 0;
    state.currentPrediction = await Engine.generatePrediction(targetPeriod2, histories3, state.activeStrategy,
      lossStreaks,
      {
        'duration': activeDuration
      }), console.log('[WinGo Background] ⚡ Screen Live Auto-Advance: Now on Period '.concat(targetPeriod2,
        ' (Settled: ')
      .concat(latestPeriods, ')')), syncStateToStorage(), broadcastUpdate('NEW_PREDICTION',
    {
      'duration': activeDuration,
      'prediction': state.currentPrediction,
      'lossStreak': lossStreaks,
      'stats': state.stats
    });
  }
}
async function processNewHistory(duration2, rawArr, forceSync = false)
{
  if (!Array.isArray(rawArr) || rawArr.length === 0) return;
  const filtered = rawArr.map(rawRecord => Engine.normalizeRecord(rawRecord))
    .filter(Boolean);
  if (filtered.length === 0) return;
  const first = filtered[0],
    latestPeriods2 = state.latestPeriods[duration2],
    merged = [...filtered, ...state.histories[duration2] || []],
    deduped = [],
    seen = new Set();
  for (const item of merged)
  {
    !seen.has(item.period) && (seen.add(item.period), deduped.push(item));
  }
  deduped.sort((a, record2) => record2.period.localeCompare(a.period));
  const recent = deduped.slice(0, 50);
  state.histories[duration2] = recent;
  const targetPeriod = Engine.getLiveTargetPeriod(duration2, first.period);
  if (!latestPeriods2 || first.period > latestPeriods2)
  {
    state.latestPeriods[duration2] = first.period, console.log('[WinGo Background] 🎯 Settled Round Confirmed: '
      .concat(first.period, ' -> Num: ')
      .concat(first.number, ' (')
      .concat(first.size, ', ')
      .concat(first.color, ')'));
    state.currentPrediction && state.currentPrediction.period === first.period && evaluateSettledPrediction(first,
      duration2);
    typeof Engine.learnSettledRound === 'function' && Engine.learnSettledRound(duration2, first, recent);
    const lossStreaks2 = state.lossStreaks[duration2] || 0,
      prediction = await Engine.generatePrediction(targetPeriod, recent, state.activeStrategy, lossStreaks2,
      {
        'duration': duration2
      });
    state.currentPrediction = prediction, console.log('[WinGo Background] 🔮 Smart AI Active for Target '.concat(
        targetPeriod, ':'), prediction.size, '(#'.concat(prediction.number, ')')), await syncStateToStorage(),
      broadcastUpdate('NEW_PREDICTION',
      {
        'duration': duration2,
        'settled': first,
        'prediction': prediction,
        'lossStreak': lossStreaks2,
        'stats': state.stats
      });
    _mergeServerPrediction(targetPeriod, recent, duration2).catch(() => {});
  }
  else
  {
    if (!state.currentPrediction || state.currentPrediction.period !== targetPeriod)
    {
      const lossStreaks3 = state.lossStreaks[duration2] || 0;
      state.currentPrediction = await Engine.generatePrediction(targetPeriod, recent, state.activeStrategy,
        lossStreaks3,
        {
          'duration': duration2
        }), syncStateToStorage(), broadcastUpdate('NEW_PREDICTION',
      {
        'duration': duration2,
        'settled': first,
        'prediction': state.currentPrediction,
        'lossStreak': lossStreaks3,
        'stats': state.stats
      });
      _mergeServerPrediction(targetPeriod, recent, duration2).catch(() => {});
    }
  }
}

function evaluateSettledPrediction(record, duration3)
{
  const outcome = Engine.evaluateOutcome(state.currentPrediction, record),
    isWin = outcome.isWin;
  if (isWin)
  {
    state.lossStreaks[duration3] = 0, state.stats.wins++;
    if (state.stats.currentStreak >= 0) state.stats.currentStreak++;
    else state.stats.currentStreak = 1;
    state.stats.maxWinStreak = Math.max(state.stats.maxWinStreak, state.stats.currentStreak);
    const baseStakeAmt = state.stats.baseStake,
      winAmount = baseStakeAmt * 0.96;
    state.stats.virtualBalance += winAmount, state.stats.netProfit += winAmount;
  }
  else
  {
    state.lossStreaks[duration3] = (state.lossStreaks[duration3] || 0) + 1, state.stats.losses++;
    if (state.stats.currentStreak <= 0) state.stats.currentStreak--;
    else state.stats.currentStreak = -1;
    const lossAmt = state.stats.baseStake;
    state.stats.virtualBalance -= lossAmt, state.stats.netProfit -= lossAmt;
  }
  state.stats.totalRounds++, state.stats.winRate = state.stats.totalRounds > 0 ? parseFloat((state.stats.wins / state
      .stats.totalRounds * 100)
    .toFixed(1)) : 0;
  const obj = {
    'period': record.period,
    'duration': duration3,
    'predictedSize': state.currentPrediction.size,
    'actualSize': record.size,
    'predictedNumber': state.currentPrediction.number,
    'actualNumber': record.number,
    'actualColor': record.color,
    'isWin': isWin,
    'hitNumber': outcome.hitNumber,
    'strategyName': state.currentPrediction.strategyName,
    'timestamp': new Date()
      .toLocaleTimeString()
  };
  state.evaluationLog.unshift(obj);
  if (state.evaluationLog.length > 100) state.evaluationLog.pop();

  // ── Paper-First: journal this settled round and recompute accuracy gate ──
  // sizeWin = primary accuracy metric (BIG/SMALL correct) — drives the gate.
  // numberWin = bonus metric (exact digit hit).
  const sizeWin = (state.currentPrediction.size === record.size);
  const colorWin = state.currentPrediction.color
    ? (record.color || '').toLowerCase().includes((state.currentPrediction.color || '').toLowerCase())
    : false;
  const paperEntry = {
    period: record.period, duration: duration3,
    paperSize: state.currentPrediction.size, actualSize: record.size,
    paperNum: state.currentPrediction.number, actualNum: record.number,
    paperColor: state.currentPrediction.color, actualColor: record.color,
    sizeWin: sizeWin, colorWin: colorWin, win: isWin, ts: Date.now()
  };
  state.paperJournal.unshift(paperEntry);
  if (state.paperJournal.length > 50) state.paperJournal.pop();
  _recomputePaperGate();

  console.log('[WinGo Background] 📊 Period '.concat(record.period, ' Evaluated: ')
    .concat(isWin ? '✅ WIN' : '❌ LOSE', ' | PaperGate: ')
    .concat(state.liveGate.level, ' | Streak: ')
    .concat(state.stats.currentStreak));
}

function _recomputePaperGate() {
  const j = state.paperJournal;
  // Migrate old entries that only have win but not sizeWin (backfill from size fields)
  for (const e of j) {
    if (e.sizeWin === undefined && e.paperSize !== undefined && e.actualSize !== undefined) {
      e.sizeWin = (e.paperSize === e.actualSize);
    }
  }
  // Use SIZE accuracy (BIG/SMALL correct) as the primary gate metric.
  // Number accuracy is logged but does not gate the prediction display.
  const szW = (arr) => arr.filter(e => e.sizeWin === true).length;
  const numW = (arr) => arr.filter(e => e.win === true).length;

  const slice5  = j.slice(0, 5);
  const slice10 = j.slice(0, 10);
  const slice20 = j.slice(0, 20);

  const sw5  = j.length >= 5  ? szW(slice5)  : null;
  const sw10 = j.length >= 10 ? szW(slice10) : null;
  const sw20 = j.length >= 20 ? szW(slice20) : null;
  const nw5  = j.length >= 5  ? numW(slice5)  : null;
  const nw10 = j.length >= 10 ? numW(slice10) : null;
  const nw20 = j.length >= 20 ? numW(slice20) : null;

  // Accuracy as percentage (size wins)
  const p = (n, d) => d > 0 ? Math.round(n / d * 100) : null;

  state.paperAccuracy = {
    w5:  j.length >= 5  ? p(sw5, 5)   : null,
    w10: j.length >= 10 ? p(sw10, 10) : null,
    w20: j.length >= 20 ? p(sw20, 20) : null,
    nw5:  j.length >= 5  ? p(nw5, 5)   : null,
    nw10: j.length >= 10 ? p(nw10, 10) : null,
    nw20: j.length >= 20 ? p(nw20, 20) : null,
    sample: j.length,
    // Running totals for running accuracy display
    totalSizeWins: szW(j), totalWins: numW(j)
  };

  // Gate on best available size-accuracy window (longest first = most stable)
  const best = sw20 !== null ? sw20 / 20
             : sw10 !== null ? sw10 / 10
             : sw5  !== null ? sw5  / 5
             : null;
  const pct = best !== null ? Math.round(best * 100) : null;

  if (best === null) {
    state.liveGate = { unlocked: false, level: 'PAPER',   reason: 'Calibrating — need 5 rounds', pct: null };
  } else if (best < 0.40) {
    state.liveGate = { unlocked: false, level: 'PAPER',   reason: pct + '% size acc — below threshold (need 40%)', pct };
  } else if (best < 0.50) {
    state.liveGate = { unlocked: false, level: 'TESTING', reason: pct + '% size acc — building confidence', pct };
  } else if (best < 0.62) {
    state.liveGate = { unlocked: true,  level: 'LIVE',    reason: pct + '% size acc — gate unlocked ✅', pct };
  } else if (best < 0.75) {
    state.liveGate = { unlocked: true,  level: 'SURE',    reason: pct + '% size acc — high confidence', pct };
  } else {
    state.liveGate = { unlocked: true,  level: 'LOCKED',  reason: pct + '% size acc — SURE SHOT 🔒', pct };
  }
}

// Server base-URL health check (runs once at init and every 5 min)
async function checkServerHealth() {
  const BASE = 'https://server.wingoaibot.com';
  const t0 = Date.now();
  try {
    const res = await fetch(BASE + '/api/v1/health', { method: 'GET', signal: AbortSignal.timeout(4000) });
    state.serverHealth = { ok: res.ok || res.status < 500, latencyMs: Date.now()-t0, checkedAt: Date.now() };
  } catch(_) {
    // fallback: ping root
    try {
      await fetch(BASE, { method: 'HEAD', signal: AbortSignal.timeout(3000) });
      state.serverHealth = { ok: true, latencyMs: Date.now()-t0, checkedAt: Date.now() };
    } catch(__) {
      state.serverHealth = { ok: false, latencyMs: null, checkedAt: Date.now() };
    }
  }
  console.log('[WinGo Background] 🌐 Server health:', state.serverHealth.ok ? '✅ reachable' : '❌ unreachable',
    state.serverHealth.latencyMs ? state.serverHealth.latencyMs+'ms' : '');
}
async function syncStateToStorage()
{
  try
  {
    await chrome.storage.local.set(
    {
      'activeDuration': state.activeDuration,
      'activeStrategy': state.activeStrategy,
      'currentPrediction': state.currentPrediction,
      'latestSettledPeriod': state.latestPeriods[state.activeDuration],
      'lossStreak': state.lossStreaks[state.activeDuration] || 0,
      'histories': state.histories,
      'stats': state.stats,
      'evaluationLog': state.evaluationLog,
      'paperJournal': state.paperJournal,
      'paperAccuracy': state.paperAccuracy,
      'liveGate': state.liveGate,
      'serverHealth': state.serverHealth,
      'floatingHudVisible': state.floatingHudVisible
    });
  }
  catch (err4)
  {
    console.warn('[WinGo Background] Storage sync error:', err4);
  }
}

function broadcastUpdate(msgType, payload2)
{
  try
  {
    chrome.runtime.sendMessage(
    {
      'type': msgType,
      'payload': payload2
    }, () =>
    {
      if (chrome.runtime.lastError)
      {}
    });
  }
  catch (err5)
  {}
}
const activeClientPorts = new Set();
chrome.runtime.onConnect.addListener(port =>
{
  console.log('[WinGo Background] ⚡ Client port connected: '.concat(port.name)), activeClientPorts.add(port),
    ensureLiveRoundSync()
    .then(() =>
    {
      try
      {
        port.postMessage(
        {
          'action': 'PULSE_TICK',
          'targetPeriod': state.currentPrediction?.period || null,
          'prediction': state.currentPrediction || null,
          'duration': state.activeDuration
        });
      }
      catch (err6)
      {}
    }), port.onDisconnect.addListener(() =>
    {
      activeClientPorts['delete'](port), console.log('[WinGo Background] Client port disconnected: '.concat(port
          .name, ' (remaining: ')
        .concat(activeClientPorts.size, ')'));
    });
}), chrome.runtime.onMessage.addListener((msg, sender, sendFn) =>
{
  const
  {
    action: msgAction,
    payload
  } = msg ||
  {};
  if (msgAction === 'GET_STATE') return ensureLiveRoundSync(), sendFn(
  {
    'success': true,
    'state':
    {
      ...state,
      'activeHistory': (state.histories[state.activeDuration] || []).slice(0, 100),
      'durations': DURATIONS
    }
  }), true;
  if (msgAction === 'DOM_PERIOD_SYNC')
  {
    const pagePeriod = payload?.pagePeriod,
      history = payload?.history,
      activeDuration2 = state.activeDuration,
      durationCode = DURATION_CODES[activeDuration2] || '10001';
    if (pagePeriod && !String(pagePeriod)
      .includes(durationCode)) return sendFn(
    {
      'success': false,
      'error': 'Period mismatch with active duration'
    }), true;
    let hasNewData = false;
    if (Array.isArray(history) && history.length > 0)
    {
      const filtered2 = history.filter(record4 => record4 && record4.period && String(record4.period)
          .includes(durationCode)),
        filtered3 = (state.histories[activeDuration2] || [])
        .filter(record5 => record5 && record5.period && String(record5.period)
          .includes(durationCode)),
        merged2 = [...filtered2, ...filtered3],
        deduped2 = [],
        seen2 = new Set();
      for (const item2 of merged2)
      {
        item2 && item2.period && !seen2.has(item2.period) && (seen2.add(item2.period), deduped2.push(item2));
      }
      deduped2.sort((a2, record3) => record3.period.localeCompare(a2.period)), state.histories[activeDuration2] =
        deduped2.slice(0, 100), state.histories[activeDuration2][0] && (state.latestPeriods[activeDuration2] = state
          .histories[activeDuration2][0].period), hasNewData = true;
    }
    if (pagePeriod && (!state.currentPrediction || state.currentPrediction.period !== pagePeriod || hasNewData))
      return console.log('[WinGo Background] 🎯 Autonomous DOM Sync: Target Period '.concat(pagePeriod,
          ', Settled History: ')
        .concat(state.histories[activeDuration2].length, ' items')), ((async () =>
      {
        const histories = state.histories[activeDuration2] || [],
          lossStreak = state.lossStreaks[activeDuration2] || 0;
        state.currentPrediction = await Engine.generatePrediction(pagePeriod, histories, state
          .activeStrategy, lossStreak,
          {
            'duration': activeDuration2
          }), syncStateToStorage(), broadcastUpdate('NEW_PREDICTION',
        {
          'duration': activeDuration2,
          'prediction': state.currentPrediction,
          'lossStreak': lossStreak,
          'stats': state.stats
        }), _mergeServerPrediction(pagePeriod, histories, activeDuration2).catch(() => {}), sendFn(
        {
          'success': true,
          'targetPeriod': pagePeriod
        });
      })()), true;
    return sendFn(
    {
      'success': true
    }), true;
  }
  if (msgAction === 'SET_DURATION')
  {
    const duration = payload?.duration;
    if (DURATIONS[duration]) return state.activeDuration = duration, state.currentPrediction = null,
      ensureLiveRoundSync(), syncStateToStorage(), sendFn(
      {
        'success': true,
        'activeDuration': state.activeDuration,
        'prediction': state.currentPrediction
      }), true;
    return sendFn(
    {
      'success': false,
      'error': 'Invalid duration'
    }), true;
  }
  if (msgAction === 'SET_STRATEGY')
  {
    const strategy = payload?.strategy;
    if (strategy) return state.activeStrategy = strategy, ((async () =>
    {
      const targetPeriod = Engine.getLiveTargetPeriod(state.activeDuration, state.latestPeriods[state.activeDuration]),
        histories2 = state.histories[state.activeDuration] || [];
      if (targetPeriod && histories2.length > 0)
      {
        const lossStreaks4 = state.lossStreaks[state.activeDuration] || 0;
        state.currentPrediction = await Engine.generatePrediction(targetPeriod, histories2, state
          .activeStrategy, lossStreaks4,
          {
            'duration': state.activeDuration
          });
      }
      syncStateToStorage(), sendFn(
      {
        'success': true,
        'activeStrategy': state.activeStrategy,
        'prediction': state.currentPrediction
      });
    })()), true;
    return sendFn(
    {
      'success': false,
      'error': 'Invalid strategy'
    }), true;
  }
  if (msgAction === 'TOGGLE_FLOATING_HUD') return state.floatingHudVisible = payload?.visible !== undefined ?
    payload.visible : !state.floatingHudVisible, syncStateToStorage(), broadcastUpdate('HUD_VISIBILITY_CHANGED',
    {
      'visible': state.floatingHudVisible
    }), sendFn(
    {
      'success': true,
      'visible': state.floatingHudVisible
    }), true;
  if (msgAction === 'RESET_STATS') return state.stats = {
    'totalRounds': 0,
    'wins': 0,
    'losses': 0,
    'winRate': 0,
    'currentStreak': 0,
    'maxWinStreak': 0,
    'virtualBalance': 1000,
    'initialBalance': 1000,
    'baseStake': 10,
    'netProfit': 0,
    'martingaleMultiplier': 2
  }, state.evaluationLog = [], state.lossStreaks[state.activeDuration] = 0, syncStateToStorage(), sendFn(
  {
    'success': true,
    'stats': state.stats
  }), true;
  if (msgAction === 'MANUAL_POLL') return ensureLiveRoundSync(), sendFn(
  {
    'success': true,
    'prediction': state.currentPrediction,
    'history': (state.histories[state.activeDuration] || [])
      .slice(0, 10)
  }), true;

  // ── SERVER API ─────────────────────────────────────────────────────────
  // Compute a deterministic HMAC-style device signature via SubtleCrypto.
  async function computeDeviceSignature(deviceId, timestamp) {
    try {
      const enc = new TextEncoder();
      const keyData = enc.encode(deviceId.split('').reverse().join('') + ':wingo-vip-ext');
      const msgData = enc.encode(deviceId + ':' + timestamp + ':wingo');
      const cryptoKey = await crypto.subtle.importKey(
        'raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
      );
      const sigBuf = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
      return Array.from(new Uint8Array(sigBuf)).map(b => b.toString(16).padStart(2,'0')).join('');
    } catch(e) {
      let h = 0;
      for (let i = 0; i < deviceId.length; i++) h = Math.imul(31, h) + deviceId.charCodeAt(i) | 0;
      return Math.abs(h).toString(16).padStart(8,'0') + deviceId.slice(-8);
    }
  }

  // Try to auto-register device with server and get a valid session token.
  async function bootstrapServerSession(deviceId) {
    try {
      const ts = Math.floor(Date.now() / 60000);
      const sig = await computeDeviceSignature(deviceId, ts);
      const ctrl = new AbortController();
      const tid2 = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch('https://server.wingoaibot.com/api/v1/extension/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Client': 'wingo-extension',
          'X-Client-Version': '1.1',
          'X-Device-Signature': sig
        },
        signal: ctrl.signal,
        body: JSON.stringify({ deviceId, platform: 'chrome-extension', version: '1.1', timestamp: ts })
      });
      clearTimeout(tid2);
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.success && (data.apiKey || data.sessionToken || data.token)) {
        const token = data.apiKey || data.sessionToken || data.token;
        await chrome.storage.local.set({ wingoPredApiKey: token, wingoPredServerTier: data.tier || 'registered' });
        console.log('[WinGo] Server session registered — tier:', data.tier || 'registered');
        return token;
      }
    } catch(e) {}
    return null;
  }

  // ── SERVER API PREDICT (auto-session: device register → signed request) ──
  if (msgAction === 'API_PREDICT') {
    (async () => {
      try {
        const history  = (payload && payload.history)  || [];
        const gameType = (payload && payload.gameType) || 'wingo';
        const period   = (payload && payload.period)   || '30s';
        const targetId = (payload && payload.targetId) || '';

        // ── Step 1: ensure device ID ──────────────────────────────────────
        const cfg = await chrome.storage.local.get(['wingoPredApiKey', 'wingoPredDeviceId']);
        let deviceId = cfg.wingoPredDeviceId;
        if (!deviceId) {
          deviceId = generateDeviceId();
          await chrome.storage.local.set({ wingoPredDeviceId: deviceId });
        }

        // ── Step 2: ensure API key (auto-bootstrap if missing) ────────────
        let apiKey = cfg.wingoPredApiKey;
        if (!apiKey) {
          apiKey = await bootstrapServerSession(deviceId);
          if (!apiKey) apiKey = 'ext-' + deviceId.slice(6, 22);
          await chrome.storage.local.set({ wingoPredApiKey: apiKey });
        }

        // ── Step 3: build signed request ──────────────────────────────────
        const doPredict = async (key) => {
          const ts  = Math.floor(Date.now() / 60000);
          const sig = await computeDeviceSignature(deviceId, ts);
          const ctrl = new AbortController();
          const tid  = setTimeout(() => ctrl.abort(), 8000);
          const res  = await fetch('https://server.wingoaibot.com/api/v1/extension/predict', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-Client': 'wingo-extension',
              'X-Client-Version': '1.1',
              'X-Device-Signature': sig,
              'Authorization': 'Bearer ' + key
            },
            signal: ctrl.signal,
            body: JSON.stringify({ apiKey: key, deviceId, gameType, period, targetId,
                                   timestamp: ts, signature: sig,
                                   history: history.slice(0, 100) })
          });
          clearTimeout(tid);
          return res;
        };

        let res = await doPredict(apiKey);

        // ── Step 4: 401 → wipe key, re-bootstrap, retry once ─────────────
        if (res.status === 401) {
          await chrome.storage.local.remove(['wingoPredApiKey']);
          const newKey = await bootstrapServerSession(deviceId);
          apiKey = newKey || ('ext-' + deviceId.slice(6, 22));
          await chrome.storage.local.set({ wingoPredApiKey: apiKey });
          res = await doPredict(apiKey);
        }

        const data = await res.json().catch(() => ({}));
        const pred = data.prediction || data.data || (data.size ? data : null);
        if (pred && (pred.size === 'BIG' || pred.size === 'SMALL')) {
          pred.fromServer = true;
          if (data.tier) chrome.storage.local.set({ wingoPredServerTier: data.tier });
          return sendFn({ success: true, prediction: pred, tier: data.tier || 'registered' });
        }
        sendFn({ success: false, reason: data.reason || 'NO_PREDICTION',
                 message: data.message || 'Server returned no prediction' });
      } catch (err) {
        sendFn({ success: false, reason: 'FETCH_ERROR', message: err.message || 'Network error' });
      }
    })();
    return true;
  }

  return false;
}), chrome.alarms.onAlarm.addListener(port2 =>
{
  if (port2.name === 'wingo_poll_alarm') {
    ensureLiveRoundSync();
    // Re-check server health every ~5 min (alarm fires every 6s × 50 ≈ 5 min)
    if (!state.serverHealth.checkedAt || Date.now() - state.serverHealth.checkedAt > 300000) checkServerHealth();
  }
}), setInterval(() =>
{
  if (activeClientPorts.size === 0) return;
  ensureLiveRoundSync();
  const obj2 = {
    'action': 'PULSE_TICK',
    'targetPeriod': state.currentPrediction?.period || null,
    'prediction': state.currentPrediction || null,
    'duration': state.activeDuration
  };
  for (const item3 of activeClientPorts)
  {
    try
    {
      item3.postMessage(obj2);
    }
    catch (err7)
    {
      activeClientPorts['delete'](item3);
    }
  }
}, 1000), init();
