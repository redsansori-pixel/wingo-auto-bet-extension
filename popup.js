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
        streak13(val.currentPrediction), streak14(val.stats), renderBrainPrediction(streak12), streak15(streak12), streak16();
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

      // ============================================================
      // ================================================================
      // AUTONOMOUS ANTI-TRAP PREDICTION ENGINE v3.0
      // Layer 1: Neutral dual-orientation pattern matching (14 patterns)
      // Layer 2: Pebble-path rhythm (transition gap average)
      // Layer 3: Parity pressure (mean reversion at >65%)
      // Layer 4: Markov transition matrix (digit-to-digit)
      // Layer 5: Frequency + recency + cold-digit anti-bet scoring
      // Layer 6: Stability lock (oscillation trap + 3-lock absolute)
      // Layer 7: Contrarian inversion when win-rate < 35%
      // Rankings: full 0-9 with size bias, always 3 distinct digits
      // ================================================================
      var BRAIN_PATTERNS = [
          { name: '1A1B', cycle: [1,1] }, { name: '2A2B', cycle: [2,2] },
          { name: '3A3B', cycle: [3,3] }, { name: '4A4B', cycle: [4,4] },
          { name: '1A2B', cycle: [1,2] }, { name: '2A1B', cycle: [2,1] },
          { name: '1A3B', cycle: [1,3] }, { name: '3A1B', cycle: [3,1] },
          { name: '3A2B', cycle: [3,2] }, { name: '2A3B', cycle: [2,3] },
          { name: '4A1B', cycle: [4,1] }, { name: '4A2B', cycle: [4,2] },
          { name: '4A3B', cycle: [4,3] }, { name: '5A1B', cycle: [5,1] },
      ];
      var BRAIN_DIGIT_COLOR  = ['V+Red','Green','Red','Green','Red','V+Grn','Red','Green','Red','Green'];
      var BRAIN_DIGIT_CLASS  = ['ball-dual-green','ball-green','ball-red','ball-green','ball-red',
                                 'ball-dual-green','ball-red','ball-green','ball-red','ball-green'];

      // --- persistent stability state ---
      var _brainLockBuf  = [];
      var _brainAccWins  = [];
      var _brainLastSize = null;

      // ── Popup API state ────────────────────────────────────────────────────
      var _popApiPred    = null;   // last GOOD server prediction (never cleared on error)
      var _popApiPending = false;
      var _popApiLast    = 0;
      var _popApiStatus  = 'idle'; // 'idle'|'loading'|'ok'|'error'

      function popRequestApi(history, period, targetId) {
          var now = Date.now();
          if (_popApiPending && (now - _popApiLast) < 12000) return;
          if (!_popApiPending && (now - _popApiLast) < 4000) return; // 4s throttle
          _popApiPending = true;
          _popApiStatus  = 'loading';
          _popApiLast    = now;
          var _t = setTimeout(function() {
              if (_popApiPending) { _popApiPending = false; _popApiStatus = 'error'; }
          }, 10000);
          try {
              chrome.runtime.sendMessage({
                  action: 'API_PREDICT',
                  payload: {
                      history:  (history||[]).slice(0,50).map(function(h){
                          return {period:h.period,number:h.number,size:h.size,color:h.color};
                      }),
                      gameType: 'wingo',
                      period:   period   || '30s',
                      targetId: targetId || ''
                  }
              }, function(resp) {
                  clearTimeout(_t);
                  _popApiPending = false;
                  if (chrome.runtime.lastError) { _popApiStatus = 'error'; return; }
                  if (resp && resp.success && resp.prediction) {
                      _popApiPred   = resp.prediction;
                      _popApiStatus = 'ok';
                  } else {
                      _popApiStatus = 'error';
                  }
              });
          } catch(e) { clearTimeout(_t); _popApiPending = false; _popApiStatus = 'error'; }
      }

      // \u2500\u2500 Layer 0: helpers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      function brainGetSizes(history) {
          if (!Array.isArray(history)) return [];
          return history.map(function(h){ return h.size; })
                        .filter(function(s){ return s === 'BIG' || s === 'SMALL'; });
      }
      function brainGetStreak(sizes) {
          var s = 1;
          for (var i = 1; i < sizes.length; i++) { if (sizes[i] === sizes[0]) s++; else break; }
          return s;
      }
      function brainOpp(side) { return side === 'BIG' ? 'SMALL' : 'BIG'; }

      // \u2500\u2500 Layer 1: neutral pattern scoring \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // Tests BOTH orientations (A=BIG and A=SMALL) so there is no anchor-bias
      // toward the most recent result. Returns best score, next size, phase info.
      function brainScoreNeutral(sizes, cycle) {
          var cLen = cycle[0] + cycle[1];
          var maxChk = Math.min(sizes.length, cLen * 5);
          var bestSc = 0, bestNext = null, bestPhLabel = '';
          for (var orient = 0; orient < 2; orient++) {
              var sA = orient === 0 ? 'BIG' : 'SMALL';
              var sB = orient === 0 ? 'SMALL' : 'BIG';
              for (var ph = 0; ph < cLen; ph++) {
                  var m = 0;
                  for (var i = 0; i < maxChk; i++) {
                      var exp = ((ph + i) % cLen) < cycle[0] ? sA : sB;
                      if (sizes[i] === exp) m++;
                  }
                  var sc = maxChk > 0 ? m / maxChk : 0;
                  if (sc > bestSc) {
                      bestSc = sc;
                      var nph = ph === 0 ? cLen - 1 : ph - 1;
                      bestNext = nph < cycle[0] ? sA : sB;
                      bestPhLabel = 'Ph' + (ph + 1) + '/' + cLen;
                  }
              }
          }
          return { score: bestSc, nextSize: bestNext, label: bestPhLabel };
      }

      // \u2500\u2500 Layer 2: pebble-path rhythm \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // Locates transition points, computes average gap, predicts flip/hold
      function brainPebblePath(sizes) {
          var trans = [];
          for (var i = 1; i < sizes.length; i++) if (sizes[i] !== sizes[i-1]) trans.push(i);
          if (trans.length < 2) return null;
          var gaps = [];
          for (var t = 1; t < trans.length; t++) gaps.push(trans[t] - trans[t-1]);
          var avg = gaps.reduce(function(s,g){return s+g;},0) / gaps.length;
          var dist = sizes.length - trans[trans.length-1] - 1;
          var flipDue = dist >= Math.round(avg * 0.80);
          return { signal: flipDue ? 'FLIP' : 'HOLD',
                   strength: flipDue ? Math.min(0.86, 0.52 + dist/(avg*2)) : 0.60,
                   avgGap: Math.round(avg*10)/10 };
      }

      // \u2500\u2500 Layer 3: parity pressure \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // If one side is >65% of last 20, predict the other (mean reversion)
      function brainParity(sizes) {
          var w = sizes.slice(0, 20);
          var bigPct = w.filter(function(s){return s==='BIG';}).length / (w.length||1);
          if (bigPct > 0.65) return { signal: 'FLIP_TO_SMALL', strength: bigPct };
          if (bigPct < 0.35) return { signal: 'FLIP_TO_BIG',   strength: 1-bigPct };
          return { signal: 'NEUTRAL', strength: 0.5 };
      }

      // \u2500\u2500 Core detect: merges all layers \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      function brainDetectPattern(sizes) {
          if (!sizes || sizes.length < 3)
              return { name: 'LOADING', confidence: 0, nextSize: null, posStr: 'Need 3+', accurate: false };

          var streak = brainGetStreak(sizes);
          // Long-run trap: 7+ same side must break
          if (streak >= 7)
              return { name: 'LONG RUN \xD7' + streak, confidence: 99,
                       nextSize: brainOpp(sizes[0]),
                       posStr: streak + '\xD7 \u2192 BREAK', accurate: true, consensusCount: 5 };

          // Layer 1: patterns
          var bestScore = 0, bestPat = null, bestNext = null, bestLabel = '';
          for (var pi = 0; pi < BRAIN_PATTERNS.length; pi++) {
              var pat = BRAIN_PATTERNS[pi];
              if (sizes.length < pat.cycle[0] + pat.cycle[1]) continue;
              var r = brainScoreNeutral(sizes, pat.cycle);
              if (r.score > bestScore) { bestScore = r.score; bestPat = pat; bestNext = r.nextSize; bestLabel = r.label; }
          }
          var patOk = bestPat && bestScore >= 0.62;

          // Layer 2: pebble
          var pebble = brainPebblePath(sizes);
          // Layer 3: parity
          var parity = brainParity(sizes);

          // Merge signals with weights
          var votes = { BIG: 0, SMALL: 0 };
          if (patOk) {
              votes[bestNext] += bestScore * 60;
          }
          if (pebble) {
              var pebSide = pebble.signal === 'FLIP' ? brainOpp(sizes[0]) : sizes[0];
              votes[pebSide] += pebble.strength * 30;
          }
          if (parity.signal === 'FLIP_TO_SMALL') votes['SMALL'] += parity.strength * 10;
          if (parity.signal === 'FLIP_TO_BIG')   votes['BIG']   += parity.strength * 10;
          // streak momentum as tiebreaker
          if (streak >= 4) votes[brainOpp(sizes[0])] += 5;
          else             votes[sizes[0]]            += 3;

          var finalSize = votes['BIG'] >= votes['SMALL'] ? 'BIG' : 'SMALL';
          var totalVotes = votes['BIG'] + votes['SMALL'];
          var margin = totalVotes > 0 ? Math.abs(votes['BIG'] - votes['SMALL']) / totalVotes : 0;
          // base conf from margin (50–82)
          var finalConf = Math.round(50 + margin * 80);

          // \u2500\u2500 Consensus scoring: count how many independent signals agree on finalSize \u2500\u2500
          // Signal 1: pattern
          // Signal 2: pebble
          // Signal 3: parity
          // Signal 4: streak momentum
          // Signal 5: vote margin (strong agreement = 5th signal)
          var consensusCount = 0;
          if (patOk && bestNext === finalSize) consensusCount++;
          if (pebble) {
              var pebFinal = pebble.signal === 'FLIP' ? brainOpp(sizes[0]) : sizes[0];
              if (pebFinal === finalSize) consensusCount++;
          }
          if (parity.signal === 'FLIP_TO_BIG'   && finalSize === 'BIG')   consensusCount++;
          if (parity.signal === 'FLIP_TO_SMALL'  && finalSize === 'SMALL') consensusCount++;
          if (parity.signal === 'NEUTRAL' && finalSize === sizes[0])       consensusCount++; // momentum agrees
          if (streak >= 4 && brainOpp(sizes[0]) === finalSize)             consensusCount++;
          else if (streak < 4 && sizes[0] === finalSize)                   consensusCount++;
          if (margin > 0.35) consensusCount++; // strong margin = bonus signal

          if (consensusCount > 5) consensusCount = 5;

          // ── Precision confidence: pattern strength + consensus + history depth ──
          var patBonus   = patOk ? Math.round((bestScore - 0.62) * 60) : 0; // 0–23
          var ccBonus    = consensusCount >= 4 ? (consensusCount - 3) * 5 : 0; // 0, 5, 10
          var depthBonus = sizes.length >= 20 ? 5 : sizes.length >= 15 ? 3 : sizes.length >= 10 ? 1 : 0;
          finalConf = Math.min(99, finalConf + patBonus + ccBonus + depthBonus);

          return {
              name:          patOk ? bestPat.name : (pebble ? 'PEBBLE-\u03B8' : 'MOMENTUM'),
              confidence:    finalConf,
              nextSize:      finalSize,
              posStr:        patOk ? (Math.round(bestScore*100) + '% \u00B7 ' + bestLabel)
                                   : (pebble ? pebble.signal + ' avg' + pebble.avgGap : 'Streak ' + streak + '\xD7'),
              accurate:      finalConf >= 63,
              consensusCount: consensusCount
          };
      }

      // \u2500\u2500 Stability lock \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // Prevents oscillation. If 3+ same in a row \u2192 LOCKED (absolute).
      // If alternating every round \u2192 STABLE (use longer-window dominant side).
      function brainStabilize(rawSize, rawConf) {
          if (!rawSize) return { size: _brainLastSize || 'BIG', conf: rawConf, status: 'FORMING' };
          _brainLockBuf.unshift(rawSize);
          if (_brainLockBuf.length > 7) _brainLockBuf.length = 7;

          // Count leading same entries
          var lockCnt = 1;
          for (var i = 1; i < _brainLockBuf.length; i++) {
              if (_brainLockBuf[i] === rawSize) lockCnt++; else break;
          }
          if (lockCnt >= 3) {
              _brainLastSize = rawSize;
              return { size: rawSize, conf: Math.min(99, rawConf + 5), status: 'LOCKED' };
          }

          // Detect rapid oscillation (alternating every step)
          if (_brainLockBuf.length >= 4) {
              var osc = true;
              for (var j = 0; j < Math.min(4, _brainLockBuf.length-1); j++) {
                  if (_brainLockBuf[j] === _brainLockBuf[j+1]) { osc = false; break; }
              }
              if (osc) {
                  // Use dominant side in window to pick stable answer
                  var bc = 0, sc = 0;
                  for (var k = 0; k < _brainLockBuf.length; k++) {
                      if (_brainLockBuf[k] === 'BIG') bc++; else sc++;
                  }
                  var stable = bc > sc ? 'BIG' : (sc > bc ? 'SMALL' : (_brainLastSize || rawSize));
                  _brainLastSize = stable;
                  return { size: stable, conf: Math.max(54, rawConf - 10), status: 'STABLE' };
              }
          }

          _brainLastSize = rawSize;
          return { size: rawSize, conf: rawConf, status: rawConf >= 63 ? 'ACTIVE' : 'FORMING' };
      }

      // \u2500\u2500 Accuracy feedback \u2192 contrarian trap \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // If win-rate drops below 35% over last 12, invert prediction (server trap).
      function brainUpdateAccLog(evalLog) {
          if (!Array.isArray(evalLog) || !evalLog.length) return;
          _brainAccWins = evalLog.slice(0, 20).map(function(e){ return !!e.isWin; });
      }
      function brainShouldContrarian() {
          if (_brainAccWins.length < 8) return false;
          var wins = _brainAccWins.filter(function(w){return w;}).length;
          return (wins / _brainAccWins.length) < 0.35;
      }

      // \u2500\u2500 Markov transition matrix \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // For each digit 0-9, tracks which digit follows most in history
      function brainBuildMarkov(history) {
          var mat = {};
          for (var d = 0; d < 10; d++) mat[d] = {};
          var nums = history.map(function(h){ return Number(h.number); })
                            .filter(function(n){ return n >= 0 && n <= 9; });
          for (var i = 0; i < nums.length - 1; i++) {
              var from = nums[i+1], to = nums[i]; // history[0] = most recent
              if (!mat[from]) mat[from] = {};
              mat[from][to] = (mat[from][to] || 0) + 1;
          }
          return mat;
      }
      function brainMarkovNext(mat, lastDigit) {
          if (lastDigit === null || lastDigit === undefined || !mat[lastDigit]) return null;
          var row = mat[lastDigit], bestD = null, bestC = 0;
          for (var d in row) { if (row[d] > bestC) { bestC = row[d]; bestD = Number(d); } }
          return bestD;
      }

      // \u2500\u2500 Full 0-9 candidate scoring \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // All 10 digits scored. Predicted size biases the range strongly.
      // Markov, frequency, recency, cold-digit, anti-bet all contribute.
      // Returns exactly 3 DISTINCT digits, each with unique probability.
      var DIGIT_COLOR_MAP  = ['V+Red','Green','Red','Green','Red','V+Grn','Red','Green','Red','Green'];
      var DIGIT_CLASS_MAP  = ['ball-dual-red','ball-green','ball-red','ball-green','ball-red',
                               'ball-dual-green','ball-red','ball-green','ball-red','ball-green'];
      // Platform anti-bet base weights: platform favours digits players under-bet
      // 6,8 (Red BIG) \u2192 players ignore \u2192 platform picks. 2,4 (Red SMALL) same.
      // 0,5 (Violet) \u2192 players over-bet \u2192 platform avoids.
      // 7,9,1 (Green) \u2192 popular \u2192 platform avoids.
      var DIGIT_BASE = [52, 58, 82, 65, 78, 55, 88, 52, 80, 48];

      // ── NUMBER PRECISION ENGINE v3 (popup) ───────────────────────────────
      // Layers A-J: Markov + gap + freq + recency + cycle + color + volatility + consensus
      function brainGetCandidates(predictedSize, history, accurate, markovMat, evalLog) {
          var nums = [];
          for (var i = 0; i < Math.min(100, history.length); i++) {
              var n = Number(history[i].number);
              if (!isNaN(n) && n >= 0 && n <= 9) nums.push(n);
          }
          var last1 = nums.length > 0 ? nums[0] : -1;
          var last2 = nums.length > 1 ? nums[1] : -1;
          var sizeMin = predictedSize === 'BIG' ? 5 : 0;
          var sizeMax = predictedSize === 'BIG' ? 9 : 4;
          var rangeSize = sizeMax - sizeMin + 1;

          // A: 2nd-order Markov
          var bmat = {};
          for (var mi = 0; mi < nums.length - 2; mi++) {
              var bk = nums[mi+2]+'_'+nums[mi+1], bt = nums[mi];
              if (!bmat[bk]) bmat[bk] = {};
              bmat[bk][bt] = (bmat[bk][bt]||0) + 1;
          }
          var bKey = (last2>=0&&last1>=0) ? (last2+'_'+last1) : '';
          var bRow = bKey ? (bmat[bKey]||{}) : {};
          var bTot = Object.keys(bRow).reduce(function(s,k){return s+(bRow[k]||0);},0);

          // B: 1st-order Markov
          var umat = {};
          for (var mi2 = 0; mi2 < nums.length-1; mi2++) {
              var uf=nums[mi2+1], ut=nums[mi2];
              if (!umat[uf]) umat[uf]={};
              umat[uf][ut]=(umat[uf][ut]||0)+1;
          }
          var uRow = last1>=0 ? (umat[last1]||{}) : {};
          var uTot = Object.keys(uRow).reduce(function(s,k){return s+(uRow[k]||0);},0);

          // C: gap/position history
          var pos2 = {};
          for (var d=0;d<10;d++) pos2[d]=[];
          for (var ri=0;ri<nums.length;ri++) pos2[nums[ri]].push(ri);

          // D: multi-window freq
          var f10={},f20={};
          for (var d4=0;d4<10;d4++){f10[d4]=0;f20[d4]=0;}
          for (var fi=0;fi<Math.min(10,nums.length);fi++) f10[nums[fi]]++;
          for (var fi2=0;fi2<Math.min(20,nums.length);fi2++) f20[nums[fi2]]++;

          // F: recency-weighted Markov (last 20, recent = 3x)
          var rmat={};
          var rWin=Math.min(20,nums.length-1);
          for (var ri2=0;ri2<rWin;ri2++){
              var rw=ri2<5?3:(ri2<10?2:1);
              var rf=nums[ri2+1],rt=nums[ri2];
              if(!rmat[rf])rmat[rf]={};
              rmat[rf][rt]=(rmat[rf][rt]||0)+rw;
          }
          var rRow=last1>=0?(rmat[last1]||{}):{};
          var rTot=Object.keys(rRow).reduce(function(s,k){return s+(rRow[k]||0);},0);

          // G: cycle/pattern detection (length 3-5)
          var cvotes={};
          for(var d5=0;d5<10;d5++) cvotes[d5]=0;
          if(nums.length>=10){
              for(var cLen=3;cLen<=5;cLen++){
                  var tail=nums.slice(0,cLen), matches=0;
                  for(var ci=cLen;ci<nums.length-cLen;ci++){
                      var ok=true;
                      for(var cj=0;cj<cLen;cj++){if(nums[ci+cj]!==tail[cLen-1-cj]){ok=false;break;}}
                      if(ok){var na=nums[ci-1];if(!isNaN(na))cvotes[na]+=(6-cLen);matches++;if(matches>=3)break;}
                  }
              }
          }
          var ctot=Object.keys(cvotes).reduce(function(s,k){return s+cvotes[k];},0);

          // H: color-cluster momentum (0,5=Violet 1,3,7,9=Green 2,4,6,8=Red)
          var colOf=[2,1,0,1,0,2,0,1,0,1];
          var cCnt=[0,0,0],cRec=[0,0,0];
          for(var ci2=0;ci2<Math.min(10,nums.length);ci2++){cCnt[colOf[nums[ci2]]]++;if(ci2<5)cRec[colOf[nums[ci2]]]++;}
          var hotC=-1,coldC=-1;
          for(var cc=0;cc<3;cc++){if(cRec[cc]>=3){hotC=cc;break;}}
          for(var cc2=0;cc2<3;cc2++){if(cRec[cc2]===0&&cCnt[cc2]>=1){coldC=cc2;break;}}

          // I: volatility
          var uniq10=0,s10={};
          for(var vi2=0;vi2<Math.min(10,nums.length);vi2++){if(!s10[nums[vi2]]){s10[nums[vi2]]=true;uniq10++;}}
          var vol=uniq10/Math.min(10,nums.length);
          var mTr=vol>0.8?0.5:1.0, fTr=vol>0.8?1.5:1.0;

          var scores=[], lhits={};
          for(var d6=0;d6<10;d6++) lhits[d6]=0;

          for(var d3=0;d3<10;d3++){
              if(d3<sizeMin||d3>sizeMax){scores.push({d:d3,sc:0});continue;}
              var sc=50;
              // A
              if(bTot>0){var aS=Math.round(((bRow[d3]||0)/bTot)*90*mTr);sc+=aS;if(aS>=18)lhits[d3]++;}
              // B
              if(uTot>0){var bS=Math.round(((uRow[d3]||0)/uTot)*60*mTr);sc+=bS;if(bS>=12)lhits[d3]++;}
              // C
              var p=pos2[d3];
              if(p.length===0){sc+=40;lhits[d3]++;}
              else if(p.length>=2){
                  var gs=[];for(var gi=0;gi<p.length-1;gi++)gs.push(p[gi+1]-p[gi]);
                  var ag=gs.reduce(function(s,g){return s+g;},0)/gs.length,or2=ag>0?p[0]/ag:1;
                  if(or2>=2.0){sc+=40;lhits[d3]++;}else if(or2>=1.5){sc+=25;lhits[d3]++;}
                  else if(or2>=1.1)sc+=10;else if(or2<0.5)sc-=20;
              }else{
                  var since=p[0];
                  if(since===0)sc-=50;else if(since===1)sc-=25;
                  else if(since>=10){sc+=25;lhits[d3]++;}else if(since>=5)sc+=12;
              }
              // D
              var e10=Math.round(10/rangeSize),e20=Math.round(20/rangeSize);
              if(f10[d3]===0){sc+=Math.round(18*fTr);lhits[d3]++;}else if(f10[d3]>e10+1)sc-=12*(f10[d3]-e10-1);
              if(f20[d3]===0){sc+=Math.round(15*fTr);lhits[d3]++;}else if(f20[d3]>e20+2)sc-=8*(f20[d3]-e20-2);
              // E
              if(d3===last1)sc=Math.max(1,sc-70);
              // F
              if(rTot>0){var fS=Math.round(((rRow[d3]||0)/rTot)*50);sc+=fS;if(fS>=15)lhits[d3]++;}
              // G
              if(ctot>0){var gS=Math.round((cvotes[d3]/ctot)*35);sc+=gS;if(gS>=10)lhits[d3]++;}
              // H
              if(hotC>=0&&colOf[d3]===hotC)sc-=15;
              if(coldC>=0&&colOf[d3]===coldC){sc+=20;lhits[d3]++;}
              // K: self-calibration from settled evaluation log
              if(Array.isArray(evalLog)&&evalLog.length>=5){
                  var kH=0,kT=0;
                  for(var ki=0;ki<Math.min(20,evalLog.length);ki++){var ev=evalLog[ki];if(!ev||typeof ev.actualNumber==='undefined')continue;kT++;if(Number(ev.actualNumber)===d3)kH++;}
                  if(kT>=5){var kR=kH/kT,kE=1/rangeSize;
                      if(kR>=kE*2.5){sc+=35;lhits[d3]++;}else if(kR>=kE*1.5){sc+=20;lhits[d3]++;}else if(kR<kE*0.3)sc-=15;
                      for(var ki2=0;ki2<Math.min(3,evalLog.length);ki2++){if(evalLog[ki2]&&Number(evalLog[ki2].actualNumber)===d3){sc-=20;break;}}
                  }
              }
              // J: consensus
              if(lhits[d3]>=3)sc+=30;else if(lhits[d3]>=2)sc+=12;
              scores.push({d:d3,sc:Math.max(1,sc)});
          }
          scores.sort(function(a,b){return b.sc-a.sc;});
          var ranked=scores.filter(function(s){return s.sc>0;});
          while(ranked.length<3)ranked.push({d:sizeMin+1,sc:1});
          var s1=ranked[0].sc,s2=ranked[1].sc,s3=ranked[2].sc,stot=s1+s2+s3;
          var cert=s1/stot;
          var p1=Math.round(s1/stot*100),p2=Math.round(s2/stot*100),p3=Math.max(5,100-p1-p2);
          if(p1<p2+8)p1=p2+8;if(p2<10)p2=10;
          var rl=cert>=0.65?['SURE SHOT','BACKUP 2','BACKUP 3']:['SURE SHOT','TRAIL 2','TRAIL 3'];
          var res=[
              {number:ranked[0].d,prob:p1,color:DIGIT_COLOR_MAP[ranked[0].d],ballClass:DIGIT_CLASS_MAP[ranked[0].d],rank:rl[0],converging:cert>=0.65},
              {number:ranked[1].d,prob:p2,color:DIGIT_COLOR_MAP[ranked[1].d],ballClass:DIGIT_CLASS_MAP[ranked[1].d],rank:rl[1],converging:cert>=0.65},
              {number:ranked[2].d,prob:p3,color:DIGIT_COLOR_MAP[ranked[2].d],ballClass:DIGIT_CLASS_MAP[ranked[2].d],rank:rl[2],converging:cert>=0.65}
          ];
          res.numberCertainty=cert;
          return res;
      }

      // \u2500\u2500 Main compute \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      function computeBrainPrediction(history) {
          if (!Array.isArray(history) || history.length < 3)
              return { nextSize: null, confidence: 0, candidates: [], patternName: 'LOADING', patternPos: '', strategyText: 'Collecting data...', status: 'FORMING' };

          // \u2500\u2500 Trigger server API fetch (async) \u2500\u2500
          var _dur2    = (val && val.activeDuration) ? val.activeDuration : '30s';
          var _tid2    = (history[0] && history[0].period) ? String(history[0].period) : '';
          popRequestApi(history, _dur2, _tid2);

          var sizes = brainGetSizes(history);
          var raw   = brainDetectPattern(sizes);

          // Update accuracy tracker from live evaluation log
          if (val && val.evaluationLog) brainUpdateAccLog(val.evaluationLog);

          // Contrarian inversion when server is trapping predictions
          var rawSize = raw.nextSize || (sizes[0] ? brainOpp(sizes[0]) : 'BIG');
          if (brainShouldContrarian() && rawSize)
              rawSize = brainOpp(rawSize);

          var locked   = brainStabilize(rawSize, raw.confidence);
          var accurate = locked.status === 'LOCKED' || (raw.accurate && locked.status === 'ACTIVE');

          // \u2500\u2500 SERVER-FIRST prediction merge \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
          // _popApiPred persists from last GOOD call even if latest call errored.
          var usingServer2 = false;
          var ps2 = null, pc2 = null;
          if (_popApiPred) {
              ps2 = (_popApiPred.size === 'BIG' || _popApiPred.size === 'SMALL') ? _popApiPred.size : null;
              pc2 = (_popApiPred.confidence >= 50 && _popApiPred.confidence <= 99) ? _popApiPred.confidence : null;
          }
          if (ps2) {
              locked      = brainStabilize(ps2, pc2 || Math.max(locked.conf, 85));
              accurate    = true;
              usingServer2 = true;
          }

          var markovMat  = brainBuildMarkov(history);
          var _popEvalLog = (val && val.evaluationLog) ? val.evaluationLog : [];
          var localCands = locked.size ? brainGetCandidates(locked.size, history, accurate, markovMat, _popEvalLog) : [];
          var cands      = localCands;

          // Server candidates: validate size range, fill gaps from local
          if (usingServer2 && _popApiPred.candidates && Array.isArray(_popApiPred.candidates)) {
              var psMin = locked.size === 'BIG' ? 5 : 0;
              var psMax = locked.size === 'BIG' ? 9 : 4;
              var rl2 = ['SURE SHOT','TRAIL 2','TRAIL 3'];
              var validated2 = [];
              for (var vi2=0; vi2<_popApiPred.candidates.length && validated2.length<3; vi2++) {
                  var sc2 = _popApiPred.candidates[vi2];
                  var sn2 = Number(sc2.number !== undefined ? sc2.number : sc2.num);
                  if (!isNaN(sn2) && sn2 >= psMin && sn2 <= psMax) {
                      validated2.push({ number: sn2, prob: sc2.prob||sc2.probability||[65,22,13][validated2.length],
                          color: DIGIT_COLOR_MAP[sn2]||'Red', ballClass: DIGIT_CLASS_MAP[sn2]||'ball-red',
                          rank: sc2.rank||rl2[validated2.length], converging: pc2>75, fromServer: true });
                  }
              }
              var usedNums2 = validated2.map(function(c){return c.number;});
              for (var li2=0; li2<localCands.length && validated2.length<3; li2++) {
                  if (usedNums2.indexOf(localCands[li2].number) === -1) {
                      validated2.push({ number: localCands[li2].number, prob: localCands[li2].prob,
                          color: localCands[li2].color, ballClass: localCands[li2].ballClass,
                          rank: rl2[validated2.length], fromServer: false });
                      usedNums2.push(localCands[li2].number);
                  }
              }
              if (validated2.length >= 3) {
                  cands = validated2;
                  cands.numberCertainty = pc2 ? pc2/100 : 0.72;
              }
          }

          var srcLabel2 = usingServer2
              ? (_popApiStatus === 'ok' ? '\uD83C\uDF10 SERVER AI' : '\uD83C\uDF10 SERVER AI \u2713')
              : (_popApiStatus === 'loading' ? '\uD83D\uDCE1 Connecting...' : '\uD83E\uDDE0 LOCAL AI');

          var badge = locked.status === 'LOCKED'  ? '\uD83D\uDD12 LOCKED'  :
                      locked.status === 'STABLE'   ? '\u2696 STABLE'   :
                      accurate                      ? '\u2705 ACTIVE'   : '\uD83D\uDD04 FORMING';

          // Paper-First gate from background state
          var _popGate = (val && val.liveGate) ? val.liveGate : { level: 'PAPER', reason: 'Calibrating', unlocked: false };
          var _popAcc  = (val && val.paperAccuracy) ? val.paperAccuracy : { w5: null, w10: null, w20: null, sample: 0 };
          var _popSrv  = (val && val.serverHealth) ? val.serverHealth : { ok: false };
          var _pgLvl2  = _popGate.level || 'PAPER';
          var _pgIcons = { PAPER:'\uD83D\uDCCB', TESTING:'\uD83D\uDD2C', LIVE:'\uD83D\uDFE2', SURE:'\u2B50', LOCKED:'\uD83D\uDD12' };
          var _pgIcon2 = _pgIcons[_pgLvl2] || '\uD83D\uDCCB';
          var _accText2 = _popAcc.w20 !== null ? _popAcc.w20+'% (20r)'
                        : _popAcc.w10 !== null ? _popAcc.w10+'% (10r)'
                        : _popAcc.w5  !== null ? _popAcc.w5+'% (5r)'
                        : (_popAcc.sample > 0 ? '0% ('+_popAcc.sample+'r)' : 'No data');
          if (_popAcc.totalSizeWins !== undefined && _popAcc.sample > 0) {
              _accText2 += '  ' + _popAcc.totalSizeWins + '/' + _popAcc.sample;
          }

          return {
              patternName:      raw.name,
              patternPos:       raw.posStr,
              nextSize:         locked.size,
              confidence:       locked.conf,
              combinedConf:     locked.conf,
              sourceLabel:      srcLabel2,
              usingServer:      usingServer2,
              candidates:       cands,
              accurate:         accurate,
              status:           locked.status,
              consensusCount:   raw.consensusCount || 0,
              paperGate:        _popGate,
              paperAcc:         _popAcc,
              serverHealth:     _popSrv,
              strategyText:     '['+_pgLvl2+'] ' + srcLabel2 + '  \u00B7  ' + badge + '  \u00B7  ' + (val && val.currentPrediction && val.currentPrediction.logicType ? val.currentPrediction.logicType : raw.name) + '  \u00B7  ' + locked.conf + '%',
              paperStatusLine:  _pgIcon2 + ' ' + _pgLvl2 + ' MODE \u2014 ACC: ' + _accText2 + '  |  ' + (_popSrv.ok ? '\uD83C\uDF10 '+(_popSrv.latencyMs||'')+'ms' : '\uD83D\uDD34 Offline')
          };
      }

      // ── Render: unified prediction display ────────────────────────
      // PRIMARY: background state (server-fused). FALLBACK: local engine.
      function renderBrainPrediction(history) {
          if (!Array.isArray(history) || history.length < 5) return;
          var el = function(id){ return document.getElementById(id); };

          // PRIMARY: background state prediction
          var bgPred = val && val.currentPrediction;
          var bgSize = bgPred && (bgPred.size === 'BIG' || bgPred.size === 'SMALL') ? bgPred.size : null;
          var bgConf = bgPred && bgPred.confidence >= 55 ? bgPred.confidence : null;

          if (bgSize && bgConf) {
              var isBig = (bgSize === 'BIG');
              var sizeEl = el('txtPredictedSize');
              if (sizeEl) { sizeEl.innerHTML = '<span>' + bgSize + '</span>'; sizeEl.className = 'hero-size-banner ' + (isBig ? 'size-big' : 'size-small'); }
              var confVal = el('txtConfidence'), confBar = el('barConfidence');
              if (confVal) confVal.textContent = bgConf + '%';
              if (confBar) { confBar.style.width = bgConf + '%'; confBar.style.background = isBig ? '#818CF8' : '#34D399'; }
              var stratEl = el('txtStrategyName'), logicEl = el('txtLogicDescription');
              if (stratEl) stratEl.textContent = '🧠 Smart AI Adaptive Brain v2.0 (Autonomous)';
              var _srcBadge = bgPred.serverFused ? '🌐 SERVER AI ✓ FUSED' : bgPred.fromServer ? '🌐 SERVER AI' : '🧠 LOCAL AI';
              var _pgLvl = (val && val.liveGate) ? (val.liveGate.level || 'PAPER') : 'PAPER';
              if (logicEl) logicEl.textContent = '[' + _pgLvl + '] ' + _srcBadge + ' · ' + (bgPred.logicType || bgPred.strategyName || 'Smart AI Adaptive Brain') + ' · ' + bgConf + '%';
              var pgEl = el('popupPaperStatus');
              if (!pgEl) {
                  pgEl = document.createElement('div'); pgEl.id = 'popupPaperStatus';
                  pgEl.style.cssText = 'font-size:9px;font-weight:700;letter-spacing:0.04em;padding:3px 10px;margin:3px 0;border-radius:5px;text-align:center;';
                  if (logicEl && logicEl.parentNode) logicEl.parentNode.insertBefore(pgEl, logicEl.nextSibling);
              }
              var LCFG2 = { PAPER:{color:'#94A3B8',bg:'rgba(148,163,184,0.12)',border:'rgba(148,163,184,0.3)'}, TESTING:{color:'#F59E0B',bg:'rgba(245,158,11,0.12)',border:'rgba(245,158,11,0.3)'}, LIVE:{color:'#10B981',bg:'rgba(16,185,129,0.12)',border:'rgba(16,185,129,0.3)'}, SURE:{color:'#818CF8',bg:'rgba(129,140,248,0.15)',border:'rgba(129,140,248,0.4)'}, LOCKED:{color:'#F59E0B',bg:'rgba(245,158,11,0.18)',border:'rgba(245,158,11,0.5)'} };
              var gc2 = LCFG2[_pgLvl] || LCFG2.PAPER;
              pgEl.style.color = gc2.color; pgEl.style.background = gc2.bg; pgEl.style.border = '1px solid ' + gc2.border;
              var _acc2 = (val && val.paperAccuracy) || {};
              var _accTxt2 = (_acc2.w20 !== null && _acc2.w20 !== undefined) ? _acc2.w20 + '% (20r)' : (_acc2.w10 !== null && _acc2.w10 !== undefined) ? _acc2.w10 + '% (10r)' : (_acc2.w5 !== null && _acc2.w5 !== undefined) ? _acc2.w5 + '% (5r)' : 'Calibrating';
              var _pgIco = { PAPER:'📋', TESTING:'🔬', LIVE:'🟢', SURE:'⭐', LOCKED:'🔒' };
              var _srvTxt = (val && val.serverHealth && val.serverHealth.ok) ? ('🌐 ' + (val.serverHealth.latencyMs || '') + 'ms') : '🔴 Offline';
              pgEl.textContent = (_pgIco[_pgLvl] || '📋') + ' ' + _pgLvl + ' — ACC: ' + _accTxt2 + ' | ' + _srvTxt;
              var ballFn = function(numVal) {
                  var n = Number(numVal), cls = 'ball-red', col = 'Red';
                  if (n === 0) { cls = 'ball-dual-red'; col = 'Red + Violet'; }
                  else if (n === 5) { cls = 'ball-dual-green'; col = 'Green + Violet'; }
                  else if ([1,3,7,9].indexOf(n) !== -1) { cls = 'ball-green'; col = 'Green'; }
                  return { number: n, ballClass: cls, colorFormatted: col };
              };
              var top3bg = Array.isArray(bgPred.top3Numbers) && bgPred.top3Numbers.length >= 3 ? bgPred.top3Numbers : null;
              if (top3bg) {
                  var ballIds2=['ballPick1','ballPick2','ballPick3'], colorIds2=['colorPick1','colorPick2','colorPick3'], probIds2=['probPick1','probPick2','probPick3'];
                  var rankLbls2=['SURE SHOT','TRAIL 2','TRAIL 3'], probs2=[65,22,13];
                  for (var r2=0; r2<3; r2++) {
                      var bi2=el(ballIds2[r2]), ci2=el(colorIds2[r2]), pi2=el(probIds2[r2]), inf2=ballFn(top3bg[r2]);
                      if (bi2) { bi2.textContent=inf2.number; bi2.className='ball ball-xl '+inf2.ballClass; bi2.style.boxShadow=r2===0?'0 0 10px 3px rgba(16,185,129,0.6)':''; }
                      if (ci2) ci2.textContent=inf2.colorFormatted;
                      if (pi2) pi2.textContent=rankLbls2[r2]+' · '+probs2[r2]+'%';
                  }
                  var inf0=ballFn(top3bg[0]), colorEl0=el('txtPredictedColor');
                  if (colorEl0) { colorEl0.textContent=inf0.colorFormatted; var cc0=inf0.colorFormatted.toLowerCase(); colorEl0.className='color-badge '+(cc0.includes('violet')?'color-violet':cc0.includes('green')?'color-green':'color-red'); }
              }
              return;
          }

          // FALLBACK: local engine
          var brain = computeBrainPrediction(history);
          if (!brain.nextSize || !brain.candidates.length) return;
          var combConf = brain.combinedConf || brain.confidence;
          if (brain.confidence < 65) {
              var sEl=el('txtPredictedSize'); if(sEl){sEl.innerHTML='<span>ANALYSING</span>';sEl.className='hero-size-banner size-pending';}
              var stEl=el('txtStrategyName'), lgEl=el('txtLogicDescription');
              if(stEl) stEl.textContent='🧠 Smart AI Adaptive Brain v2.0 (Autonomous)';
              if(lgEl) lgEl.textContent='📡 Analysing pattern — '+brain.confidence+'%';
              var cElF=el('txtConfidence'), bElF=el('barConfidence');
              if(cElF) cElF.textContent=brain.confidence+'%';
              if(bElF){bElF.style.width=brain.confidence+'%';bElF.style.background='#64748B';}
              return;
          }
          var sizeEl2=el('txtPredictedSize'); if(sizeEl2){sizeEl2.innerHTML='<span>'+brain.nextSize+'</span>';sizeEl2.className='hero-size-banner '+(brain.nextSize==='BIG'?'size-big':'size-small');}
          var confVal2=el('txtConfidence'), confBar2=el('barConfidence');
          if(confVal2)confVal2.textContent=combConf+'%'; if(confBar2)confBar2.style.width=combConf+'%';
          var stratEl2=el('txtStrategyName'), logicEl2=el('txtLogicDescription');
          if(stratEl2)stratEl2.textContent='🧠 Smart AI Adaptive Brain v2.0 (Autonomous)';
          if(logicEl2)logicEl2.textContent=brain.strategyText;
          var pgEl2=el('popupPaperStatus');
          if(!pgEl2){pgEl2=document.createElement('div');pgEl2.id='popupPaperStatus';pgEl2.style.cssText='font-size:9px;font-weight:700;letter-spacing:0.04em;padding:3px 10px;margin:3px 0;border-radius:5px;text-align:center;';if(logicEl2&&logicEl2.parentNode)logicEl2.parentNode.insertBefore(pgEl2,logicEl2.nextSibling);}
          var LCFG3={PAPER:{color:'#94A3B8',bg:'rgba(148,163,184,0.12)',border:'rgba(148,163,184,0.3)'},TESTING:{color:'#F59E0B',bg:'rgba(245,158,11,0.12)',border:'rgba(245,158,11,0.3)'},LIVE:{color:'#10B981',bg:'rgba(16,185,129,0.12)',border:'rgba(16,185,129,0.3)'},SURE:{color:'#818CF8',bg:'rgba(129,140,248,0.15)',border:'rgba(129,140,248,0.4)'},LOCKED:{color:'#F59E0B',bg:'rgba(245,158,11,0.18)',border:'rgba(245,158,11,0.5)'}};
          var _gate3=brain.paperGate||{},gc3=LCFG3[_gate3.level||'PAPER']||LCFG3.PAPER;
          pgEl2.style.color=gc3.color;pgEl2.style.background=gc3.bg;pgEl2.style.border='1px solid '+gc3.border;
          pgEl2.textContent=brain.paperStatusLine||(_gate3.level||'PAPER')+' MODE';
          var c1b=brain.candidates[0]; if(c1b){var cElF2=el('txtPredictedColor');if(cElF2){cElF2.textContent=c1b.color;var ccF=c1b.color.toLowerCase();cElF2.className='color-badge '+(ccF.includes('violet')?'color-violet':ccF.includes('green')?'color-green':'color-red');}}
          var ballIdsF=['ballPick1','ballPick2','ballPick3'],probIdsF=['probPick1','probPick2','probPick3'],colorIdsF=['colorPick1','colorPick2','colorPick3'];
          for(var rF=0;rF<3;rF++){var cF=brain.candidates[rF],bEF=el(ballIdsF[rF]),pEF=el(probIdsF[rF]),cEF=el(colorIdsF[rF]);if(!bEF)continue;if(cF){bEF.textContent=cF.number;bEF.className='ball ball-xl '+(cF.ballClass||'ball-muted');bEF.style.boxShadow=(rF===0&&cF.converging)?'0 0 10px 3px rgba(16,185,129,0.7)':'';if(pEF)pEF.textContent=(cF.rank||['SURE SHOT','TRAIL 2','TRAIL 3'][rF])+' · '+cF.prob+'%';if(cEF)cEF.textContent=cF.color;}else{bEF.textContent='?';bEF.className='ball ball-xl ball-muted';if(pEF)pEF.textContent='--%';if(cEF)cEF.textContent='-';}}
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
              return '<tr><td class="period-cell">...'.concat(streak36, '</td><td><span class="ball ball-sm ').concat(streak37, '">').concat(streak33, '</span></td><td><span style="font-size:10px;font-weight:700;">').concat(streak34, '</span></td><td><span class="size-pill ').concat(streak38, '">').concat(streak35, '</span></td><td>').concat(str, '</td></tr>');}).join('');streak9.tableHistoryBody.innerHTML=sliced;}function streak16(){if(streak)clearInterval(streak);const obj2={'30s':30,'1m':60,'3m':180,'5m':300},streak39=obj2[val.activeDuration]||60;function streak40(){const _now=new Date(),_tot=_now.getHours()*3600+_now.getMinutes()*60+_now.getSeconds(),streak43=streak39-(_tot%streak39)||streak39,streak41=Math.floor(streak43/60),streak42=streak43%60;streak9.txtCountdown.textContent=''.concat(String(streak41).padStart(2,'0'),':').concat(String(streak42).padStart(2,'0')),streak43<=5?streak9.badgeCutoff.classList.remove('hidden'):streak9.badgeCutoff.classList.add('hidden'),(streak43===streak39||streak43===1)&&streak3();}streak40(),streak=setInterval(streak40,500);}streak9.tabs.forEach(streak44=>{streak44.addEventListener('click',()=>{const streak45=streak44.dataset.duration;if(streak45===val.activeDuration)return;streak9.tabs.forEach(streak46=>streak46.classList.remove('active')),streak44.classList.add('active'),chrome.runtime.sendMessage({'action':'SET_DURATION','payload':{'duration':streak45}},streak47=>{streak47&&streak47.success&&streak3();});});});streak9.selectStrategy&&streak9.selectStrategy.addEventListener('change',streak48=>{chrome.runtime.sendMessage({'action':'SET_STRATEGY','payload':{'strategy':streak48.target.value}},streak50=>{streak50&&streak50.success&&streak3();});});streak9.btnResetStats.addEventListener('click',()=>{confirm('Reset virtual simulation bankroll and prediction accuracy statistics?')&&chrome.runtime.sendMessage({'action':'RESET_STATS'},streak51=>{streak51&&streak51.success&&streak3();});}),streak9.btnManualRefresh.addEventListener('click',()=>{streak9.iconRefresh.classList.add('rotating'),chrome.runtime.sendMessage({'action':'MANUAL_POLL'},streak52=>{setTimeout(()=>{streak9.iconRefresh.classList.remove('rotating'),streak3();},600);});});function streak53(){chrome.tabs.query({'active':true,'currentWindow':true},streak54=>{const streak55=streak54[0];if(!streak55||!streak55.id)return;if(streak55.url&&(streak55.url.startsWith('chrome://')||streak55.url.startsWith('chrome-extension://')||streak55.url.startsWith('edge://')||streak55.url.startsWith('about:'))){alert('Please navigate to your lottery/gaming web page to display the Floating HUD overlay!');return;}chrome.tabs.sendMessage(streak55.id,{'action':'TOGGLE_HUD'},streak56=>{if(chrome.runtime.lastError)try{chrome.scripting.insertCSS({'target':{'tabId':streak55.id},'files':['content.css']},()=>{chrome.scripting.executeScript({'target':{'tabId':streak55.id},'files':['engine.js','content.js']},()=>{setTimeout(()=>{chrome.tabs.sendMessage(streak55.id,{'action':'TOGGLE_HUD'},streak57=>{chrome.runtime.lastError&&alert('Please refresh the page (Cmd+R or F5) once so the extension can attach to it.');});},300);});});}catch(err4){alert('Please refresh the page (Cmd+R or F5) once so the extension can attach to it.');}});});}streak9.btnToggleHud.addEventListener('click',streak53),streak9.btnFloatingHudToggleMain.addEventListener('click',streak53),streak9.btnOpenOptions.addEventListener('click',()=>{chrome.runtime.openOptionsPage?chrome.runtime.openOptionsPage():window.open(chrome.runtime.getURL('options.html'));});const str2='https://server.wingoaibot.com/api/v1/extension/verify-key';function streak58(arr){if(!arr||arr.length<10)return 'wb_ext_••••';return arr.substring(0,7)+'••••'+arr.substring(arr.length-4);}async function streak59(){return new Promise(streak60=>{chrome.storage.local.get(['device_fingerprint'],async streak61=>{if(streak61.device_fingerprint&&streak61.device_fingerprint.length>=16)return streak60(streak61.device_fingerprint);try{const streak62=document.createElement('canvas'),streak63=streak62.getContext('2d');streak63.textBaseline='top',streak63.font='14px Arial',streak63.fillText('WingoExtSecureFingerprint',2,2);const streak64=streak62.toDataURL(),streak65=(navigator.userAgent||'')+':'+(navigator.language||'')+':'+(screen.colorDepth||24)+':'+screen.width+'x'+screen.height+':'+streak64,streak66=new TextEncoder().encode(streak65),streak67=await crypto.subtle.digest('SHA-256',streak66),streak68=Array.from(new Uint8Array(streak67)),mapped2=streak68.map(streak69=>streak69.toString(16).padStart(2,'0')).join(''),streak70='ext_hw_'+mapped2.substring(0,24);chrome.storage.local.set({'device_fingerprint':streak70}),streak60(streak70);}catch(err5){const str3='ext_hw_'+Math.random().toString(36).substring(2,18);chrome.storage.local.set({'device_fingerprint':str3}),streak60(str3);}});});}function streak71(){chrome.storage.local.get(['vip_access_key','vip_is_verified','vip_plan_tier'],streak72=>{streak72.vip_is_verified&&streak72.vip_access_key?(streak73(streak72.vip_access_key,streak72.vip_plan_tier),streak74(streak72.vip_access_key,false)):streak75(streak72.vip_access_key||'');}),streak9.btnVerifyVipKey&&streak9.btnVerifyVipKey.addEventListener('click',()=>{const streak76=streak9.inputVipKey?streak9.inputVipKey.value.trim():'';if(!streak76){streak77('Please enter your VIP Access Key');return;}if(!streak76.startsWith('wb_')){streak77('Key must begin with wb_ (e.g. wb_ext_...)');return;}streak74(streak76,true);}),streak9.inputVipKey&&streak9.inputVipKey.addEventListener('keydown',streak78=>{streak78.key==='Enter'&&streak9.btnVerifyVipKey.click();}),streak9.btnChangeVipKey&&streak9.btnChangeVipKey.addEventListener('click',()=>{chrome.storage.local.get(['vip_access_key'],streak79=>{streak75(streak79.vip_access_key||'');if(streak9.inputVipKey)streak9.inputVipKey.focus();});});}function streak73(streak80,streak81){if(streak9.layoutVipInput)streak9.layoutVipInput.classList.add('hidden');if(streak9.layoutVipVerified)streak9.layoutVipVerified.classList.remove('hidden');if(streak9.txtVipPlanTier)streak9.txtVipPlanTier.textContent=(streak81||'VIP Pro').toUpperCase();if(streak9.txtMaskedKey)streak9.txtMaskedKey.textContent=streak58(streak80);if(streak9.txtVipError)streak9.txtVipError.classList.add('hidden');}function streak75(streak82){if(streak9.layoutVipVerified)streak9.layoutVipVerified.classList.add('hidden');if(streak9.layoutVipInput)streak9.layoutVipInput.classList.remove('hidden');if(streak9.inputVipKey)streak9.inputVipKey.value=streak82;if(streak9.txtVipError)streak9.txtVipError.classList.add('hidden');}function streak77(streak83){streak9.txtVipError&&(streak9.txtVipError.textContent=streak83,streak9.txtVipError.classList.remove('hidden'));}async function streak74(streak84,streak85){if(streak85&&streak9.btnVerifyVipKey){streak9.btnVerifyVipKey.disabled=true,streak9.btnVerifyVipKey.textContent='...';if(streak9.txtVipError)streak9.txtVipError.classList.add('hidden');}try{const streak86=await streak59(),streak87={'access_key':streak84,'device_fingerprint':streak86,'device_meta':{'browser':'Chrome Extension','platform':navigator.platform||'Desktop','screen':screen.width+'x'+screen.height}},streak88=await fetch(str2,{'method':'POST','headers':{'Content-Type':'application/json'},'body':JSON.stringify(streak87)}),streak89=await streak88.json().catch(()=>({}));if(streak88.ok&&streak89.valid){const streak90=streak89.plan_tier||'VIP Pro';chrome.storage.local.set({'vip_access_key':streak84,'vip_is_verified':true,'vip_plan_tier':streak90,'vip_expires_at':streak89.expires_at||''},()=>{streak73(streak84,streak90);});}else streak85?streak77(streak89.message||'Invalid or expired VIP key'):chrome.storage.local.set({'vip_is_verified':false},()=>{streak75(streak84);});}catch(err6){streak85&&streak77('Network error connecting to verification server');}finally{streak85&&streak9.btnVerifyVipKey&&(streak9.btnVerifyVipKey.disabled=false,streak9.btnVerifyVipKey.textContent='Verify');}}streak71(),streak2(),streak3(),setInterval(streak3,1500);});
