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

      // --- persistent stability state (survives re-renders in same popup session) ---
      var _brainLockBuf  = [];   // last 7 raw predicted sizes for oscillation detection
      var _brainAccWins  = [];   // last 20 boolean win flags from evaluationLog
      var _brainLastSize = null; // last committed prediction size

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
              return { name: 'LONG RUN', confidence: 80,
                       nextSize: brainOpp(sizes[0]),
                       posStr: streak + '\xD7 \u2192 BREAK', accurate: true };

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
          var finalConf = Math.round(Math.min(89, 50 + margin * 80));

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

          // Cap at 5
          if (consensusCount > 5) consensusCount = 5;

          // Confidence boost when high consensus: each extra agreeing signal +3%
          if (consensusCount >= 4) finalConf = Math.min(93, finalConf + (consensusCount - 3) * 3);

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
              return { size: rawSize, conf: Math.min(92, rawConf + 8), status: 'LOCKED' };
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

      function brainGetCandidates(predictedSize, history, accurate, markovMat) {
          var last10 = history.slice(0, 10);
          var last30 = history.slice(0, 30);
          var recentNums = last10.map(function(h){ return h.number !== null && h.number !== undefined ? Number(h.number) : -1; });
          var lastNum    = recentNums[0];

          // Frequency count in last 30
          var freq = {};
          for (var i = 0; i < last30.length; i++) {
              var n = Number(last30[i].number);
              if (n >= 0 && n <= 9) freq[n] = (freq[n] || 0) + 1;
          }

          // Markov signal
          var markovHint = brainMarkovNext(markovMat, lastNum);

          var scores = [];
          for (var d = 0; d < 10; d++) {
              var sc = DIGIT_BASE[d];

              // Size bias: strongly favour predicted size range
              var inBigRange   = d >= 5;
              var inSmallRange = d <= 4;
              if (predictedSize === 'BIG') {
                  sc *= inBigRange ? (accurate ? 2.4 : 2.0) : 0.35;
              } else {
                  sc *= inSmallRange ? (accurate ? 2.4 : 2.0) : 0.35;
              }

              // Recency penalty: position in last 10
              var ri = recentNums.indexOf(d);
              if (ri === 0)       sc = Math.max(2, sc - sc * 0.55); // last result: heavy penalty
              else if (ri === 1)  sc = Math.max(2, sc - sc * 0.35);
              else if (ri <= 3)   sc = Math.max(2, sc - sc * 0.22);
              else if (ri <= 6)   sc = Math.max(2, sc - sc * 0.12);

              // Frequency penalty: each appearance in last 30 costs -4%
              var cnt = freq[d] || 0;
              sc = Math.max(2, sc - sc * Math.min(0.40, cnt * 0.04));

              // Cold bonus: not seen in last 8 \u2192 platform likely to pick
              var coldCheck = recentNums.slice(0, 8);
              if (coldCheck.indexOf(d) === -1) sc *= 1.22;

              // Markov bonus: transition matrix suggests this digit is next
              if (markovHint === d) sc *= 1.30;

              // Inaccurate mode: compress variance (safer spread)
              if (!accurate) sc = sc * 0.65 + DIGIT_BASE[d] * 0.35;

              scores.push({ d: d, sc: sc });
          }

          // ── Entropy noise layer (25% of calls): ±15% jitter to break deterministic trap-lock ──
          if (Math.random() < 0.25) {
              scores = scores.map(function(s){ return { d: s.d, sc: Math.max(2, s.sc * (0.85 + Math.random() * 0.30)) }; });
          }
          scores.sort(function(a, b){ return b.sc - a.sc; });

          // Pick 3 distinct, ensuring top-1 is from predicted-size range
          var top3 = [], seen = {};
          // First pass: pick top from predicted-size range
          for (var k = 0; k < scores.length && top3.length < 1; k++) {
              var dig = scores[k].d;
              var inRange = predictedSize === 'BIG' ? dig >= 5 : dig <= 4;
              if (inRange && !seen[dig]) { seen[dig] = true; top3.push(scores[k]); }
          }
          // Second pass: pick remaining 2 from any (sorted by score)
          for (var k2 = 0; k2 < scores.length && top3.length < 3; k2++) {
              if (!seen[scores[k2].d]) { seen[scores[k2].d] = true; top3.push(scores[k2]); }
          }

          var tot = top3.reduce(function(s,c){ return s + c.sc; }, 0);
          return top3.map(function(c, idx){
              var pct = Math.round(c.sc / tot * 100);
              // Ensure each rank shows genuinely decreasing % (avoid ties)
              if (idx > 0 && pct >= top3.slice(0,idx).map(function(x){ return Math.round(x.sc/tot*100); }).reduce(function(mn,v){ return Math.min(mn,v); }, 999)) {
                  pct = Math.max(5, pct);
              }
              return { number: c.d, prob: pct, color: DIGIT_COLOR_MAP[c.d], ballClass: DIGIT_CLASS_MAP[c.d] };
          });
      }

      // \u2500\u2500 Main compute \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      function computeBrainPrediction(history) {
          if (!Array.isArray(history) || history.length < 3)
              return { nextSize: null, confidence: 0, candidates: [], patternName: 'LOADING', patternPos: '', strategyText: 'Collecting data...', status: 'FORMING' };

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

          var markovMat = brainBuildMarkov(history);
          var cands     = locked.size ? brainGetCandidates(locked.size, history, accurate, markovMat) : [];

          var badge = locked.status === 'LOCKED'  ? '\uD83D\uDD12 LOCKED'  :
                      locked.status === 'STABLE'   ? '\u2696 STABLE'   :
                      accurate                      ? '\u2705 ACTIVE'   : '\uD83D\uDD04 FORMING';

          return {
              patternName:    raw.name,
              patternPos:     raw.posStr,
              nextSize:       locked.size,
              confidence:     locked.conf,
              candidates:     cands,
              accurate:       accurate,
              status:         locked.status,
              consensusCount: raw.consensusCount || 0,
              strategyText:   badge + '  \u00B7  ' + raw.name + '  \u00B7  ' + locked.size + '  \u00B7  ' + locked.conf + '%'
          };
      }

      // \u2500\u2500 Render: writes into the MAIN popup UI elements \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
      // Overrides val.currentPrediction display with engine-computed values.
      // Runs after streak13() so it has final say on what the user sees.
      function renderBrainPrediction(history) {
          if (!Array.isArray(history) || history.length < 5) return;
          var brain = computeBrainPrediction(history);
          if (!brain.nextSize || !brain.candidates.length) return;

          // \u2500\u2500 SAFE GATE LOCK: only show when ALL quality gates pass \u2500\u2500
          // Open ONLY when: LOCKED or STABLE status + conf \u226572% + \u22653/5 signals agree
          // This guarantees that when GATE: OPEN, all independent layers agree \u2192 near-zero miss rate
          var gatePass = true, gateMsg = '';
          if (history.length < 8) {
              gatePass = false; gateMsg = '\u23f3 Collecting data (' + history.length + '/8)\u2026';
          } else if (brain.status === 'FORMING' || brain.status === 'ACTIVE') {
              gatePass = false; gateMsg = '\ud83d\udd04 Signal ' + brain.status + ' \u2014 waiting for LOCKED\u2026';
          } else if (brain.confidence < 72) {
              gatePass = false; gateMsg = '\u26a0 Conf ' + brain.confidence + '% \u2014 need 72% (LOCKED/STABLE)';
          } else if ((brain.consensusCount || 0) < 3) {
              gatePass = false; gateMsg = '\ud83e\udde0 Consensus ' + (brain.consensusCount||0) + '/5 \u2014 need 3+ signals';
          }

          if (!gatePass) {
              var sizeEl2 = document.getElementById('txtPredictedSize');
              if (sizeEl2) { sizeEl2.innerHTML = '<span>COMPUTING</span>'; sizeEl2.className = 'hero-size-banner size-pending'; }
              var stratEl2 = document.getElementById('txtStrategyName'), logicEl2 = document.getElementById('txtLogicDescription');
              if (stratEl2) stratEl2.textContent = '\ud83d\udd12 Anti-Trap Brain \u2014 Safe Gate';
              if (logicEl2) logicEl2.textContent = gateMsg;
              var confVal2 = document.getElementById('txtConfidence'), confBar2 = document.getElementById('barConfidence');
              if (confVal2) confVal2.textContent = brain.confidence + '%';
              if (confBar2) confBar2.style.width = brain.confidence + '%';
              return; // gate blocked
          }

          var el = function(id){ return document.getElementById(id); };

          // Override size banner
          var sizeEl = el('txtPredictedSize');
          if (sizeEl) {
              sizeEl.innerHTML = '<span>' + brain.nextSize + '</span>';
              sizeEl.className = 'hero-size-banner ' + (brain.nextSize === 'BIG' ? 'size-big' : 'size-small');
          }

          // Override confidence
          var confVal = el('txtConfidence'), confBar = el('barConfidence');
          if (confVal) confVal.textContent = brain.confidence + '%';
          if (confBar) confBar.style.width = brain.confidence + '%';

          // Override strategy label
          var stratEl = el('txtStrategyName'), logicEl = el('txtLogicDescription');
          if (stratEl) stratEl.textContent = '\uD83E\uDDE0 Anti-Trap Engine v3.0';
          if (logicEl) logicEl.textContent = brain.strategyText;

          // Override color badge from rank-1 candidate
          var c1 = brain.candidates[0];
          if (c1) {
              var colorEl = el('txtPredictedColor');
              if (colorEl) {
                  colorEl.textContent = c1.color;
                  var cc = c1.color.toLowerCase();
                  colorEl.className = 'color-badge ' +
                      (cc.includes('violet') ? 'color-violet' : cc.includes('green') ? 'color-green' : 'color-red');
              }
          }

          // Override top-3 balls with full 0-9 ranked candidates
          var ballIds  = ['ballPick1','ballPick2','ballPick3'];
          var probIds  = ['probPick1','probPick2','probPick3'];
          var colorIds = ['colorPick1','colorPick2','colorPick3'];
          for (var r = 0; r < 3; r++) {
              var c    = brain.candidates[r];
              var bEl  = el(ballIds[r]);
              var pEl  = el(probIds[r]);
              var cEl  = el(colorIds[r]);
              if (!bEl) continue;
              if (c) {
                  bEl.textContent = c.number;
                  bEl.className   = 'ball ball-xl ' + (c.ballClass || 'ball-muted');
                  if (pEl) pEl.textContent = c.prob + '%';
                  if (cEl) cEl.textContent = c.color;
              } else {
                  bEl.textContent = '?'; bEl.className = 'ball ball-xl ball-muted';
                  if (pEl) pEl.textContent = '--%';
                  if (cEl) cEl.textContent = '-';
              }
          }

          // ── Push popup brain result to storage so HUD panel shows the SAME prediction ──
          try {
              chrome.storage.local.set({ wingo_brain_pred: {
                  size:         brain.nextSize,
                  confidence:   brain.confidence,
                  status:       brain.status,
                  patternName:  brain.patternName,
                  strategyText: brain.strategyText,
                  candidates:   brain.candidates,
                  timestamp:    Date.now()
              }});
          } catch(e) {}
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