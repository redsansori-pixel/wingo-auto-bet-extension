document.addEventListener('DOMContentLoaded', () =>
{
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
  chrome.storage.local.get(.stats, stake3 =>
  {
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
}));
