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

// ── Server prediction source ──────────────────────────────────────────────
// One request per duration + target period + latest settled round, shared by
// every caller. Failures are remembered briefly so the 1s ticks don't hammer
// the server, then retried.
const SERVER_RETRY_MS = 5000;
const _serverCache = new Map();

async function _requestServerPrediction(period, history, duration) {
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
    try {
      return await fetch('https://server.wingoaibot.com/api/v1/extension/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Client': 'wingo-extension', 'X-Client-Version': '1.1', 'X-Device-Signature': sig, 'Authorization': 'Bearer ' + k },
        signal: ctrl.signal,
        body: JSON.stringify({ apiKey: k, deviceId: devId, gameType: 'wingo', period: duration || '30s', targetId: period, timestamp: ts, signature: sig, history: history.slice(0, 100) })
      });
    } finally {
      clearTimeout(tid);
    }
  };
  let res = await doFetch(key);
  if (res.status === 401) {
    await chrome.storage.local.remove(['wingoPredApiKey']);
    const nk = await _bootstrapKey(devId);
    key = nk || ('ext-' + devId.slice(6, 22));
    await chrome.storage.local.set({ wingoPredApiKey: key });
    res = await doFetch(key);
  }
  if (!res.ok) return null;
  const data = await res.json();
  const pred = data.prediction || data.data || (data.size ? data : null);
  if (!pred || (pred.size !== 'BIG' && pred.size !== 'SMALL')) return null;
  if (data.tier) chrome.storage.local.set({ wingoPredServerTier: data.tier });
  return pred;
}

function fetchServerPrediction(period, history, duration) {
  const valid = Engine.getValidHistory(history);
  const cacheKey = [duration, period, valid.length ? valid[0].period : ''].join('|');
  const hit = _serverCache.get(cacheKey);
  if (hit && !(hit.failedAt && Date.now() - hit.failedAt > SERVER_RETRY_MS)) return hit.promise;
  const entry = { failedAt: 0, promise: null };
  entry.promise = _requestServerPrediction(period, valid, duration)
    .catch((err) => { console.warn('[WinGo Background] Server prediction failed:', err && err.message); return null; })
    .then((pred) => { if (!pred) entry.failedAt = Date.now(); return pred; });
  _serverCache.set(cacheKey, entry);
  if (_serverCache.size > 40) _serverCache.delete(_serverCache.keys().next().value);
  return entry.promise;
}
Engine.setServerTransport(fetchServerPrediction);

// ── Win/loss tracking ─────────────────────────────────────────────────────
// pending: the latest prediction for each round that hasn't been scored yet.
// settled: newest verified round per duration; nothing at or before it can be
// (re)predicted for scoring. Both are persisted, the service worker can be killed.
let _tracking = { pending: {}, settled: {} };
let _markStateReady;
const _stateReady = new Promise((resolve) => { _markStateReady = resolve; });

function _durationOfPeriod(period) {
  if (!/^\d{14,24}$/.test(period)) return null;
  const code = period.slice(8, 13);
  return Object.keys(DURATION_CODES).find((d) => DURATION_CODES[d] === code) || null;
}

function _rememberPrediction(pred) {
  if (!pred || (pred.size !== 'BIG' && pred.size !== 'SMALL')) return;
  const period = String(pred.period);
  const duration = _durationOfPeriod(period);
  if (!duration) return;
  const settled = _tracking.settled[duration];
  if (settled && BigInt(period) <= BigInt(settled)) return;
  _tracking.pending[period] = {
    period, size: pred.size, number: pred.number, color: pred.color,
    strategyName: pred.strategyName, fromServer: !!pred.fromServer
  };
  const keys = Object.keys(_tracking.pending);
  if (keys.length > 300) delete _tracking.pending[keys[0]];
}

// Only for results read from a trustworthy source (the Game History table).
async function scoreSettledResults(results) {
  await _stateReady;
  if (!Array.isArray(results)) return;
  const valid = results
    .filter((r) => r && Number.isInteger(r.number) && r.number >= 0 && r.number <= 9 && _durationOfPeriod(String(r.period)))
    .map((r) => Engine.normalizeRecord({ period: String(r.period), number: r.number }))
    .sort((a, b) => (BigInt(a.period) < BigInt(b.period) ? -1 : 1));
  let changed = false;
  for (const record of valid) {
    const duration = _durationOfPeriod(record.period);
    const prediction = _tracking.pending[record.period];
    if (prediction) {
      delete _tracking.pending[record.period];
      evaluateSettledPrediction(prediction, record, duration);
      changed = true;
    }
    const settled = _tracking.settled[duration];
    if (!settled || BigInt(record.period) > BigInt(settled)) {
      _tracking.settled[duration] = record.period;
      changed = true;
    }
  }
  if (changed) await syncStateToStorage();
}

// The only place that writes a generated prediction into state.
let _latestTarget = null, _lastRefreshAt = 0;
async function refreshPrediction(target, history, duration, extra = {}) {
  _latestTarget = target;
  _lastRefreshAt = Date.now();
  await _stateReady;
  const lossStreak = state.lossStreaks[duration] || 0;
  // The tracked loss streak is for display; it is deliberately not a prediction input.
  const pred = await Engine.generatePrediction(target, history, state.activeStrategy, 0, { duration });
  if (_latestTarget !== target) return state.currentPrediction;
  const cur = state.currentPrediction;
  if (cur && cur.period === pred.period && cur.fromServer && !pred.fromServer) return cur;
  state.currentPrediction = pred;
  _rememberPrediction(pred);
  syncStateToStorage();
  broadcastUpdate('NEW_PREDICTION', { duration, ...extra, prediction: pred, lossStreak, stats: state.stats });
  return pred;
}

