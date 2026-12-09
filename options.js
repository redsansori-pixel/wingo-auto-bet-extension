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

// ── Load & save API key ───────────────────────────────────────────────────
(function loadApiKey() {
    chrome.storage.local.get(['wingoPredApiKey', 'wingoPredDeviceId'], function(r) {
        var el = document.getElementById('optApiKey');
        var did = document.getElementById('optDeviceId');
        if (el) {
            el.value = r.wingoPredApiKey || '';
            el.placeholder = r.wingoPredApiKey ? 'Key loaded (auto-generated)' : 'Auto-generated on first API call…';
        }
        if (did) did.textContent = r.wingoPredDeviceId || '(generated on first API call)';
    });
    var btn = document.getElementById('btnSaveApiKey');
    if (btn) btn.addEventListener('click', function() {
        var el = document.getElementById('optApiKey');
        var saved = document.getElementById('apiKeySaved');
        var key = el ? el.value.trim() : '';
        chrome.storage.local.set({ wingoPredApiKey: key }, function() {
            if (saved) { saved.style.display = 'inline'; setTimeout(function(){ saved.style.display = 'none'; }, 2000); }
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
