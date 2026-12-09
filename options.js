document.addEventListener('DOMContentLoaded', () =>
{
const stake2 = {
    navItems: document.querySelectorAll('.nav-item'),
    optDefaultDuration: document.getElementById('optDefaultDuration'),
    optDefaultStrategy: document.getElementById('optDefaultStrategy'),
    optPollingRate: document.getElementById('optPollingRate'),
    optCustomApi: document.getElementById('optCustomApi'),
    optDragonLock: document.getElementById('optDragonLock'),
    optLevel3Switch: document.getElementById('optLevel3Switch'),
    optAutoShowHud: document.getElementById('optAutoShowHud'),
    optHudOpacity: document.getElementById('optHudOpacity'),
    optCutoffSound: document.getElementById('optCutoffSound'),
    optInitialBalance: document.getElementById('optInitialBalance'),
    optBaseStake: document.getElementById('optBaseStake'),
    optMartingale: document.getElementById('optMartingale'),
    btnSaveSettings: document.getElementById('btnSaveSettings'),
    btnResetSimulation: document.getElementById('btnResetSimulation'),
    saveFeedback: document.getElementById('saveFeedback')
  };

// ── Server AI Key management + live status ───────────────────────────────
(function loadApiKey() {
    function updateServerStatus(status, tier) {
        var dot  = document.getElementById('srvStatusDot');
        var txt  = document.getElementById('srvStatusText');
        var badge= document.getElementById('srvTierBadge');
        if (!dot || !txt) return;
        if (status === 'connected') {
            dot.style.background  = '#10B981';
            txt.textContent = '🌐 Server AI connected';
        } else if (status === 'auth_required') {
            dot.style.background  = '#F59E0B';
            txt.textContent = '🔑 VIP key required — paste your key below';
        } else if (status === 'error') {
            dot.style.background  = '#EF4444';
            txt.textContent = '⚠ Server unreachable — predictions running on Local AI';
        } else {
            dot.style.background  = '#64748B';
            txt.textContent = 'Checking server connection…';
        }
        if (badge) {
            if (tier === 'vip') {
                badge.style.display = 'inline';
                badge.textContent = '👑 VIP';
                badge.style.color = '#F59E0B';
                badge.style.borderColor = '#F59E0B55';
                badge.style.background = '#F59E0B22';
            } else if (tier === 'registered') {
                badge.style.display = 'inline';
                badge.textContent = '✓ Registered';
                badge.style.color = '#10B981';
                badge.style.borderColor = '#10B98155';
                badge.style.background = '#10B98122';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    chrome.storage.local.get(['wingoPredApiKey', 'wingoPredDeviceId', 'wingoPredServerTier'], function(r) {
        var el  = document.getElementById('optApiKey');
        var did = document.getElementById('optDeviceId');
        if (el) {
            el.value = r.wingoPredApiKey || '';
            el.placeholder = r.wingoPredApiKey ? 'Key loaded — replace to change' : 'Paste VIP key here…';
        }
        if (did) did.textContent = r.wingoPredDeviceId || '(generated on first API call)';
        if (r.wingoPredApiKey) {
            updateServerStatus('connected', r.wingoPredServerTier || '');
        } else {
            updateServerStatus('auth_required', '');
        }
    });

    // Save & Activate
    var btn = document.getElementById('btnSaveApiKey');
    if (btn) btn.addEventListener('click', function() {
        var el    = document.getElementById('optApiKey');
        var saved = document.getElementById('apiKeySaved');
        var key   = el ? el.value.trim() : '';
        // Also clear cached tier so next API call re-validates tier
        chrome.storage.local.set({ wingoPredApiKey: key, wingoPredServerTier: '' }, function() {
            updateServerStatus(key ? 'connected' : 'auth_required', '');
            if (saved) { saved.style.display = 'inline'; setTimeout(function(){ saved.style.display = 'none'; }, 2500); }
        });
    });

    // Test Key — fires a live predict call and shows result
    var btnTest = document.getElementById('btnTestApiKey');
    if (btnTest) btnTest.addEventListener('click', function() {
        var el = document.getElementById('optApiKey');
        var key = el ? el.value.trim() : '';
        if (!key) { updateServerStatus('auth_required', ''); return; }
        updateServerStatus('checking', '');
        var txt = document.getElementById('srvStatusText');
        if (txt) txt.textContent = '⏳ Testing key with server…';
        chrome.runtime.sendMessage({
            action: 'API_PREDICT',
            payload: { history: [], gameType: 'wingo', period: '30s', targetId: 'options-test' }
        }, function(resp) {
            if (chrome.runtime.lastError || !resp) {
                updateServerStatus('error', ''); return;
            }
            if (resp.success) {
                chrome.storage.local.set({ wingoPredServerTier: resp.tier || 'vip' });
                updateServerStatus('connected', resp.tier || 'vip');
            } else if (resp.reason === 'AUTH_REQUIRED') {
                updateServerStatus('auth_required', '');
            } else {
                updateServerStatus('error', '');
            }
        });
    });
})();

chrome.storage.local.get(['activeDuration', 'activeStrategy', 'pollingRate', 'customApiUrl', 'dragonLockEnabled',
  'level3SwitchEnabled', 'autoShowHud', 'hudOpacity', 'cutoffSound', 'stats'
], stake =>
{
  if (stake.activeDuration) stake2.optDefaultDuration.value = stake.activeDuration;
  if (stake.activeStrategy && stake2.optDefaultStrategy) stake2.optDefaultStrategy.value = stake
    .activeStrategy;
  if (stake.pollingRate) stake2.optPollingRate.value = stake.pollingRate;
  if (stake.customApiUrl) stake2.optCustomApi.value = stake.customApiUrl;
  if (stake.dragonLockEnabled !== undefined) stake2.optDragonLock.checked = stake.dragonLockEnabled;
  if (stake.level3SwitchEnabled !== undefined) stake2.optLevel3Switch.checked = stake.level3SwitchEnabled;
  if (stake.autoShowHud !== undefined) stake2.optAutoShowHud.checked = stake.autoShowHud;
  if (stake.hudOpacity) stake2.optHudOpacity.value = stake.hudOpacity;
  if (stake.cutoffSound !== undefined) stake2.optCutoffSound.checked = stake.cutoffSound;
  if (stake.stats)
  {
    if (stake.stats.initialBalance) stake2.optInitialBalance.value = stake.stats.initialBalance;
    if (stake.stats.baseStake) stake2.optBaseStake.value = stake.stats.baseStake;
    if (stake.stats.martingaleMultiplier) stake2.optMartingale.value = stake.stats.martingaleMultiplier;
  }
}), stake2.btnSaveSettings.addEventListener('click', () =>
{
  chrome.storage.local.get(['stats'], stake3 =>
  {
    const stake4 = stake3.stats || {};
    const stake5 = {
      activeDuration: stake2.optDefaultDuration ? stake2.optDefaultDuration.value : '1m',
      activeStrategy: stake2.optDefaultStrategy ? stake2.optDefaultStrategy.value : 'AUTO',
      pollingRate: stake2.optPollingRate ? stake2.optPollingRate.value : '3000',
      dragonLockEnabled: stake2.optDragonLock ? stake2.optDragonLock.checked : true,
      level3SwitchEnabled: stake2.optLevel3Switch ? stake2.optLevel3Switch.checked : true,
      autoShowHud: stake2.optAutoShowHud ? stake2.optAutoShowHud.checked : true,
      hudOpacity: stake2.optHudOpacity ? stake2.optHudOpacity.value : '0.95'
    };
    stake4.initialBalance = parseFloat(stake2.optInitialBalance.value) || 1000, stake4.baseStake =
      parseFloat(stake2.optBaseStake.value) || 10, stake4.martingaleMultiplier = parseInt(stake2
        .optMartingale.value, 10) || 2, stake5.stats = stake4, chrome.storage.local.set(stake5, () =>
      {
        chrome.runtime.sendMessage(
        {
          'action': 'SET_DURATION',
          'payload':
          {
            'duration': stake5.activeDuration
          }
        }), chrome.runtime.sendMessage(
        {
          'action': 'SET_STRATEGY',
          'payload':
          {
            'strategy': stake5.activeStrategy
          }
        }), stake2.saveFeedback.classList.add('show'), setTimeout(() => stake2.saveFeedback.classList
          .remove('show'), 2500);
      });
  });
}), stake2.btnResetSimulation.addEventListener('click', () =>
{
  confirm('Are you sure you want to reset your virtual bankroll and history?') && chrome.runtime.sendMessage(
  {
    'action': 'RESET_STATS'
  }, stake6 =>
  {
    alert('Simulation bankroll has been reset to base settings.');
  });
}), stake2.navItems.forEach(stake7 =>
{
  stake7.addEventListener('click', stake8 =>
  {
    stake2.navItems.forEach(stake9 => stake9.classList.remove('active')), stake7.classList.add('active');
  });
});
});