async function init()
{
  console.log(
    '[WinGo Background] 🚀 Service Worker Initializing...'
    );
  try
  {
    const savedData = await chrome.storage.local.get(['activeDuration', 'activeStrategy', 'histories', 'stats',
      'floatingHudVisible', 'evaluationLog', 'paperJournal', 'paperAccuracy', 'liveGate', 'predictionTracking'
    ]);
    if (savedData.predictionTracking) _tracking = { pending: {}, settled: {}, ...savedData.predictionTracking };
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
  finally
  {
    _markStateReady();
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
// The round shown on the game page wins over the PC clock, for as long as the page keeps reporting it.
let _pageTarget = null;
function _freshPageTarget(duration) {
  const p = _pageTarget;
  if (!p || p.duration !== duration) return null;
  return Date.now() - p.at < (DURATIONS[duration].cycleSeconds + 15) * 1000 ? p.period : null;
}
async function ensureLiveRoundSync()
{
  const activeDuration = state.activeDuration,
    durationCode = DURATION_CODES[activeDuration] || '10001';
  state.currentPrediction && !String(state.currentPrediction.period)
    .includes(durationCode) && (state.currentPrediction = null);
  const latestPeriods = state.latestPeriods[activeDuration],
    targetPeriod2 = _freshPageTarget(activeDuration) || Engine.getLiveTargetPeriod(activeDuration, latestPeriods),
    histories3 = state.histories[activeDuration] || [];
  const cur = state.currentPrediction;
  const newRound = !cur || cur.period !== targetPeriod2;
  const retryServer = !newRound && !cur.fromServer && Date.now() - _lastRefreshAt > SERVER_RETRY_MS;
  if (targetPeriod2 && (newRound || retryServer))
  {
    await refreshPrediction(targetPeriod2, histories3, activeDuration);
  }
}
function evaluateSettledPrediction(prediction, record, duration3)
{
  const outcome = Engine.evaluateOutcome(prediction, record),
    isWin = outcome.isWin;
  const source = prediction.fromServer ? 'server' : 'local';
  state.stats[source] = state.stats[source] || { wins: 0, losses: 0 };
  state.stats[source][isWin ? 'wins' : 'losses']++;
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
    'fromServer': prediction.fromServer,
    'predictedSize': prediction.size,
    'actualSize': record.size,
    'predictedNumber': prediction.number,
    'actualNumber': record.number,
    'actualColor': record.color,
    'isWin': isWin,
    'hitNumber': outcome.hitNumber,
    'strategyName': prediction.strategyName,
    'timestamp': new Date()
      .toLocaleTimeString()
  };
  state.evaluationLog.unshift(obj);
  if (state.evaluationLog.length > 100) state.evaluationLog.pop();

  // ── Paper-First: journal this settled round and recompute accuracy gate ──
  // sizeWin = primary accuracy metric (BIG/SMALL correct) — drives the gate.
  // numberWin = bonus metric (exact digit hit).
  const sizeWin = (prediction.size === record.size);
  const colorWin = prediction.color
    ? (record.color || '').toLowerCase().includes(prediction.color.toLowerCase())
    : false;
  const paperEntry = {
    period: record.period, duration: duration3,
    paperSize: prediction.size, actualSize: record.size,
    paperNum: prediction.number, actualNum: record.number,
    paperColor: prediction.color, actualColor: record.color,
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
      'predictionTracking': _tracking,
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
    if (pagePeriod && payload.fromPage) _pageTarget = { period: String(pagePeriod), duration: activeDuration2, at: Date.now() };
    const guessedOverPage = !payload?.fromPage && _freshPageTarget(activeDuration2);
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
    if (pagePeriod && !guessedOverPage && (!state.currentPrediction || state.currentPrediction.period !== pagePeriod || hasNewData))
      return console.log('[WinGo Background] 🎯 Autonomous DOM Sync: Target Period '.concat(pagePeriod,
          ', Settled History: ')
        .concat(state.histories[activeDuration2].length, ' items')), ((async () =>
      {
        await refreshPrediction(pagePeriod, state.histories[activeDuration2] || [], activeDuration2);
        sendFn({ 'success': true, 'targetPeriod': pagePeriod });
      })()), true;
    return sendFn(
    {
      'success': true
    }), true;
  }
  if (msgAction === 'SETTLED_RESULTS')
  {
    scoreSettledResults(payload?.results).then(() => sendFn({ 'success': true }));
    return true;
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
      const targetPeriod = _freshPageTarget(state.activeDuration) || Engine.getLiveTargetPeriod(state.activeDuration, state.latestPeriods[state.activeDuration]),
        histories2 = state.histories[state.activeDuration] || [];
      if (targetPeriod && histories2.length > 0)
      {
        await refreshPrediction(targetPeriod, histories2, state.activeDuration);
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
  }, state.evaluationLog = [], state.paperJournal = [], _recomputePaperGate(), state.lossStreaks[state.activeDuration] = 0, syncStateToStorage(), sendFn(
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

  if (msgAction === 'GET_PREDICTION') {
    if (!payload || !payload.period) return sendFn({ success: false }), true;
    fetchServerPrediction(String(payload.period), payload.history || [], payload.duration || state.activeDuration)
      .then((pred) => sendFn({ success: !!pred, prediction: pred }));
    return true;
  }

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
