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
  'stats':
  {
    'totalRounds': 0,
    'wins': 0,
    'losses': 0,
    'winRate': 0,
    'marginOfErrorPct': 0,
    'verdict': '',
    'currentStreak': 0,
    'maxWinStreak': 0,
    'maxLossStreak': 0,
    'bySource': {},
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
async function init()
{
  console.log(
    '[WinGo Background] 🚀 Service Worker Initializing in 100% PURE Screen-Only Mode (Zero External Network Requests)...'
    );
  try
  {
    const savedData = await chrome.storage.local.get(['activeDuration', 'activeStrategy', 'histories', 'stats',
      'floatingHudVisible'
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
      console.log('[WinGo Background] Pure Screen-Only Config loaded: Duration='.concat(state.activeDuration,
          ', Strategy=')
        .concat(state.activeStrategy)), ensureLiveRoundSync(), chrome.alarms.create('wingo_poll_alarm',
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
    }
  }
}

// 95%-CI half-width (percentage points) for a proportion estimated over `n` samples,
// against the game's true 50% baseline (BIG = 5-9, SMALL = 0-4 is an exact 5/5 split).
// Same formula already used by WingoRisk.report() (risk.js) and the backtest skill's
// scripts/backtest.js -- kept identical here so "accuracy" means the same thing
// everywhere in this project.
function marginOfErrorPct(n)
{
  return n > 0 ? Math.round(196 * Math.sqrt(0.25 / n) * 10) / 10 : 0;
}

// Plain-language read of the win rate against the 50% fair-RNG baseline. Mirrors the
// same "too few rounds to tell skill from luck" honesty standard as WingoRisk.report().
function accuracyVerdict(stats)
{
  if (stats.totalRounds < 500)
  {
    return 'Too few settled rounds ('.concat(stats.totalRounds, '/500) to tell real skill from RNG luck yet.');
  }
  const edge = stats.winRate - 50;
  if (Math.abs(edge) <= stats.marginOfErrorPct)
  {
    return 'Win rate '.concat(stats.winRate, '% is within noise of the 50% fair-RNG baseline (±')
      .concat(stats.marginOfErrorPct, 'pp) — no demonstrated edge yet.');
  }
  return edge > 0
    ? 'Win rate '.concat(stats.winRate, '% is above 50% by more than the margin of error (±')
      .concat(stats.marginOfErrorPct, 'pp) — worth watching, but keep verifying on more rounds before trusting it.')
    : 'Win rate '.concat(stats.winRate, '% is below the 50% baseline by more than the margin of error (±')
      .concat(stats.marginOfErrorPct, 'pp).');
}

function evaluateSettledPrediction(record, duration3)
{
  const outcome = Engine.evaluateOutcome(state.currentPrediction, record);
  if (outcome.outcome === 'PENDING')
  {
    // The prediction being settled was LOCKED/PENDING (no scoreable call was ever made --
    // e.g. no VIP key, or the engine hadn't produced a prediction yet). Previously this
    // fell straight into the "else" branch below and silently counted every such round as
    // a LOSE, which has nothing to do with prediction accuracy and was dragging the
    // reported win rate down for the wrong reason. Skip it instead of scoring it.
    console.log('[WinGo Background] Period '.concat(record.period,
      ' had no scoreable prediction (locked/pending) — excluded from accuracy stats.'));
    return;
  }
  const isWin = outcome.isWin,
    source = state.currentPrediction.source || 'unknown';
  state.stats.bySource[source] = state.stats.bySource[source] || { 'rounds': 0, 'wins': 0 };
  state.stats.bySource[source].rounds++;
  if (isWin)
  {
    state.stats.bySource[source].wins++;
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
    state.stats.maxLossStreak = Math.max(state.stats.maxLossStreak, -state.stats.currentStreak);
    const lossAmt = state.stats.baseStake;
    state.stats.virtualBalance -= lossAmt, state.stats.netProfit -= lossAmt;
  }
  state.stats.totalRounds++, state.stats.winRate = state.stats.totalRounds > 0 ? parseFloat((state.stats.wins / state
      .stats.totalRounds * 100)
    .toFixed(1)) : 0;
  state.stats.marginOfErrorPct = marginOfErrorPct(state.stats.totalRounds);
  state.stats.verdict = accuracyVerdict(state.stats);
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
    'source': source,
    'timestamp': new Date()
      .toLocaleTimeString()
  };
  state.evaluationLog.unshift(obj);
  if (state.evaluationLog.length > 100) state.evaluationLog.pop();
  console.log('[WinGo Background] 📊 Period '.concat(record.period, ' Evaluated: ')
    .concat(isWin ? '✅ WIN' : '❌ LOSE', ' | Streak: ')
    .concat(state.stats.currentStreak, ' | Source: ')
    .concat(source, ' | ')
    .concat(state.stats.verdict));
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
        }), sendFn(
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
    'marginOfErrorPct': 0,
    'verdict': '',
    'currentStreak': 0,
    'maxWinStreak': 0,
    'maxLossStreak': 0,
    'bySource': {},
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
  return false;
}), chrome.alarms.onAlarm.addListener(port2 =>
{
  port2.name === 'wingo_poll_alarm' && ensureLiveRoundSync();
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
