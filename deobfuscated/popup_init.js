// popup_init.js — Replaces inline scripts from popup.html (CSP fix for MV3)
// Runs AFTER engine.js and popup.js via <script src> in popup.html

// ── Auto-unlock: bypasses VIP gate ──
// vip_access_key must start with 'wb_' and be ≥20 chars for engine.js key check
(function() {
  try {
    chrome.storage.local.set({
      vip_is_verified: true,
      vip_access_key: 'wb_unlocked_pro_local_bypass_ok',
      vip_plan_tier: 'PRO',
      access_key: 'wb_unlocked_pro_local_bypass_ok'
    });
  } catch(e) {}
})();

// ── Strategy info cards ──
(function() {
  var stratBox = document.createElement('div');
  stratBox.style.cssText = 'margin:0 12px 8px;background:#0f3460;border-radius:10px;padding:8px 10px;font-size:10px;color:#aaa;line-height:1.6';
  stratBox.innerHTML = [
    '<div style="font-weight:700;color:#4ade80;margin-bottom:4px;font-size:11px">🧠 Active Prediction Strategies</div>',
    '<div>🐉 Dragon Streak Lock — 3+ continue / 6+ reverse</div>',
    '<div>⚡ KK N-9 — Mirror result from 9 periods ago</div>',
    '<div>〰️ Zigzag / 2-2 Pair Trap — Pattern detection</div>',
    '<div>📊 Mean Regression — Distance from 4.5 midpoint</div>',
    '<div>🔥 Confluence — 4-5 same direction signals</div>',
    '<div>❄️ Hot/Cold Rebound — Due digit analysis</div>',
    '<div>🎯 Boundary Anchor — After 0 or 5 parity shift</div>',
    '<div>📈 3-Level Martingale — L1×2 L2×4 L3×8 recovery</div>'
  ].join('');
  var footer = document.querySelector('footer');
  if (footer && footer.parentNode) {
    footer.parentNode.insertBefore(stratBox, footer);
  }
})();
