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
      // SMART AI ADAPTIVE BRAIN v1.0
      // Pattern rules from official colour trading methodology
      // ============================================================
      var BRAIN_PATTERNS = [
          { name: '1A1B', cycle: [1,1] },
          { name: '2A2B', cycle: [2,2] },
          { name: '3A3B', cycle: [3,3] },
          { name: '4A4B', cycle: [4,4] },
          { name: '1A2B', cycle: [1,2] },
          { name: '2A1B', cycle: [2,1] },
          { name: '1A3B', cycle: [1,3] },
          { name: '3A1B', cycle: [3,1] },
          { name: '3A2B', cycle: [3,2] },
          { name: '2A3B', cycle: [2,3] },
          { name: '4A1B', cycle: [4,1] },
          { name: '4A2B', cycle: [4,2] },
          { name: '4A3B', cycle: [4,3] },
          { name: '5A1B', cycle: [5,1] },
      ];
      var BRAIN_DIGIT_COLOR  = ['V+Red','Green','Red','Green','Red','V+Grn','Red','Green','Red','Green'];
      var BRAIN_DIGIT_CLASS  = ['ball-dual-green','ball-green','ball-red','ball-green','ball-red','ball-dual-green','ball-red','ball-green','ball-red','ball-green'];

      function brainGetSizes(history) {
          if (!Array.isArray(history)) return [];
          return history.map(function(h) { return h.size; }).filter(function(s) { return s === 'BIG' || s === 'SMALL'; });
      }

      function brainGetStreak(sizes) {
          if (!sizes.length) return 0;
          var s = 1;
          for (var i = 1; i < sizes.length; i++) {
              if (sizes[i] === sizes[0]) s++; else break;
          }
          return s;
      }

      function brainScorePattern(sizes, cycle, phase) {
          var cycleLen = cycle[0] + cycle[1];
          var refSide  = sizes[0];
          var oppSide  = refSide === 'BIG' ? 'SMALL' : 'BIG';
          var matches  = 0, total = 0;
          var maxCheck = Math.min(sizes.length, cycleLen * 4);
          for (var i = 0; i < maxCheck; i++) {
              var posInCycle = (phase + i) % cycleLen;
              var expected   = posInCycle < cycle[0] ? refSide : oppSide;
              if (sizes[i] === expected) matches++;
              total++;
          }
          return total > 0 ? matches / total : 0;
      }

      function brainDetectPattern(sizes) {
          if (!sizes || sizes.length < 3) {
              return { name: 'LOADING', confidence: 0, nextSize: null, posStr: 'Need 3+ rounds' };
          }
          var streak = brainGetStreak(sizes);
          if (streak >= 6) {
              return { name: 'LONG RUN', confidence: 72,
                  nextSize: sizes[0] === 'BIG' ? 'SMALL' : 'BIG',
                  posStr: streak + '\xD7 ' + sizes[0] + ' \u2192 BREAK' };
          }
          var bestScore = 0, bestPat = null, bestPhase = 0;
          for (var pi = 0; pi < BRAIN_PATTERNS.length; pi++) {
              var pat = BRAIN_PATTERNS[pi];
              var cycleLen = pat.cycle[0] + pat.cycle[1];
              if (sizes.length < cycleLen) continue;
              for (var phase = 0; phase < cycleLen; phase++) {
                  var score = brainScorePattern(sizes, pat.cycle, phase);
                  if (score > bestScore) { bestScore = score; bestPat = pat; bestPhase = phase; }
              }
          }
          if (!bestPat || bestScore < 0.6) {
              return { name: 'FORMING', confidence: 50, nextSize: sizes[0], posStr: 'Pattern detecting...' };
          }
          var cLen = bestPat.cycle[0] + bestPat.cycle[1];
          var nextPhase = bestPhase === 0 ? cLen - 1 : bestPhase - 1;
          var nextSize  = nextPhase < bestPat.cycle[0] ? sizes[0] : (sizes[0] === 'BIG' ? 'SMALL' : 'BIG');
          return {
              name: bestPat.name,
              confidence: Math.round(Math.min(90, bestScore * 100)),
              nextSize: nextSize,
              posStr: 'Pos ' + (bestPhase + 1) + '/' + cLen
          };
      }

      function brainGetCandidates(predictedSize, history) {
          // Anti-bet: platform picks minimum-bet digit (from tiranga source analysis)
          // Players over-bet: 0 (violet), 1, 5 (violet), 7, 9
          // Platform favours: 2, 4 (SMALL) or 6, 8 (BIG)
          var recentNums = [];
          for (var i = 0; i < Math.min(3, (history || []).length); i++) {
              if (history[i].number !== null && history[i].number !== undefined) recentNums.push(Number(history[i].number));
          }
          var pool, weights;
          if (predictedSize === 'BIG') {
              pool = [6, 8, 5, 9, 7]; weights = [38, 28, 18, 10, 6];
          } else {
              pool = [2, 4, 3, 1, 0]; weights = [38, 28, 18, 10, 6];
          }
          for (var j = 0; j < pool.length; j++) {
              if (recentNums.indexOf(pool[j]) !== -1) weights[j] = Math.max(2, weights[j] - 20);
          }
          var combined = pool.map(function(n, idx) { return { n: n, w: weights[idx] }; });
          combined.sort(function(a, b) { return b.w - a.w; });
          var totalW = combined.reduce(function(s, c) { return s + c.w; }, 0);
          return combined.slice(0, 3).map(function(c) {
              return { number: c.n, prob: Math.round(c.w / totalW * 100),
                       color: BRAIN_DIGIT_COLOR[c.n], ballClass: BRAIN_DIGIT_CLASS[c.n] };
          });
      }

      function computeBrainPrediction(history) {
          var sizes  = brainGetSizes(history);
          var result = brainDetectPattern(sizes);
          var candidates = result.nextSize ? brainGetCandidates(result.nextSize, history) : [];
          var dotsHtml = '';
          for (var i = Math.min(sizes.length - 1, 9); i >= 0; i--) {
              dotsHtml += '<span class="brain-dot brain-dot-' + (sizes[i] === 'BIG' ? 'big' : 'small') + '">' +
                          (sizes[i] === 'BIG' ? 'B' : 'S') + '</span>';
          }
          return {
              patternName: result.name,
              patternPos:  result.posStr,
              nextSize:    result.nextSize,
              confidence:  result.confidence,
              candidates:  candidates,
              dotsHtml:    dotsHtml,
              strategyText: result.nextSize
                  ? '\u26A1 ' + result.name + ' ' + result.posStr + ' \u2192 ' + result.nextSize
                  : 'Autonomous adaptive pattern tracking active...'
          };
      }

      function renderBrainPrediction(history) {
          var brain = computeBrainPrediction(history);
          var el = function(id) { return document.getElementById(id); };
          var patName = el('brainPatternName'), patPos = el('brainPatternPos');
          var dots    = el('brainDots');
          var predSize= el('brainPredSize'), predConf = el('brainPredConf');
          var reason  = el('brainReason');
          if (patName) patName.textContent = brain.patternName;
          if (patPos)  patPos.textContent  = brain.patternPos;
          if (dots)    dots.innerHTML      = brain.dotsHtml || '\xB7\xB7\xB7';
          if (predSize) {
              predSize.textContent = brain.nextSize || '--';
              predSize.className   = 'brain-pred-banner' +
                  (brain.nextSize === 'BIG' ? ' pred-big' : brain.nextSize === 'SMALL' ? ' pred-small' : '');
          }
          if (predConf) predConf.textContent = (brain.confidence || 0) + '%';
          if (reason)   reason.textContent   = brain.strategyText || '';
          for (var r = 0; r < 3; r++) {
              var c = brain.candidates[r];
              var num   = el('brainNum'   + (r+1));
              var prob  = el('brainProb'  + (r+1));
              var color = el('brainColor' + (r+1));
              if (!num) continue;
              if (c) {
                  num.textContent   = c.number;
                  num.className     = 'brain-rank-num ' + (c.ballClass || 'ball-muted');
                  if (prob)  prob.textContent  = c.prob + '%';
                  if (color) color.textContent = c.color;
              } else {
                  num.textContent   = '?';
                  num.className     = 'brain-rank-num ball-muted';
                  if (prob)  prob.textContent  = '--%';
                  if (color) color.textContent = '--';
              }
          }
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