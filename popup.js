document.addEventListener('DOMContentLoaded', () =>
    {
      let val = null,
        streak = null,
        port = null;

      const streak9 = {
        tabs: document.querySelectorAll('.duration-tab'),
        ballLastSettled: document.getElementById('ballLastSettled'),
        txtLastSettledSize: document.getElementById('txtLastSettledSize'),
        txtLastSettledPeriod: document.getElementById('txtLastSettledPeriod'),
        txtTargetPeriod: document.getElementById('txtTargetPeriod'),
        badgeLevelRecovery: document.getElementById('badgeLevelRecovery'),
        txtPredictedSize: document.getElementById('txtPredictedSize'),
        ballPick1: document.getElementById('ballPick1'),
        ballPick2: document.getElementById('ballPick2'),
        ballPick3: document.getElementById('ballPick3'),
        colorPick1: document.getElementById('colorPick1'),
        colorPick2: document.getElementById('colorPick2'),
        colorPick3: document.getElementById('colorPick3'),
        txtPredictedColor: document.getElementById('txtPredictedColor'),
        txtConfidence: document.getElementById('txtConfidence'),
        barConfidence: document.getElementById('barConfidence'),
        txtStrategyName: document.getElementById('txtStrategyName'),
        txtLogicDescription: document.getElementById('txtLogicDescription'),
        txtWinRate: document.getElementById('txtWinRate'),
        txtWinsLosses: document.getElementById('txtWinsLosses'),
        txtCurrentStreak: document.getElementById('txtCurrentStreak'),
        txtNetProfit: document.getElementById('txtNetProfit'),
        tableHistoryBody: document.getElementById('tableHistoryBody'),
        txtCountdown: document.getElementById('txtCountdown'),
        badgeCutoff: document.getElementById('badgeCutoff'),
        selectStrategy: document.getElementById('selectStrategy'),
        btnResetStats: document.getElementById('btnResetStats'),
        btnManualRefresh: document.getElementById('btnManualRefresh'),
        iconRefresh: document.getElementById('iconRefresh'),
        btnToggleHud: document.getElementById('btnToggleHud'),
        btnFloatingHudToggleMain: document.getElementById('btnFloatingHudToggleMain'),
        btnOpenOptions: document.getElementById('btnOpenOptions'),
        layoutVipInput: document.getElementById('layoutVipInput'),
        layoutVipVerified: document.getElementById('layoutVipVerified'),
        txtVipPlanTier: document.getElementById('txtVipPlanTier'),
        txtMaskedKey: document.getElementById('txtMaskedKey'),
        txtVipError: document.getElementById('txtVipError'),
        btnVerifyVipKey: document.getElementById('btnVerifyVipKey'),
        inputVipKey: document.getElementById('inputVipKey'),
        btnChangeVipKey: document.getElementById('btnChangeVipKey')
      };


      function streak2()
      {
        try
        {
          port = chrome.runtime.connect(
          {
            'name': 'wingo_popup_stream'
          }), port.onDisconnect.addListener(() =>
          {
            setTimeout(streak2, 1000);
          });
        }
        catch (err2)
        {
          console.warn('[Popup] Port connect fallback:', err2);
        }
      }
      const obj = {
        '30s': '10005',
        '1m': '10001',
        '3m': '10002',
        '5m': '10003'
      };

      function streak3()
      {
        try
        {
          chrome.storage.local.get(['wingo_client_state'], streak4 =>
          {
            if (streak4 && streak4.wingo_client_state && streak4.wingo_client_state.prediction)
            {
              const wingo_client_state = streak4.wingo_client_state,
                streak5 = wingo_client_state.duration || val?.activeDuration || '1m',
                streak6 = obj[streak5] || '10001';
              wingo_client_state.prediction?.period && String(wingo_client_state.prediction.period)
                .includes(streak6) && (val = {
                  ...val,
                  'activeDuration': streak5,
                  'currentPrediction': wingo_client_state.prediction,
                  'histories':
                  {
                    ...val?.histories ||
                    {},
                    [streak5]: wingo_client_state.history || []
                  },
                  'activeHistory': wingo_client_state.history || [],
                  'lossStreaks':
                  {
                    ...val?.lossStreaks ||
                    {},
                    [streak5]: wingo_client_state.lossStreak || 0
                  }
                }, streak7());
            }
          });
        }
        catch (err3)
        {}
        chrome.runtime.sendMessage(
        {
          'action': 'GET_STATE'
        }, streak8 =>
        {
          streak8 && streak8.success && streak8.state && (val = streak8.state, streak7());
        });
      }
      chrome.runtime.onMessage.addListener(msg =>
      {
        msg && (msg.type === 'NEW_PREDICTION' || msg.type === 'HUD_VISIBILITY_CHANGED') && streak3();
      });

      function streak7()
      {
        if (!val) return;
        streak9.tabs.forEach(streak10 =>
        {
          streak10.dataset.duration === val.activeDuration ? streak10.classList.add('active') : streak10.classList.remove('active');
        });
        streak9.selectStrategy && val.activeStrategy && (streak9.selectStrategy.value = val.activeStrategy);
        const streak12 = val.histories && val.histories[val.activeDuration] || val.activeHistory || [];
        if (streak12.length > 0)
        {
          const first = streak12[0];
          streak9.ballLastSettled.textContent = first.number !== null ? first.number : '?', streak9.ballLastSettled
            .className = 'ball ball-sm '.concat(first.ballClass || 'ball-muted'), streak9.txtLastSettledSize
            .textContent = first.size || '---', streak9.txtLastSettledSize.className = 'size-pill '.concat(first
              .size === 'BIG' ? 'size-pill-big' : first.size === 'SMALL' ? 'size-pill-small' : 'size-pending'), streak9
            .txtLastSettledPeriod.textContent = 'ID: ...'.concat(String(first.period)
              .slice(-8));
        }
        else streak9.ballLastSettled.textContent = '?', streak9.ballLastSettled.className = 'ball ball-sm ball-muted',
          streak9.txtLastSettledSize.textContent = '---', streak9.txtLastSettledPeriod.textContent = 'ID: --------';
        streak13(val.currentPrediction), streak14(val.stats), renderSignals(computeSignals(streak12)), renderLocalPrediction(streak12), streak15(streak12), streak16();
      }

      function streak13(record)
      {
        if (!record || record.size === 'PENDING' || record.size === 'LOCKED' || record.isLocked)
        {
          const isLocked = Boolean(record?.isLocked || record?.size === 'LOCKED');
          streak9.txtTargetPeriod.textContent = record?.period || (isLocked ? '🔒 VIP License Key Required' :
              'Awaiting Next Round...'), streak9.txtPredictedSize.innerHTML = isLocked ? '<span>🔒 LOCKED</span>' :
            '<span>PENDING</span>', streak9.txtPredictedSize.className = 'hero-size-banner size-pending';
          streak9.ballPick1 && (streak9.ballPick1.textContent = '?', streak9.ballPick1.className =
            'ball ball-xl ball-muted');
          streak9.ballPick2 && (streak9.ballPick2.textContent = '?', streak9.ballPick2.className =
            'ball ball-xl ball-muted');
          streak9.ballPick3 && (streak9.ballPick3.textContent = '?', streak9.ballPick3.className =
            'ball ball-xl ball-muted');
          if (streak9.colorPick1) streak9.colorPick1.textContent = '-';
          if (streak9.colorPick2) streak9.colorPick2.textContent = '-';
          if (streak9.colorPick3) streak9.colorPick3.textContent = '-';
          streak9.txtPredictedColor.textContent = isLocked ? 'VIP Required' : '---', streak9.txtPredictedColor
            .className = 'color-badge color-muted', streak9.txtConfidence.textContent = '0%', streak9.barConfidence
            .style.width = '0%', streak9.txtStrategyName.textContent = isLocked ? '🔒 VIP Key Required' :
            'Strategy: Initializing', streak9.txtLogicDescription.textContent = isLocked ? record.logicType ||
            'Enter your valid VIP Key from wingoaibot.com below to activate AI prediction.' :
            'Calculating next round consensus...', streak9.badgeLevelRecovery.textContent = isLocked ? '🔒 LOCKED' :
            'LEVEL 1', streak9.badgeLevelRecovery.className = 'level-badge level-1';
          return;
        }
        streak9.txtTargetPeriod.textContent = record.period;
        const streak17 = record.size === 'BIG';
        streak9.txtPredictedSize.innerHTML = '<span>'.concat(record.size, '</span>'), streak9.txtPredictedSize
          .className = 'hero-size-banner '.concat(streak17 ? 'size-big' : 'size-small');
        const streak18 = numStr =>
          {
            const intVal = parseInt(numStr, 10);
            let streak21 = 'ball-red',
              streak22 = 'Red';
            if (intVal === 0) streak21 = 'ball-dual-red', streak22 = 'Red + Violet';
            else
            {
              if (intVal === 5) streak21 = 'ball-dual-green', streak22 = 'Green + Violet';
              else [1, 3, 7, 9].includes(intVal) && (streak21 = 'ball-green', streak22 = 'Green');
            }
            return {
              'number': intVal,
              'ballClass': streak21,
              'colorFormatted': streak22
            };
          },
          streak23 = Array.isArray(record.top3Numbers) && record.top3Numbers.length >= 3 ? record.top3Numbers : Array
          .isArray(record.allNumbers) && record.allNumbers.length >= 3 ? record.allNumbers.slice(0, 3) : [record
            .number !== -1 ? record.number : streak17 ? 8 : 2, streak17 ? 7 : 3, streak17 ? 9 : 1
          ],
          mapped = streak23.map(streak24 => typeof streak24 === 'object' && streak24 !== null ? streak24 : streak18(
            streak24));
        if (streak9.ballPick1 && mapped[0])
        {
          streak9.ballPick1.textContent = mapped[0].number, streak9.ballPick1.className = 'ball ball-xl '.concat(mapped[
            0].ballClass || 'ball-red');
          if (streak9.colorPick1) streak9.colorPick1.textContent = mapped[0].colorFormatted || mapped[0].color || '-';
        }
        if (streak9.ballPick2 && mapped[1])
        {
          streak9.ballPick2.textContent = mapped[1].number, streak9.ballPick2.className = 'ball ball-xl '.concat(mapped[
            1].ballClass || 'ball-green');
          if (streak9.colorPick2) streak9.colorPick2.textContent = mapped[1].colorFormatted || mapped[1].color || '-';
        }
        if (streak9.ballPick3 && mapped[2])
        {
          streak9.ballPick3.textContent = mapped[2].number, streak9.ballPick3.className = 'ball ball-xl '.concat(mapped[
            2].ballClass || 'ball-dual-green');
          if (streak9.colorPick3) streak9.colorPick3.textContent = mapped[2].colorFormatted || mapped[2].color || '-';
        }
        streak9.txtPredictedColor.textContent = record.colorFormatted || record.color;
        if (record.color && record.color.includes('GREEN') && record.color.includes('VIOLET')) streak9.txtPredictedColor
          .className = 'color-badge color-violet';
        else
        {
          if (record.color && record.color.includes('RED') && record.color.includes('VIOLET')) streak9.txtPredictedColor
            .className = 'color-badge color-violet';
          else
          {
            if (record.color && record.color.includes('GREEN')) streak9.txtPredictedColor.className =
              'color-badge color-green';
            else record.color && record.color.includes('RED') ? streak9.txtPredictedColor.className =
              'color-badge color-red' : streak9.txtPredictedColor.className = 'color-badge color-muted';
          }
        }
        const streak25 = record.confidence || 93;
        streak9.txtConfidence.textContent = ''.concat(streak25, '%'), streak9.barConfidence.style.width = ''.concat(
            streak25, '%'), streak9.txtStrategyName.textContent = record.strategyName ||
          '🧠 Smart AI Adaptive Brain (v2.0)', streak9.txtLogicDescription.textContent = record.logicType ||
          'Adaptive Consensus Engine';
        const lossStreaks2 = val.lossStreaks[val.activeDuration] || 0;
        if (lossStreaks2 === 0) streak9.badgeLevelRecovery.textContent = 'LEVEL 1', streak9.badgeLevelRecovery
          .className = 'level-badge level-1';
        else lossStreaks2 === 1 ? (streak9.badgeLevelRecovery.textContent = 'LEVEL 2 (FAST)', streak9.badgeLevelRecovery
          .className = 'level-badge level-2') : (streak9.badgeLevelRecovery.textContent = '🔥 LEVEL '.concat(
          lossStreaks2 + 1, ' SURESHOT'), streak9.badgeLevelRecovery.className = 'level-badge level-3');
      }

      function streak14(streak26)
      {
        if (!streak26) return;
        streak9.txtWinRate.textContent = ''.concat(streak26.winRate || 0, '%'), streak9.txtWinsLosses.textContent = ''
          .concat(streak26.wins || 0, 'W / ')
          .concat(streak26.losses || 0, 'L');
        const streak27 = streak26.currentStreak || 0;
        streak9.txtCurrentStreak.textContent = streak27 > 0 ? '+'.concat(streak27, 'W') : streak27 < 0 ? ''.concat(
            streak27, 'L') : '0', streak9.txtCurrentStreak.className = streak27 > 0 ? 'stat-number text-accent' :
          streak27 < 0 ? 'stat-number text-red' : 'stat-number';
        const streak28 = streak26.netProfit || 0,
          streak29 = streak28 >= 0 ? '+' : '-';
        streak9.txtNetProfit.textContent = ''.concat(streak29, '₹')
          .concat(Math.abs(streak28)
            .toFixed(2)), streak9.txtNetProfit.className = streak28 >= 0 ? 'stat-number text-green' :
          'stat-number text-red';
      }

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

      function renderSignals(sig) {
          const barEven    = document.getElementById('sigBarEven');
          const barOdd     = document.getElementById('sigBarOdd');
          const valParity  = document.getElementById('sigParityVal');
          const flagParity = document.getElementById('sigParityFlag');
          if (barEven) barEven.style.width = sig.evenPct + '%';
          if (barOdd)  barOdd.style.width  = sig.oddPct  + '%';
          if (valParity) valParity.textContent = 'E:' + sig.evenCount + '/' + sig.sampleSize +
                                                 ' O:' + sig.oddCount + '/' + sig.sampleSize;
          if (flagParity) {
              if (sig.parityFlag) {
                  flagParity.textContent = '\u26A0\uFE0F ' + sig.parityLabel;
                  flagParity.className = 'signal-flag flag-warn';
                  flagParity.classList.remove('hidden');
              } else if (sig.sampleSize >= 10) {
                  flagParity.textContent = '\u2713 BALANCED';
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
                  valBoundary.textContent = '\uD83D\uDFE3 Digit ' + sig.lastBoundary.number +
                                            ' @ ...' + String(sig.lastBoundary.period).slice(-6);
                  valBoundary.style.color = '#9333EA';
              } else {
                  valBoundary.textContent = 'None in last 5';
                  valBoundary.style.color = '';
              }
          }
          if (flagBoundary) {
              flagBoundary.textContent = sig.boundaryFlag ? '\u26A0\uFE0F REVERSAL SIGNAL' : '';
              flagBoundary.className = sig.boundaryFlag ? 'signal-flag flag-violet' : 'signal-flag';
          }
          const valStreak  = document.getElementById('sigStreakVal');
          const flagStreak = document.getElementById('sigStreakFlag');
          if (valStreak) valStreak.textContent = sig.streakSide
              ? sig.streakSide + ' \xD7' + sig.streak : '--';
          if (flagStreak) {
              if (sig.streakDefense) {
                  flagStreak.textContent = '\u26D4 ' + sig.streak + '+ RUN \u2014 Do not fade';
                  flagStreak.className = 'signal-flag flag-danger';
              } else {
                  flagStreak.textContent = '';
                  flagStreak.className = 'signal-flag';
              }
          }
          const barMom = document.getElementById('sigMomentumBar');
          const valMom = document.getElementById('sigMomentumVal');
          if (barMom) barMom.style.width = sig.momentumPct + '%';
          if (valMom) valMom.textContent = sig.momentum + '\xD7' + (sig.momentum >= 5 ? ' MAX' : '');
      }


      // --- LOCAL PREDICTION ENGINE (platform anti-streak model) ---
      let cfgMode = 'contrarian';
      let cfgThreshold = 3;

      function computeLocalPrediction(history) {
          if (!Array.isArray(history) || history.length < 2) {
              return { size: null, confidence: 0, reason: 'Need 2+ history records' };
          }
          const recentSide = history[0].size;
          if (!recentSide || recentSide === 'PENDING') {
              return { size: null, confidence: 0, reason: 'No settled side' };
          }
          let streak = 1;
          for (let i = 1; i < history.length; i++) {
              if (history[i].size === recentSide) streak++;
              else break;
          }
          let zigzag = 0;
          for (let i = 0; i < history.length - 1; i++) {
              if (history[i].size !== history[i + 1].size) zigzag++;
              else break;
          }
          const opp = recentSide === 'BIG' ? 'SMALL' : 'BIG';
          if (cfgMode === 'contrarian') {
              if (streak >= cfgThreshold) {
                  return { size: opp, confidence: Math.min(90, 60 + streak * 7),
                           reason: 'Anti-streak: ' + streak + '\xD7 ' + recentSide + ' \u2192 FLIP' };
              }
              if (zigzag >= 2) {
                  return { size: recentSide, confidence: 68,
                           reason: 'Zigzag ' + zigzag + '\xD7 \u2192 CONTINUE' };
              }
              return { size: recentSide, confidence: 55,
                       reason: 'Short streak (' + streak + ') \u2192 HOLD' };
          }
          if (cfgMode === 'momentum') {
              return { size: recentSide, confidence: Math.min(85, 55 + streak * 5),
                       reason: 'Momentum: ' + streak + '\xD7 ' + recentSide };
          }
          // balanced
          if (streak >= cfgThreshold) {
              return { size: opp, confidence: Math.min(85, 60 + streak * 5),
                       reason: 'Balanced flip at ' + streak + '\xD7' };
          }
          if (zigzag >= 2) {
              return { size: recentSide, confidence: 70,
                       reason: 'Zigzag ' + zigzag + '\xD7 \u2192 CONTINUE' };
          }
          return { size: recentSide, confidence: 55, reason: 'Balanced momentum' };
      }

      function renderLocalPrediction(history) {
          const pred = computeLocalPrediction(history);
          const banner = document.getElementById('localPredBanner');
          const conf   = document.getElementById('localPredConf');
          const reason = document.getElementById('localPredReason');
          if (!banner) return;
          if (!pred.size) {
              banner.textContent = '--';
              banner.className = 'local-pred-banner';
              if (conf)   conf.textContent = '--%';
              if (reason) reason.textContent = pred.reason || '';
              return;
          }
          banner.textContent = pred.size;
          banner.className = 'local-pred-banner ' + (pred.size === 'BIG' ? 'pred-big' : 'pred-small');
          if (conf)   conf.textContent = pred.confidence + '%';
          if (reason) reason.textContent = pred.reason;
      }

      function initConfigCard() {
          const modes = ['Contrarian', 'Balanced', 'Momentum'];
          modes.forEach(function(m) {
              const btn = document.getElementById('modeBtn' + m);
              if (!btn) return;
              btn.addEventListener('click', function() {
                  cfgMode = m.toLowerCase();
                  modes.forEach(function(m2) {
                      const b = document.getElementById('modeBtn' + m2);
                      if (b) b.className = 'mode-btn' + (m2 === m ? ' mode-btn-active' : '');
                  });
                  chrome.storage.local.set({ wingo_local_cfg: { mode: cfgMode, threshold: cfgThreshold } });
                  if (val && val.activeHistory) renderLocalPrediction(val.activeHistory);
              });
          });
          const slider = document.getElementById('cfgStreakThreshold');
          const sliderVal = document.getElementById('cfgStreakThresholdVal');
          if (slider) {
              slider.addEventListener('input', function() {
                  cfgThreshold = parseInt(this.value, 10);
                  if (sliderVal) sliderVal.textContent = cfgThreshold + '\xD7';
                  chrome.storage.local.set({ wingo_local_cfg: { mode: cfgMode, threshold: cfgThreshold } });
                  if (val && val.activeHistory) renderLocalPrediction(val.activeHistory);
              });
          }
          chrome.storage.local.get(['wingo_local_cfg'], function(r) {
              if (r && r.wingo_local_cfg) {
                  const cfg = r.wingo_local_cfg;
                  if (cfg.mode) {
                      cfgMode = cfg.mode;
                      const capM = cfgMode.charAt(0).toUpperCase() + cfgMode.slice(1);
                      modes.forEach(function(m2) {
                          const b = document.getElementById('modeBtn' + m2);
                          if (b) b.className = 'mode-btn' + (m2 === capM ? ' mode-btn-active' : '');
                      });
                  }
                  if (cfg.threshold) {
                      cfgThreshold = cfg.threshold;
                      if (slider) slider.value = cfgThreshold;
                      if (sliderVal) sliderVal.textContent = cfgThreshold + '\xD7';
                  }
              }
          });
      }

      function streak30(streak31)
      {
        if (streak31 === null || streak31 === undefined) return '';
        return String(streak31)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function streak15(rawArr)
      {
        if (!Array.isArray(rawArr) || rawArr.length === 0)
        {
          streak9.tableHistoryBody.innerHTML =
            '<tr><td colspan="5" class="empty-state">No historical draws available.</td></tr>';
          return;
        }
        const streak32 = val.evaluationLog || [],
          map2 = new Map();
        streak32.forEach(record2 => map2.set(record2.period, record2));
        const sliced = rawArr.slice(0, 100)
          .map(record3 =>
            {
              let str = '<span class="outcome-tag outcome-pending">-</span>';
              const outcome2 = map2.get(record3.period);
              outcome2 && (outcome2.isWin ? str = '<span class="outcome-tag outcome-win">WIN</span>' : str =
                '<span class="outcome-tag outcome-lose">LOSE</span>');
              const streak33 = record3.number !== null && record3.number !== undefined ? streak30(record3.number) : '?',
                streak34 = streak30(record3.colorFormatted || record3.color || '-'),
                streak35 = streak30(record3.size || '-');
              const streak36 = String(record3.period).slice(-8),
                streak37 = record3.ballClass || 'ball-muted',
                streak38 = record3.size === 'BIG' ? 'size-pill-big' : record3.size === 'SMALL' ? 'size-pill-small' : 'size-pending';
              return '<tr><td class="period-cell">...'.concat(streak36, '</td><td><span class="ball ball-sm ').concat(streak37, '">').concat(streak33, '</span></td><td><span style="font-size:10px;font-weight:700;">').concat(streak34, '</span></td><td><span class="size-pill ').concat(streak38, '">').concat(streak35, '</span></td><td>').concat(str, '</td></tr>');}).join('');streak9.tableHistoryBody.innerHTML=sliced;}function streak16(){if(streak)clearInterval(streak);const obj2={'30s':30,'1m':60,'3m':180,'5m':300},streak39=obj2[val.activeDuration]||60;function streak40(){const _now=new Date(),_tot=_now.getHours()*3600+_now.getMinutes()*60+_now.getSeconds(),streak43=streak39-(_tot%streak39)||streak39,streak41=Math.floor(streak43/60),streak42=streak43%60;streak9.txtCountdown.textContent=''.concat(String(streak41).padStart(2,'0'),':').concat(String(streak42).padStart(2,'0')),streak43<=5?streak9.badgeCutoff.classList.remove('hidden'):streak9.badgeCutoff.classList.add('hidden'),(streak43===streak39||streak43===1)&&streak3();}streak40(),streak=setInterval(streak40,500);}streak9.tabs.forEach(streak44=>{streak44.addEventListener('click',()=>{const streak45=streak44.dataset.duration;if(streak45===val.activeDuration)return;streak9.tabs.forEach(streak46=>streak46.classList.remove('active')),streak44.classList.add('active'),chrome.runtime.sendMessage({'action':'SET_DURATION','payload':{'duration':streak45}},streak47=>{streak47&&streak47.success&&streak3();});});});streak9.selectStrategy&&streak9.selectStrategy.addEventListener('change',streak48=>{chrome.runtime.sendMessage({'action':'SET_STRATEGY','payload':{'strategy':streak48.target.value}},streak50=>{streak50&&streak50.success&&streak3();});});streak9.btnResetStats.addEventListener('click',()=>{confirm('Reset virtual simulation bankroll and prediction accuracy statistics?')&&chrome.runtime.sendMessage({'action':'RESET_STATS'},streak51=>{streak51&&streak51.success&&streak3();});}),streak9.btnManualRefresh.addEventListener('click',()=>{streak9.iconRefresh.classList.add('rotating'),chrome.runtime.sendMessage({'action':'MANUAL_POLL'},streak52=>{setTimeout(()=>{streak9.iconRefresh.classList.remove('rotating'),streak3();},600);});});function streak53(){chrome.tabs.query({'active':true,'currentWindow':true},streak54=>{const streak55=streak54[0];if(!streak55||!streak55.id)return;if(streak55.url&&(streak55.url.startsWith('chrome://')||streak55.url.startsWith('chrome-extension://')||streak55.url.startsWith('edge://')||streak55.url.startsWith('about:'))){alert('Please navigate to your lottery/gaming web page to display the Floating HUD overlay!');return;}chrome.tabs.sendMessage(streak55.id,{'action':'TOGGLE_HUD'},streak56=>{if(chrome.runtime.lastError)try{chrome.scripting.insertCSS({'target':{'tabId':streak55.id},'files':['content.css']},()=>{chrome.scripting.executeScript({'target':{'tabId':streak55.id},'files':['engine.js','risk.js','content.js']},()=>{setTimeout(()=>{chrome.tabs.sendMessage(streak55.id,{'action':'TOGGLE_HUD'},streak57=>{chrome.runtime.lastError&&alert('Please refresh the page (Cmd+R or F5) once so the extension can attach to it.');});},300);});});}catch(err4){alert('Please refresh the page (Cmd+R or F5) once so the extension can attach to it.');}});});}streak9.btnToggleHud.addEventListener('click',streak53),streak9.btnFloatingHudToggleMain.addEventListener('click',streak53),streak9.btnOpenOptions.addEventListener('click',()=>{chrome.runtime.openOptionsPage?chrome.runtime.openOptionsPage():window.open(chrome.runtime.getURL('options.html'));});const str2='https://server.wingoaibot.com/api/v1/extension/verify-key';function streak58(arr){if(!arr||arr.length<10)return 'wb_ext_••••';return arr.substring(0,7)+'••••'+arr.substring(arr.length-4);}async function streak59(){return new Promise(streak60=>{chrome.storage.local.get(['device_fingerprint'],async streak61=>{if(streak61.device_fingerprint&&streak61.device_fingerprint.length>=16)return streak60(streak61.device_fingerprint);try{const streak62=document.createElement('canvas'),streak63=streak62.getContext('2d');streak63.textBaseline='top',streak63.font='14px Arial',streak63.fillText('WingoExtSecureFingerprint',2,2);const streak64=streak62.toDataURL(),streak65=(navigator.userAgent||'')+':'+(navigator.language||'')+':'+(screen.colorDepth||24)+':'+screen.width+'x'+screen.height+':'+streak64,streak66=new TextEncoder().encode(streak65),streak67=await crypto.subtle.digest('SHA-256',streak66),streak68=Array.from(new Uint8Array(streak67)),mapped2=streak68.map(streak69=>streak69.toString(16).padStart(2,'0')).join(''),streak70='ext_hw_'+mapped2.substring(0,24);chrome.storage.local.set({'device_fingerprint':streak70}),streak60(streak70);}catch(err5){const str3='ext_hw_'+Math.random().toString(36).substring(2,18);chrome.storage.local.set({'device_fingerprint':str3}),streak60(str3);}});});}function streak71(){chrome.storage.local.get(['vip_access_key','vip_is_verified','vip_plan_tier'],streak72=>{streak72.vip_is_verified&&streak72.vip_access_key?(streak73(streak72.vip_access_key,streak72.vip_plan_tier),streak74(streak72.vip_access_key,false)):streak75(streak72.vip_access_key||'');}),streak9.btnVerifyVipKey&&streak9.btnVerifyVipKey.addEventListener('click',()=>{const streak76=streak9.inputVipKey?streak9.inputVipKey.value.trim():'';if(!streak76){streak77('Please enter your VIP Access Key');return;}if(!streak76.startsWith('wb_')){streak77('Key must begin with wb_ (e.g. wb_ext_...)');return;}streak74(streak76,true);}),streak9.inputVipKey&&streak9.inputVipKey.addEventListener('keydown',streak78=>{streak78.key==='Enter'&&streak9.btnVerifyVipKey.click();}),streak9.btnChangeVipKey&&streak9.btnChangeVipKey.addEventListener('click',()=>{chrome.storage.local.get(['vip_access_key'],streak79=>{streak75(streak79.vip_access_key||'');if(streak9.inputVipKey)streak9.inputVipKey.focus();});});}function streak73(streak80,streak81){if(streak9.layoutVipInput)streak9.layoutVipInput.classList.add('hidden');if(streak9.layoutVipVerified)streak9.layoutVipVerified.classList.remove('hidden');if(streak9.txtVipPlanTier)streak9.txtVipPlanTier.textContent=(streak81||'VIP Pro').toUpperCase();if(streak9.txtMaskedKey)streak9.txtMaskedKey.textContent=streak58(streak80);if(streak9.txtVipError)streak9.txtVipError.classList.add('hidden');}function streak75(streak82){if(streak9.layoutVipVerified)streak9.layoutVipVerified.classList.add('hidden');if(streak9.layoutVipInput)streak9.layoutVipInput.classList.remove('hidden');if(streak9.inputVipKey)streak9.inputVipKey.value=streak82;if(streak9.txtVipError)streak9.txtVipError.classList.add('hidden');}function streak77(streak83){streak9.txtVipError&&(streak9.txtVipError.textContent=streak83,streak9.txtVipError.classList.remove('hidden'));}async function streak74(streak84,streak85){if(streak85&&streak9.btnVerifyVipKey){streak9.btnVerifyVipKey.disabled=true,streak9.btnVerifyVipKey.textContent='...';if(streak9.txtVipError)streak9.txtVipError.classList.add('hidden');}try{const streak86=await streak59(),streak87={'access_key':streak84,'device_fingerprint':streak86,'device_meta':{'browser':'Chrome Extension','platform':navigator.platform||'Desktop','screen':screen.width+'x'+screen.height}},streak88=await fetch(str2,{'method':'POST','headers':{'Content-Type':'application/json'},'body':JSON.stringify(streak87)}),streak89=await streak88.json().catch(()=>({}));if(streak88.ok&&streak89.valid){const streak90=streak89.plan_tier||'VIP Pro';chrome.storage.local.set({'vip_access_key':streak84,'vip_is_verified':true,'vip_plan_tier':streak90,'vip_expires_at':streak89.expires_at||''},()=>{streak73(streak84,streak90);});}else streak85?streak77(streak89.message||'Invalid or expired VIP key'):chrome.storage.local.set({'vip_is_verified':false},()=>{streak75(streak84);});}catch(err6){streak85&&streak77('Network error connecting to verification server');}finally{streak85&&streak9.btnVerifyVipKey&&(streak9.btnVerifyVipKey.disabled=false,streak9.btnVerifyVipKey.textContent='Verify');}}streak71(),initConfigCard(),streak2(),streak3(),setInterval(streak3,1500);});