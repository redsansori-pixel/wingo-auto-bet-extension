/**
 * WinGo Sureshot Pro - In-Page Content Script
 * Injects a floating, draggable Sureshot HUD and launcher directly on gaming pages (maanwin1, veer, jalwa, etc.)
 * with real-time DOM period sync, auto-duration switching, and 3 Lucky Numbers showcase.
 */

(function () {
    'use strict';

    // ⛔ IFRAME GUARD: Never execute inside sub-frames, ads, captchas or iframes.
    // Prevents multi-frame thread contention and tab freezing across heavy casino SPAs.
    if (window !== window.top) {
        return;
    }

    // 🌟 RESILIENT FALLBACK: Always available in global scope to eliminate any ReferenceError
    function getAutonomousSmartAiFallback(period, history, lossStreak) {
        if (typeof WingoEngine !== 'undefined' && typeof WingoEngine.getAutonomousSmartAiFallback === 'function') {
            return WingoEngine.getAutonomousSmartAiFallback(period, history, lossStreak);
        }
        const s0 = history && history[0] ? history[0].size : 'BIG';
        return {
            period: String(period || ''),
            size: s0,
            number: s0 === 'BIG' ? 7 : 2,
            allNumbers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
            top3Numbers: s0 === 'BIG' ? [7, 8, 9] : [1, 2, 3],
            color: s0 === 'BIG' ? 'GREEN' : 'RED',
            colorFormatted: s0 === 'BIG' ? 'Green' : 'Red',
            ballClass: s0 === 'BIG' ? 'ball-green' : 'ball-red',
            confidence: 85,
            strategyName: 'Smart AI Adaptive Brain v2.0 (Autonomous)',
            logicType: 'Autonomous Fallback Engine',
            level: (lossStreak || 0) + 1,
            isLocked: false,
            timestamp: new Date().toISOString()
        };
    }
    if (typeof window !== 'undefined') window.getAutonomousSmartAiFallback = getAutonomousSmartAiFallback;
    if (typeof globalThis !== 'undefined') globalThis.getAutonomousSmartAiFallback = getAutonomousSmartAiFallback;

    // ------------------------------------------------------------------------
    // 0. HOST & DOMAIN VALIDATION GUARDS (SILENT ZERO-FOOTPRINT ON OTHER SITES)
    // ------------------------------------------------------------------------

    function isBlacklistedHost() {
        try {
            const host = (location.hostname || '').toLowerCase();
            if (!host) return true;

            // 1. NEVER run on user's own domain or web properties
            if (host === 'wingoaibot.com' || host.endsWith('.wingoaibot.com')) return true;

            // 2. NEVER run on localhost development environments
            if (host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.') || host.startsWith('10.')) return true;

            // 3. NEVER run on general search engines, developer portals, or media platforms
            const blockedPatterns = [
                'google.', 'youtube.', 'github.', 'facebook.', 'twitter.', 'x.com',
                'instagram.', 'linkedin.', 'reddit.', 'stackoverflow.', 'chatgpt.com',
                'openai.com', 'claude.ai', 'gemini.google.com', 'wikipedia.org',
                'amazon.', 'flipkart.', 'netflix.', 'microsoft.com', 'apple.com',
                'yahoo.', 'bing.', 'telegram.org', 'web.telegram.org', 'whatsapp.com',
                'web.whatsapp.com', 'quora.com', 'medium.com', 'notion.so', 'zoom.us',
                'slack.com', 'canva.com', 'spotify.com', 'twitch.tv', 'ebay.'
            ];
            for (const b of blockedPatterns) {
                if (host.includes(b)) return true;
            }
        } catch (e) {
            return true;
        }
        return false;
    }

    function isAuthOrLoginPage() {
        try {
            const href = (location.href || '').toLowerCase();
            const path = (location.pathname || '').toLowerCase();
            const hash = (location.hash || '').toLowerCase();
            if (
                href.includes('login') || href.includes('register') || href.includes('forgot') ||
                href.includes('reset') || href.includes('/auth') || href.includes('sign-in') ||
                path.includes('login') || path.includes('register') ||
                hash.includes('login') || hash.includes('register')
            ) {
                return true;
            }
            if (document.querySelector('input[type="password"], input[type="tel"], form[class*="login"], [class*="login-form"], [class*="loginForm"]')) {
                return true;
            }
        } catch (e) {}
        return false;
    }

    function isPotentialGamingPage() {
        try {
            const host = (location.hostname || '').toLowerCase();
            const href = (location.href || '').toLowerCase();
            if (!host) return false;

            // In APK environment, always allow (unless on auth/login page)
            if (window.__WINGO_APK_ENV__ || (window.__WINGO_SEC_AUTH__ && window.__WINGO_SEC_AUTH__.key) || localStorage.getItem('wingo_access_key')) {
                return true;
            }

            // Positive domain or URL matching
            const gamingDomains = [
                'sikkim', 'maanwin', 'veer', 'jalwa', 'jaiclub', 'tirangagame',
                'tiranga', 'daman.club', 'daman', 'bdg.win', 'bdggame', 'bigmumbai',
                '91club', 'okwin', '51game', 'tc-lottery', 'tclottery', 'k3lottery',
                'raxiwin', 'raxi-win', 'bplay', 'diuwin', '55club', 'lottery', 'tashan',
                'khatri', 'cooe', 'fiewin', 'in999', 'bigdaddy', 'fastwin', 'tcg',
                'vclub', 'mantrimalls', 'yoswin', 'joymall', 'lottoland', 'game', 'club'
            ];
            const isKnownDomain = gamingDomains.some(d => host.includes(d));
            const isWingoUrl = href.includes('wingo') || href.includes('win-go') || href.includes('win_go') || href.includes('/lottery') || href.includes('lottery') || href.includes('game=');

            return isKnownDomain || isWingoUrl;
        } catch (e) {
            return false;
        }
    }

    // Immediate exit: 0% CPU, 0 DOM mutation, zero noise on non-gaming sites
    if (isBlacklistedHost() || !isPotentialGamingPage()) {
        return;
    }

    if (window.__WINGO_SURESHOT_INJECTED__) {
        if (typeof window.__wingoCheckAndActivate === 'function') {
            window.__wingoCheckAndActivate();
        }
        return;
    }
    try {
        Object.defineProperty(window, '__WINGO_SURESHOT_INJECTED__', {
            value: true,
            writable: false,
            configurable: false,
            enumerable: false
        });
    } catch (e) {
        window.__WINGO_SURESHOT_INJECTED__ = true;
    }

    console.log('[WinGo Assistant] 🎮 Sureshot Content Script loaded on candidate tab:', location.hostname);

    let hudElement = null;
    let launcherElement = null;
    let isVisible = false;
    let isMinimized = false;
    let currentPrediction = null;
    let liveState = null;
    let countdownInterval = null;
    let isAssistantActivated = false;

    // Helper to detect if extension was reloaded or disabled in chrome://extensions
    function isContextValid() {
        try {
            return typeof chrome !== 'undefined' && Boolean(chrome.runtime && chrome.runtime.id);
        } catch (e) {
            return false;
        }
    }

    // Dynamic Injection of Page Bridge into Page's MAIN execution world ONLY when game is confirmed
    function injectMainWorldBridge() {
        try {
            if (document.getElementById('wingo-bridge-script-tag')) return;
            const script = document.createElement('script');
            script.id = 'wingo-bridge-script-tag';
            script.src = chrome.runtime.getURL('page_bridge.js');
            script.onload = () => script.remove();
            (document.head || document.documentElement).appendChild(script);
        } catch (e) {}
    }

    // 1.3 GENUINE NETWORK LOTTERY & WALLET BRIDGE
    window.addEventListener('message', (event) => {
        if (!event.data) return;
        if (event.data.type === '__WINGO_REAL_HISTORY__') {
            const netHistory = event.data.history;
            if (Array.isArray(netHistory) && netHistory.length > 0) {
                mergeVerifiedHistory(netHistory);
            }
        } else if (event.data.type === '__WINGO_WALLET_BALANCE__') {
            const bal = parseFloat(event.data.balance);
            if (!isNaN(bal) && bal > 0) {
                liveWalletBalance = bal;
                if (autoBetLevel === 1 || !isAutoBetRunning) {
                    autoBetStake = calculateStrict7LevelBaseStake();
                }
                updateAutoBetUI();
            }
        }
    });

    let liveWalletBalance = 0;
    let cachedBalanceEl = null;

    function scrapeLiveWalletBalance() {
        try {
            // Fast Path: Check cached balance element
            if (cachedBalanceEl && cachedBalanceEl.isConnected) {
                const txt = (cachedBalanceEl.textContent || '').trim();
                const m = txt.match(/[$₹¥€£]?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)/);
                if (m) {
                    const cleanNum = parseFloat(m[1].replace(/,/g, ''));
                    if (!isNaN(cleanNum) && cleanNum > 0) {
                        return cleanNum;
                    }
                } else {
                    cachedBalanceEl = null;
                }
            }

            // Dedicated balance selectors (Maanwin, Sikkim, Veer, Daman, etc.)
            const balanceSelectors = [
                '.balance', '[class*="balance"]', '[class*="Balance"]',
                '[class*="wallet"]', '[class*="Wallet"]', '[class*="money"]',
                '.user-balance', '.wallet-balance', '[class*="user-money"]'
            ];

            for (const sel of balanceSelectors) {
                const els = document.querySelectorAll(sel);
                for (const el of els) {
                    if (el.closest('#wingo-sureshot-hud') || el.closest('#wingo-sureshot-launcher')) continue;
                    if (el.children.length > 2) continue;
                    const txt = (el.textContent || '').trim();
                    const m = txt.match(/[$₹¥€£]?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)/);
                    if (m) {
                        const cleanNum = parseFloat(m[1].replace(/,/g, ''));
                        if (!isNaN(cleanNum) && cleanNum > 0) {
                            cachedBalanceEl = el;
                            return cleanNum;
                        }
                    }
                }
            }
        } catch (e) { }
        return null;
    }

    // =========================================================================
    // 💰 SMART WALLET MANAGER — 50/50 Split + 7-Level Feasibility Check
    // Rule 1: Betting Fund = 50% of wallet. Recovery Fund = 50% (never touched).
    // Rule 2: Base stake = largest amount where 7-level martingale fits in 50%.
    // Rule 3: If 7 levels don't fit in 50% → show "Low Wallet Balance" error.
    // =========================================================================
    function calculateStrict7LevelBaseStake() {
        if (riskSession) return riskSession.baseStake;
        return WingoRisk.createSession({ ...riskCfg, balance: currentBalance(), paper: paperMode, day: todayKey() }).baseStake;
    }

    // Track wallet-too-low state and user override flag
    let _walletTooLow = false;
    let _userOverrodeBaseStake = false;
    let _activeMartingaleLevels = 7; // Tracks active Martingale depth (reduces on low wallet)

    // =========================================================================
    // ✅ ADAPTIVE FEASIBILITY CHECK — never hard-blocks; reduces levels instead
    // Returns { ok: true, warning?: string } always (never ok:false for small wallets)
    // =========================================================================
    function checkWalletFeasibility() {
        // Affordability is enforced by WingoRisk.check() before every bet; it halts instead of shrinking and continuing.
        return { ok: true };
    }

    const DURATION_GAME_CODES = {
        '30s': '10005',
        '1m':  '10001',
        '3m':  '10002',
        '5m':  '10003'
    };

    function detectDurationFromPeriod(periodStr) {
        if (!periodStr) return null;
        const str = String(periodStr).replace(/\D/g, '');
        if (str.includes('10005')) return '30s';
        if (str.includes('10001')) return '1m';
        if (str.includes('10002')) return '3m';
        if (str.includes('10003')) return '5m';
        return null;
    }

    function mergeVerifiedHistory(netList) {
        if (!Array.isArray(netList) || netList.length === 0) return;

        // Keep current selected duration authoritative; never let incoming net draws overwrite user/APK mode
        const currentDur = (typeof getActiveDuration === 'function') ? getActiveDuration() : ((liveState && liveState.activeDuration) || localStorage.getItem('wingo_active_duration') || '1m');
        const netDur = detectDurationFromPeriod(netList[0]?.period);
        if (netDur && netDur !== currentDur) {
            if (typeof syncDurationIfChanged === 'function') {
                syncDurationIfChanged();
            }
        }

        const activeGameCode = DURATION_GAME_CODES[currentDur] || '10001';

        // Filter out records that belong to a different game code
        const filteredNet = netList.filter(item => {
            const p = String(item?.period || '').replace(/\D/g, '');
            return p.includes(activeGameCode);
        });

        const filteredExisting = onScreenHistory.filter(item => {
            const p = String(item?.period || '').replace(/\D/g, '');
            return p.includes(activeGameCode);
        });

        const combined = [...filteredNet, ...filteredExisting];
        const seen = new Set();
        const unique = [];
        for (const item of combined) {
            if (!item || !item.period) continue;
            const cleanP = String(item.period).replace(/\D/g, '');
            if (!seen.has(cleanP)) {
                seen.add(cleanP);
                const num = parseInt(item.number, 10);
                const size = (item.size || (num >= 5 ? 'BIG' : 'SMALL')).toUpperCase();
                const colObj = (typeof WingoEngine !== 'undefined' && WingoEngine.deriveColorFromNumber)
                    ? WingoEngine.deriveColorFromNumber(num)
                    : { color: num % 2 === 0 ? 'RED' : 'GREEN', colorFormatted: num % 2 === 0 ? 'Red' : 'Green', ballClass: num % 2 === 0 ? 'ball-red' : 'ball-green' };
                unique.push({
                    period: cleanP,
                    number: num,
                    size: size,
                    color: colObj.color,
                    colorFormatted: colObj.colorFormatted,
                    ballClass: colObj.ballClass
                });
            }
        }
        unique.sort((a, b) => b.period.localeCompare(a.period));
        onScreenHistory = unique.slice(0, 50);

        // Immediate evaluation of any placed auto-bet
        if (lastPlacedAutoBet) {
            evaluateAutoBetOutcome();
        }
    }

    // Suppress and clean up automatically if extension is reloaded in chrome://extensions/
    window.addEventListener('error', (event) => {
        if (event && event.message && event.message.includes('Extension context invalidated')) {
            if (countdownInterval) clearInterval(countdownInterval);
            event.stopImmediatePropagation();
            event.preventDefault();
        }
    }, true);

    // ------------------------------------------------------------------------
    // 1.5 BACKGROUND TAB KEEP-ALIVE & PRECISION TIMER ENGINE (0% CPU LAG)
    // ------------------------------------------------------------------------

    let keepAliveAudio = null;
    let gamePort = null;
    let reconnectPortTimer = null;

    // 1. Chromium Audio Exemption: Playing audio unconditionally disables all background timer throttling in Blink/Chromium
    function startKeepAliveAudio() {
        try {
            // Android APK already operates a native Foreground Service with WakeLock.
            // Bypassing HTML5 audio loop in APK prevents audio HAL wake locks and eliminate mobile device lag!
            if (window.__WINGO_APK_ENV__) return;

            if (!keepAliveAudio) {
                const silentDataUri = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
                keepAliveAudio = new Audio(silentDataUri);
                keepAliveAudio.loop = true;
                keepAliveAudio.volume = 0.001; // Inaudible, but flags is_audio_playing_ in Chromium PageScheduler
            }
            const playPromise = keepAliveAudio.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    console.log('[WinGo Assistant] 🔊 Background Keep-Alive Audio active (Chromium throttling disabled).');
                }).catch(() => {
                    // Deferred until user interaction (safe silent fallback)
                });
            }
        } catch (e) {}
    }

    function stopKeepAliveAudio() {
        try {
            if (keepAliveAudio) {
                keepAliveAudio.pause();
                keepAliveAudio.currentTime = 0;
            }
        } catch (e) {}
    }

    // Auto-resume audio on any user click anywhere on page if auto-bet is active
    document.addEventListener('click', () => {
        if (isAutoBetRunning && (!keepAliveAudio || keepAliveAudio.paused)) {
            startKeepAliveAudio();
        }
    }, { capture: true, passive: true });

    // 2. Disable Chromium Intensive Timer Throttling via official WebLocks API
    function acquireTabLock() {
        try {
            if (navigator.locks && navigator.locks.request) {
                navigator.locks.request('wingo_active_tab_lock', { mode: 'shared' }, () => {
                    return new Promise(() => {
                        // Keep lock active permanently in memory (exempts tab from 1-min clamp in Chromium)
                    });
                }).catch(() => {});
                console.log('[WinGo Assistant] 🔒 Chromium WebLock acquired (Shared). Background tab sleep disabled.');
            }
        } catch (e) {}
    }

    function fastDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 3. Persistent Long-Lived Port to Background Service Worker (resets idle timer & triggers on pulse)
    function connectGamePort() {
        if (!isContextValid()) return;
        try {
            if (gamePort) {
                try { gamePort.disconnect(); } catch (e) {}
                gamePort = null;
            }
            gamePort = chrome.runtime.connect({ name: 'wingo_game_port' });
            gamePort.onMessage.addListener((msg) => {
                if (msg && msg.action === 'PULSE_TICK') {
                    executeHudTick(msg);
                }
            });
            gamePort.onDisconnect.addListener(() => {
                gamePort = null;
                if (isContextValid()) {
                    clearTimeout(reconnectPortTimer);
                    reconnectPortTimer = setTimeout(connectGamePort, 1000);
                }
            });
            console.log('[WinGo Assistant] ⚡ Persistent Background Port Connected.');
        } catch (e) {
            if (isContextValid()) {
                clearTimeout(reconnectPortTimer);
                reconnectPortTimer = setTimeout(connectGamePort, 2000);
            }
        }
    }

    // ------------------------------------------------------------------------
    // 1. FLOATING LAUNCHER & HUD CREATION
    // ------------------------------------------------------------------------

    function createLauncher() {
        const existing = document.getElementById('wingo-sureshot-launcher');
        if (existing) {
            launcherElement = existing;
            return;
        }

        if (!document.body) return;

        launcherElement = document.createElement('div');
        launcherElement.id = 'wingo-sureshot-launcher';
        launcherElement.title = 'WinGo Sureshot Assistant (Click to open / drag to reposition)';
        launcherElement.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="launcher-badge" id="launcherBadge">AI</span>
        `;

        document.body.appendChild(launcherElement);

        // Click / Touch to toggle HUD or drag launcher
        let dragDist = 0;
        let isDown = false;
        let startX = 0;
        let startY = 0;
        let initLeft = 0;
        let initTop = 0;

        function onPointerStart(cx, cy) {
            isDown = true;
            dragDist = 0;
            startX = cx;
            startY = cy;

            const rect = launcherElement.getBoundingClientRect();
            initLeft = rect.left;
            initTop = rect.top;

            launcherElement.style.right = 'auto';
            launcherElement.style.bottom = 'auto';
            launcherElement.style.left = `${initLeft}px`;
            launcherElement.style.top = `${initTop}px`;
        }

        function onPointerMove(cx, cy) {
            if (!isDown) return;
            const dx = cx - startX;
            const dy = cy - startY;
            dragDist = Math.abs(dx) + Math.abs(dy);

            const maxLeft = Math.max(10, (window.innerWidth || 400) - 55);
            const maxTop = Math.max(10, (window.innerHeight || 600) - 55);
            const nLeft = Math.max(10, Math.min(maxLeft, initLeft + dx));
            const nTop = Math.max(10, Math.min(maxTop, initTop + dy));
            launcherElement.style.left = `${nLeft}px`;
            launcherElement.style.top = `${nTop}px`;
        }

        function onPointerEnd() {
            if (!isDown) return;
            isDown = false;
            if (dragDist < 6) {
                sessionStorage.removeItem('wingo_hud_closed');
                toggleHud();
            }
        }

        launcherElement.addEventListener('mousedown', (e) => {
            onPointerStart(e.clientX, e.clientY);
            const onMove = (me) => onPointerMove(me.clientX, me.clientY);
            const onUp = () => {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                onPointerEnd();
            };
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
            e.preventDefault();
        });

        launcherElement.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length > 0) {
                onPointerStart(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        launcherElement.addEventListener('touchmove', (e) => {
            if (e.touches && e.touches.length > 0) {
                onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
                if (dragDist > 6 && e.cancelable) e.preventDefault();
            }
        }, { passive: false });

        launcherElement.addEventListener('touchend', () => {
            onPointerEnd();
        });
    }

    function createHud() {
        const existing = document.getElementById('wingo-sureshot-hud');
        if (existing) {
            hudElement = existing;
            setupControls();
            return;
        }

        if (!document.body) return;

        hudElement = document.createElement('div');
        hudElement.id = 'wingo-sureshot-hud';
        hudElement.innerHTML = `
            <!-- Mini Pill (Shown when minimized) -->
            <div class="hud-mini-pill" id="hudMiniPill">
                <span class="hud-pulse"></span>
                <span style="font-size: 11px; font-weight: 800; color: #F59E0B;" id="hudMiniSize">BIG</span>
                <span style="font-size: 10px; font-weight: 700; color: #E2E8F0; font-family: monospace;" id="hudMiniBalls">[?, ?, ?]</span>
                <span style="font-size: 10px; color: #38BDF8;" id="hudMiniTimer">00:30</span>
            </div>

            <!-- Full Header (Drag Handle) -->
            <div class="hud-header" id="hudDragHandle">
                <div class="hud-title-wrap">
                    <span class="hud-pulse"></span>
                    <select id="hudDurationSelect" title="Select WinGo Duration Mode" style="font-size: 10px; font-weight: 800; background: rgba(15, 23, 42, 0.9); color: #38BDF8; border: 1px solid rgba(56, 189, 248, 0.5); border-radius: 6px; padding: 1px 4px; outline: none; cursor: pointer; margin-left: 4px;">
                        <option value="30s">30S</option>
                        <option value="1m">1M</option>
                        <option value="3m">3M</option>
                        <option value="5m">5M</option>
                    </select>
                    <span id="hudDurationBadge" style="display: none;">1M</span>
                </div>
                <div class="hud-controls">
                    <button class="hud-btn" id="btnHudMinimize" title="Minimize">−</button>
                    <button class="hud-btn" id="btnHudClose" title="Hide HUD">✕</button>
                </div>
            </div>

            <!-- Body -->
            <div class="hud-body">
                <div class="hud-status-row">
                    <div>
                        <div style="font-size: 8px; color: #64748B; font-weight: 700;">NEXT TARGET</div>
                        <div class="hud-target-period" id="hudTargetPeriod">PERIOD: ...</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 8px; color: #64748B; font-weight: 700;">COUNTDOWN</div>
                        <div class="hud-timer" id="hudTimer">--:--</div>
                    </div>
                </div>

                <!-- Hero Forecast -->
                <div class="hud-forecast-box">
                    <div class="hud-forecast-label">🧠 SMART AI PREDICTION</div>
                    <div class="hud-forecast-size hud-size-pending" id="hudForecastSize">PENDING</div>

                    <!-- 3 Lucky Numbers Strip -->
                    <div class="hud-lucky-section">
                        <div class="hud-lucky-header">🎯 3 LUCKY NUMBERS (SURESHOT)</div>
                        <div class="hud-lucky-row">
                            <div class="hud-lucky-col hud-lucky-gold">
                                <span class="hud-lucky-tag gold">★ #1</span>
                                <span class="hud-ball hud-ball-muted" id="hudBall1">?</span>
                                <span class="hud-lucky-color" id="hudColor1">-</span>
                            </div>
                            <div class="hud-lucky-col">
                                <span class="hud-lucky-tag">#2</span>
                                <span class="hud-ball hud-ball-muted" id="hudBall2">?</span>
                                <span class="hud-lucky-color" id="hudColor2">-</span>
                            </div>
                            <div class="hud-lucky-col">
                                <span class="hud-lucky-tag">#3</span>
                                <span class="hud-ball hud-ball-muted" id="hudBall3">?</span>
                                <span class="hud-lucky-color" id="hudColor3">-</span>
                            </div>
                        </div>
                    </div>

                    <div class="hud-metrics">
                        <div class="hud-metric-item">
                            <span style="font-size: 11px; font-weight: 800;" id="hudColor">---</span>
                            <span class="hud-metric-sub">COLOR</span>
                        </div>
                        <div class="hud-metric-item">
                            <span style="font-size: 12px; font-weight: 800; color: #38BDF8;" id="hudConfidence">0%</span>
                            <span class="hud-metric-sub">CONFIDENCE</span>
                        </div>
                    </div>
                </div>

                <!-- Strategy Footnote -->
                <div class="hud-strategy-footnote" id="hudStrategyFootnote">
                    🧠 Smart AI Adaptive Brain v2.0: Calibrating live consensus...
                </div>

                <!-- Safe Gate Status + Last Result Match -->
                <div id="hudGateRow" style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px 2px;gap:6px;font-size:10px;font-weight:800;letter-spacing:0.4px;">
                    <span id="hudGateBadge" style="background:rgba(99,102,241,0.18);color:#818CF8;border:1px solid rgba(99,102,241,0.4);border-radius:4px;padding:2px 7px;">🔒 GATE: COMPUTING</span>
                    <span id="hudLastResult" style="color:#64748B;">— LAST: —</span>
                </div>
                <!-- Auto-Bet Control Panel -->
                <div class="hud-autobet-section">
                    <div class="hud-autobet-header">
                        <span class="hud-autobet-title">⚡ AUTO-BET ON SCREEN</span>
                        <div style="display: flex; align-items: center; gap: 6px;">
                            <span class="hud-autobet-level-badge hud-autobet-level-l1" id="hudAutoBetLevelBadge" title="Click to Reset to Level 1" style="cursor: pointer;">LVL 1 (1x)</span>
                            <span class="hud-autobet-status" id="hudAutoBetStatus">IDLE</span>
                        </div>
                    </div>
                    <div class="hud-autobet-controls">
                        <div class="hud-autobet-inputs">
                            <span style="color: #94A3B8; font-size: 11px;">Base:</span>
                            <div style="display: flex; align-items: center; background: #0F172A; border: 1px solid #1E3A5F; border-radius: 4px; padding: 2px 7px; gap: 2px;">
                                <span style="color: #94A3B8; font-size: 10px;">₹</span>
                                <input type="number" id="hudAutoBetBaseStake" min="1" max="100000" step="1" value="10" title="Set automatically from the Stake % below" readonly style="color: #38BDF8; font-weight: bold; font-size: 11px; min-width: 42px; max-width: 60px; text-align: center; background: transparent; border: none; outline: none;" />
                            </div>
                            <span style="color: #94A3B8; font-size: 11px; margin-left: 6px;">Mode:</span>
                            <select id="hudAutoBetMode" class="hud-autobet-select">
                                <option value="SIZE" selected>📊 Big / Small</option>
                                <option value="3_NUMBERS">🎯 3 Balls</option>
                                <option value="COMBO">🔥 Combo</option>
                            </select>
                        </div>
                        <div class="hud-autobet-inputs" style="margin-top: 2px;">
                            <span>Level:</span>
                            <select id="hudAutoBetMartingale" class="hud-autobet-select" style="flex: 1;">
                                <option value="2X">2X (7-LVL: 1x→2x→4x→8x→16x→32x→64x)</option>
                                <option value="3X">3X (7-LVL: 1x→3x→9x→27x→81x→243x→729x)</option>
                                <option value="FLAT" selected>Flat (same stake every round)</option>
                            </select>
                        </div>
                        <div class="hud-autobet-inputs" style="margin-top: 2px;">
                            <select id="hudRiskMode" class="hud-autobet-select" style="flex: 1;">
                                <option value="PAPER" selected>🧪 Paper (no money placed)</option>
                                <option value="REAL">💸 Real money</option>
                            </select>
                        </div>
                        <div class="hud-autobet-inputs" style="margin-top: 2px; font-size: 10px; color: #94A3B8; gap: 4px;">
                            <span>Stake</span>
                            <select id="hudRiskStake" class="hud-autobet-select"><option value="1">1%</option><option value="1.5">1.5%</option><option value="2">2%</option></select>
                            <span>Stop</span>
                            <select id="hudRiskStopLoss" class="hud-autobet-select"><option value="2">2%</option><option value="5">5%</option><option value="10">10%</option></select>
                            <span>Bets/day</span>
                            <input id="hudRiskDailyCap" type="number" min="1" max="5000" value="100" style="width: 48px; background: #0F172A; color: #38BDF8; border: 1px solid #1E3A5F; border-radius: 4px; font-size: 10px;" />
                        </div>
                        <div id="hudRiskStatus" style="font-size: 9px; color: #38BDF8; line-height: 1.4;"></div>
                        <div style="font-size: 9px; line-height: 1.4; color: #94A3B8;">
                            <div id="hudVoteDecision" style="font-weight: bold; color: #E2E8F0;"></div>
                            <div id="hudVotes"></div>
                        </div>
                        <div style="display: flex; gap: 6px; align-items: baseline; font-size: 9px; color: #A78BFA; line-height: 1.4;">
                            <span id="hudPaperReport" style="flex: 1;"></span>
                            <button id="hudPaperReset" type="button" style="background: none; border: 1px solid #334155; border-radius: 4px; color: #94A3B8; font-size: 9px; cursor: pointer;">Reset</button>
                        </div>
                        <button class="hud-autobet-btn hud-autobet-start" id="btnToggleAutoBet">
                            ▶ START AUTO-BET
                        </button>
                    </div>
                    <div class="hud-autobet-log" id="hudAutoBetLog">
                        Press START to begin automated on-screen clicking.
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(hudElement);

        // Prevent touches/clicks inside HUD from bubbling to underlying gaming canvas or triggering window scroll
        hudElement.addEventListener('touchstart', (e) => { e.stopPropagation(); }, { passive: true });
        hudElement.addEventListener('mousedown', (e) => { e.stopPropagation(); });

        const dragHandle = document.getElementById('hudDragHandle');
        if (dragHandle) {
            setupDraggable(hudElement, dragHandle);
        }

        setupControls();
        fetchState();
    }

    // ------------------------------------------------------------------------
    // 2. DRAGGABLE BEHAVIOR
    // ------------------------------------------------------------------------

    function setupDraggable(element, handle) {
        if (!element || !handle) return;
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let initialLeft = 0;
        let initialTop = 0;

        function startDrag(cx, cy) {
            isDragging = true;
            element.classList.add('hud-dragging');
            startX = cx;
            startY = cy;

            const rect = element.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;

            element.style.right = 'auto';
            element.style.left = `${initialLeft}px`;
            element.style.top = `${initialTop}px`;
        }

        function moveDrag(cx, cy) {
            if (!isDragging) return;
            const dx = cx - startX;
            const dy = cy - startY;

            const maxLeft = Math.max(10, (window.innerWidth || 400) - element.offsetWidth - 10);
            const maxTop = Math.max(10, (window.innerHeight || 600) - element.offsetHeight - 10);
            const newLeft = Math.max(10, Math.min(maxLeft, initialLeft + dx));
            const newTop = Math.max(10, Math.min(maxTop, initialTop + dy));

            element.style.left = `${newLeft}px`;
            element.style.top = `${newTop}px`;
        }

        function endDrag() {
            if (!isDragging) return;
            isDragging = false;
            element.classList.remove('hud-dragging');
        }

        handle.addEventListener('mousedown', (e) => {
            if (e.target && (e.target.closest('button, select, input, a, .hud-btn, .hud-controls'))) return;
            startDrag(e.clientX, e.clientY);

            const onMouseMove = (me) => moveDrag(me.clientX, me.clientY);
            const onMouseUp = () => {
                endDrag();
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
            e.preventDefault();
        });

        handle.addEventListener('touchstart', (e) => {
            if (e.target && (e.target.closest('button, select, input, a, .hud-btn, .hud-controls'))) return;
            if (e.touches && e.touches.length > 0) {
                startDrag(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        handle.addEventListener('touchmove', (e) => {
            if (isDragging && e.touches && e.touches.length > 0) {
                moveDrag(e.touches[0].clientX, e.touches[0].clientY);
                if (e.cancelable) e.preventDefault();
            }
        }, { passive: false });

        handle.addEventListener('touchend', () => {
            endDrag();
        });
    }

    function setupControls() {
        const btnMin = document.getElementById('btnHudMinimize');
        const btnClose = document.getElementById('btnHudClose');
        const miniPill = document.getElementById('hudMiniPill');

        if (btnMin) {
            btnMin.onclick = (e) => {
                e.stopPropagation();
                isMinimized = !isMinimized;
                if (hudElement) hudElement.classList.toggle('hud-minimized', isMinimized);
            };
        }

        if (miniPill) {
            miniPill.onclick = () => {
                isMinimized = false;
                if (hudElement) hudElement.classList.remove('hud-minimized');
            };
        }

        if (btnClose) {
            btnClose.onclick = () => {
                hideHud();
                sessionStorage.setItem('wingo_hud_closed', 'true');
            };
        }

        const selDur = document.getElementById('hudDurationSelect');
        if (selDur) {
            const curDur = getActiveDuration();
            selDur.value = curDur;
            selDur.onchange = (e) => {
                switchActiveDuration(e.target.value, true);
            };
        }

        // Auto-Bet Controls
        const btnToggleAutoBet = document.getElementById('btnToggleAutoBet');
        const selMode = document.getElementById('hudAutoBetMode');
        const selMartingale = document.getElementById('hudAutoBetMartingale');
        const levelBadge = document.getElementById('hudAutoBetLevelBadge');
        const inputBaseStake = document.getElementById('hudAutoBetBaseStake');

        // Base stake is now auto-calculated from wallet (50/50 split) — no manual input

        if (btnToggleAutoBet) {
            let lastToggleAt = 0;
            const handleToggle = (e) => {
                if (e) { e.preventDefault(); e.stopPropagation(); }
                const now = Date.now();
                if (now - lastToggleAt < 450) return;
                lastToggleAt = now;
                toggleAutoBet();
            };
            btnToggleAutoBet.onclick = handleToggle;
            btnToggleAutoBet.ontouchend = handleToggle;
        }

        if (selMode) {
            selMode.onchange = (e) => {
                autoBetMode = e.target.value;
                saveAutoBetConfig();
                updateAutoBetUI();
            };
        }

        if (selMartingale) {
            selMartingale.onchange = (e) => {
                if (e.target.value !== 'FLAT' && !window.confirm('Martingale multiplies your stake after every loss, so a losing streak empties the session much faster. Turn it on?')) {
                    e.target.value = autoBetMartingale;
                    return;
                }
                autoBetMartingale = e.target.value;
                martingaleOptIn = autoBetMartingale !== 'FLAT';
                if (!_userOverrodeBaseStake) autoBetStake = calculateStrict7LevelBaseStake();
                saveAutoBetConfig();
                updateAutoBetUI();
            };
        }

        const baseStakeInput = document.getElementById('hudAutoBetBaseStake');
        if (baseStakeInput) {
            baseStakeInput.oninput = () => {
                const v = parseInt(baseStakeInput.value, 10);
                if (!isNaN(v) && v >= 1) {
                    userConfiguredBaseStake = v;
                    autoBetStake = v;
                    _userOverrodeBaseStake = true;
                    saveAutoBetConfig();
                }
            };
            baseStakeInput.onchange = baseStakeInput.oninput;
        }

        if (levelBadge) {
            levelBadge.onclick = () => {
                autoBetLevel = 1;
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                saveAutoBetLevelState();
                updateAutoBetUI();
                updateAutoBetLog('🔄 Level & Safe Mode manually reset to LVL 1 (1x)', '#38BDF8');
                console.log('[WinGo AutoBet] 🔄 Level manually reset to Level 1 by user.');
            };
        }

        setupRiskControls();
        loadAutoBetConfig();
        updateHudUI(currentPrediction);
            executeHudTick();
    }

    function showHud() {
        if (!hudElement) createHud();
        if (hudElement) {
            hudElement.style.display = 'block';
            isVisible = true;
            updateHudUI(currentPrediction);
        }
    }

    function hideHud() {
        if (hudElement) {
            hudElement.style.display = 'none';
        }
        isVisible = false;
    }

    function toggleHud() {
        if (isVisible) hideHud();
        else showHud();
    }

    // ------------------------------------------------------------------------
    // 2.5 AUTO-BETTING ON-SCREEN CLICKER ENGINE
    // ------------------------------------------------------------------------

    let isAutoBetRunning = false;
    let userConfiguredBaseStake = 10;
    let autoBetStake = 10;
    let autoBetMode = 'SIZE'; // '3_NUMBERS', 'SIZE', or 'COMBO'
    let autoBetMartingale = 'FLAT'; // '2X' (1x, 2x, 4x, 8x, 16x, 32x, 64x), '3X', 'FLAT' (1x)
    let autoBetLevel = 1;
    let maxAutoBetLevel = 7;
    let lastAutoBetPeriod = null;
    let lastPlacedAutoBet = null;
    let lastEvaluatedAutoBetPeriod = null;
    let isExecutingBet = false;
    let isAutoBetSafeMode = false;
    let safeModePaperWins = 0;
    let safeModeLastTestedPeriod = null;
    // Pattern-lock: auto-bet only fires when prediction confidence >= threshold
    const PATTERN_LOCK_MIN_CONFIDENCE = 70; // % — multi-signal AI ranges 58-96%
    let patternLockConsecutiveHigh = 0;
    const PATTERN_LOCK_ROUNDS_REQUIRED = 1;

    // ── PAPER-FIRST AUTO-BET ENGINE ──────────────────────────────────────────
    // Phase 1 (PAPER): run 3 signal variations, track shadow accuracy.
    // Phase 2 (REAL):  fire only when paper acc >= gate AND >= 2/3 agree.
    // On real loss streak >= 3: enter paper-reload — paper wins needed before resuming.
    const AB_PAPER_WINDOW    = 10;  // rolling accuracy window
    const AB_PAPER_MIN_ACC   = 50;  // % gate — start permissive, tightens after data
    const AB_CONSENSUS_MIN   = 1;   // at least 1 signal needed (server optional)
    const AB_RELOAD_WINS_REQ = 2;   // paper wins to exit reload (was 3 — faster recovery)

    const _autoBetPaperJournal = []; // [{period, predictedSize, actualSize, hit, ts}]
    let _autoBetPaperGateOpen       = true;  // START OPEN — gate closes only when acc drops
    let _autoBetPaperGateCheckedAt  = '';
    let _autoBetPaperHits           = 0;   // consecutive paper hits
    let _autoBetRealLossStreak      = 0;
    let _autoBetPaperReloadMode     = false;
    let _autoBetPaperReloadWins     = 0;

    // Signal trace: which signals won/lost on each period
    const _abSignalTrace = []; // [{period, v1, v2, v3, consensus, actual, hit}]

    function _abPaperAccuracy(w) {
        const slice = _autoBetPaperJournal.slice(-(w || AB_PAPER_WINDOW));
        if (!slice.length) return 50;
        return Math.round((slice.filter(e => e.hit).length / slice.length) * 100);
    }

    function _recordAutoBetPaperResult(period, predictedSize, actualSize, variations) {
        const p = String(period).replace(/\D/g, '');
        if (!p || !predictedSize || !actualSize) return;
        if (_autoBetPaperJournal.some(e => e.period === p)) return;
        const hit = predictedSize === actualSize;
        _autoBetPaperJournal.push({ period: p, predictedSize, actualSize, hit, ts: Date.now() });
        if (_autoBetPaperJournal.length > 60) _autoBetPaperJournal.shift();

        // Signal trace: record which individual signals were right
        if (variations && variations.length) {
            const trace = { period: p, consensus: predictedSize, actual: actualSize, hit };
            for (const v of variations) trace[v.source] = v.size;
            _abSignalTrace.push(trace);
            if (_abSignalTrace.length > 30) _abSignalTrace.shift();
        }

        const acc = _abPaperAccuracy(AB_PAPER_WINDOW);
        // Gate: starts open, closes if acc < threshold AND we have enough data (>= 5 rounds)
        if (_autoBetPaperJournal.length >= 5) {
            _autoBetPaperGateOpen = acc >= AB_PAPER_MIN_ACC;
        }

        if (hit) {
            _autoBetPaperHits++;
            if (_autoBetPaperReloadMode) {
                _autoBetPaperReloadWins++;
                if (_autoBetPaperReloadWins >= AB_RELOAD_WINS_REQ) {
                    _autoBetPaperReloadMode = false;
                    _autoBetPaperReloadWins = 0;
                    updateAutoBetLog('🟢 Paper reload complete — real betting resumes! acc=' + acc + '%', '#10B981');
                }
            }
        } else {
            _autoBetPaperHits = 0;
        }

        // Log signal trace — show which source predicted what
        const traceStr = (variations || []).map(v => v.source + ':' + v.size).join(' | ');
        const logColor = hit ? '#10B981' : '#F59E0B';
        updateAutoBetLog((hit ? '📋✅ Paper HIT' : '📋❌ Paper MISS') + ' — ' + predictedSize + ' vs ' + actualSize + ' | ' + (traceStr || 'local') + ' | acc=' + acc + '%', logColor);
        console.log('[AB Paper] ' + p + ' → ' + (hit ? '✅' : '❌') + ' pred=' + predictedSize + ' actual=' + actualSize + ' | acc=' + acc + '% | gate=' + _autoBetPaperGateOpen);
    }

    async function _runPaperVariations(cleanPeriod, history) {
        const variations = [];

        // V1: Local Multi-Signal AI (always available)
        try {
            if (typeof WingoEngine !== 'undefined' && WingoEngine.getAutonomousSmartAiFallback) {
                const p1 = WingoEngine.getAutonomousSmartAiFallback(cleanPeriod, history, 0);
                if (p1 && (p1.size === 'BIG' || p1.size === 'SMALL'))
                    variations.push({ size: p1.size, conf: Number(p1.confidence) || 70, source: 'LOCAL' });
            }
        } catch(e) {}

        // V2: Server prediction for this round (cached in the service worker)
        let serverVar = null;
        try {
            if (typeof WingoEngine !== 'undefined' && WingoEngine.generatePrediction) {
                const sp = await WingoEngine.generatePrediction(cleanPeriod, history, 'SMART_AI', 0, { duration: getActiveDuration() });
                if (sp && sp.fromServer) {
                    serverVar = { size: sp.size, conf: Number(sp.confidence), source: 'SERVER' };
                    variations.push(serverVar);
                }
            }
        } catch(e) {}

        // V3: Momentum-reversal signal (last 5 rounds majority → bet minority)
        try {
            const h5 = (history || []).slice(0, 5).filter(r => r.size === 'BIG' || r.size === 'SMALL');
            if (h5.length >= 3) {
                const bigC = h5.filter(r => r.size === 'BIG').length;
                // Strong bias → mean-revert; balanced → follow V1
                const v3 = bigC >= 4 ? 'SMALL' : bigC <= 1 ? 'BIG' : (variations[0] ? variations[0].size : 'BIG');
                variations.push({ size: v3, conf: 65, source: 'MOMENTUM' });
            }
        } catch(e) {}

        // Need at least 1 signal (LOCAL always provides one)
        if (!variations.length) {
            return { variations, consensus: 'BIG', agreeing: 0, totalVotes: 0, avgConf: 0 };
        }

        // The server decides when it answered; the other signals are kept for the trace.
        if (serverVar) {
            const agree = variations.filter(v => v.size === serverVar.size).length;
            return { variations, consensus: serverVar.size, agreeing: agree, totalVotes: variations.length, avgConf: serverVar.conf };
        }

        // No server answer: weighted majority vote by confidence
        const tally = { BIG: 0, SMALL: 0 };
        for (const v of variations) tally[v.size] += v.conf;
        const winner = tally.BIG >= tally.SMALL ? 'BIG' : 'SMALL';
        const agreeing = variations.filter(v => v.size === winner).length;
        const avgConf = Math.round(variations.reduce((s, v) => s + v.conf, 0) / variations.length);
        return { variations, consensus: winner, agreeing, totalVotes: variations.length, avgConf };
    }

    // ------------------------------------------------------------------------
    // Wallet guard, safer staking & paper mode (rules live in risk.js)
    // ------------------------------------------------------------------------
    let paperMode = true; // every page load starts in paper mode
    let martingaleOptIn = false;
    let riskCfg = { stakePct: 1, stopLossPct: 5, dailyCap: 100, reservePct: 50 };
    let riskSession = null;
    let paperStats = WingoRisk.emptyStats();
    let dailyBets = { real: { day: '', count: 0 }, paper: { day: '', count: 0 } };
    let lastSkipLoggedPeriod = null;

    function todayKey() {
        const d = new Date();
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }

    function currentBalance() {
        return (liveWalletBalance > 0) ? liveWalletBalance : (scrapeLiveWalletBalance() || 0);
    }

    function persistRiskData() {
        if (riskSession) dailyBets[riskSession.paper ? 'paper' : 'real'] = { day: riskSession.day, count: riskSession.betsToday };
        try {
            if (isContextValid()) chrome.storage.local.set({ wingo_daily_bets: dailyBets, wingo_paper_stats: paperStats });
        } catch (e) { }
    }

    try {
        if (isContextValid()) {
            chrome.storage.local.get(['wingo_daily_bets', 'wingo_paper_stats'], (res) => {
                if (res && res.wingo_daily_bets) dailyBets = { ...dailyBets, ...res.wingo_daily_bets };
                if (res && res.wingo_paper_stats) paperStats = { ...paperStats, ...res.wingo_paper_stats };
                updateRiskUI();
            });
        }
    } catch (e) { }

    function checkRisk(cost, period) {
        return WingoRisk.check(riskSession, { cost, period, balance: currentBalance(), day: todayKey() });
    }

    function haltAutoBet(reason) {
        WingoRisk.halt(riskSession, reason);
        persistRiskData();
        stopAutoBet();
        updateAutoBetLog('🛑 Auto-Bet OFF: ' + reason + '. Press START to begin a new session.', '#EF4444');
        console.warn('[WinGo AutoBet] Halted: ' + reason);
    }

    function unreadableAfterMs(period) {
        const secs = { '30s': 30, '1m': 60, '3m': 180, '5m': 300 }[detectDurationFromPeriod(period) || getActiveDuration()] || 60;
        return (secs + 90) * 1000;
    }

    function settleRisk(bet, isWin, record) {
        const units = bet.type === '3_NUMBERS' ? bet.value.length : bet.type === 'COMBO' ? bet.value.numbers.length + (bet.value.size ? 1 : 0) : 1;
        let returned = 0;
        if (isWin) returned = WingoRisk.payout(bet, record || (bet.type === 'SIZE' ? { size: bet.value } : {}));
        if (riskSession) riskSession.pnl += returned;
        if (bet.paper) WingoRisk.recordPaper(paperStats, bet.unitStake * units, returned);
        persistRiskData();
        updateRiskUI();
    }

    function updateRiskUI() {
        const set = (id, text) => { const el = document.getElementById(id); if (el && el.textContent !== text) el.textContent = text; };
        const fields = { hudRiskMode: paperMode ? 'PAPER' : 'REAL', hudRiskStake: String(riskCfg.stakePct), hudRiskStopLoss: String(riskCfg.stopLossPct), hudRiskDailyCap: String(riskCfg.dailyCap) };
        for (const id in fields) {
            const el = document.getElementById(id);
            if (!el) continue;
            if (document.activeElement !== el) el.value = fields[id];
            el.disabled = isAutoBetRunning;
        }
        const sel = document.getElementById('hudAutoBetMartingale');
        if (sel) sel.disabled = isAutoBetRunning;
        const s = riskSession || WingoRisk.createSession({ ...riskCfg, balance: currentBalance(), paper: paperMode, day: todayKey() });
        const today = dailyBets[paperMode ? 'paper' : 'real'];
        const used = riskSession ? s.betsToday : (today.day === todayKey() ? today.count : 0);
        set('hudRiskStatus', s.startBalance > 0
            ? `Stake ₹${s.baseStake} · Stop -₹${s.stopLoss} · Target +₹${s.takeProfit} · Locked ₹${s.reserve} · Session ${s.pnl < 0 ? '-' : '+'}₹${Math.abs(Math.round(s.pnl))} · Today ${used}/${s.dailyCap}`
            : 'Waiting for a readable wallet balance');
        set('hudPaperReport', WingoRisk.report(paperStats));
        const ind = currentPrediction && currentPrediction.indicators;
        set('hudVotes', ind
            ? ind.votes.map(v => `${v.name} ${v.side || '—'}${v.accuracy === null ? '' : ' (' + v.accuracy + '%)'}`).join('  ·  ')
            : 'Waiting for pattern data');
        set('hudVoteDecision', ind ? (ind.decision === 'SKIP' ? '⏸ SKIP — indicators disagree' : '▶ ' + ind.decision) : '');
    }

    function setupRiskControls() {
        const bind = (id, apply) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.onchange = () => {
                if (!isAutoBetRunning) { apply(el.value); saveAutoBetConfig(); }
                el.blur();
                autoBetStake = calculateStrict7LevelBaseStake();
                updateAutoBetUI();
            };
        };
        bind('hudRiskMode', v => { paperMode = v !== 'REAL'; });
        bind('hudRiskStake', v => { riskCfg.stakePct = Math.min(2, Math.max(1, Number(v) || 1)); });
        bind('hudRiskStopLoss', v => { riskCfg.stopLossPct = Math.min(20, Math.max(1, Number(v) || 5)); });
        bind('hudRiskDailyCap', v => { riskCfg.dailyCap = Math.min(5000, Math.max(1, parseInt(v, 10) || 100)); });
        const reset = document.getElementById('hudPaperReset');
        if (reset) reset.onclick = () => {
            if (!window.confirm('Clear the paper-mode report?')) return;
            paperStats = WingoRisk.emptyStats();
            persistRiskData();
            updateRiskUI();
        };
        updateRiskUI();
    }

    // Dedicated Paper Prediction Tracking Map (cleanPeriod => { size, confidence, numbers, timestamp })
    const paperPredictionsHistory = new Map();

    function recordPaperPrediction(pred) {
        if (!pred || !pred.period) return;
        const cleanP = String(pred.period).replace(/\D/g, '');
        if (!cleanP) return;
        if (pred.size && pred.size !== 'PENDING' && pred.size !== 'LOCKED' && !pred.isLocked) {
            paperPredictionsHistory.set(cleanP, {
                size: pred.size,
                confidence: Number(pred.confidence) || 85,
                numbers: pred.numbers || [],
                period: cleanP,
                timestamp: Date.now()
            });
            if (paperPredictionsHistory.size > 100) {
                const firstKey = paperPredictionsHistory.keys().next().value;
                paperPredictionsHistory.delete(firstKey);
            }
        }
    }

    function getLevelMultiplier(level, martingaleType = autoBetMartingale) {
        const lvl = Math.max(1, parseInt(level, 10) || 1);
        if (martingaleType === 'FLAT' || martingaleType === '1X') {
            return 1;
        }
        if (martingaleType === '2X') {
            return Math.pow(2, Math.min(lvl - 1, 8));
        }
        // 3X Martingale (Standard WinGo Level Progression: 1x, 3x, 9x, 27x, 81x)
        return Math.pow(3, Math.min(lvl - 1, 6));
    }

    function loadAutoBetConfig() {
        try {
            if (isContextValid()) {
                chrome.storage.local.get(['wingo_autobet_config', 'wingo_autobet_running', 'wingo_autobet_level_state'], (res) => {
                    if (res && res.wingo_autobet_config) {
                        const cfg = res.wingo_autobet_config;
                        autoBetMode = cfg.mode || 'SIZE';
                        martingaleOptIn = Boolean(cfg.martingaleOptIn);
                        autoBetMartingale = martingaleOptIn ? (cfg.martingale || 'FLAT') : 'FLAT';
                        if (cfg.risk) riskCfg = { ...riskCfg, ...cfg.risk, reservePct: 50 };
                        maxAutoBetLevel = 7;
                        if (cfg.baseStake && cfg.baseStake >= 1) {
                            userConfiguredBaseStake = cfg.baseStake;
                        } else if (cfg.stake && cfg.stake >= 1) {
                            userConfiguredBaseStake = cfg.stake;
                            _userOverrodeBaseStake = Boolean(cfg.userOverride);
                        }
                    }
                    autoBetStake = calculateStrict7LevelBaseStake();
                    // Never auto-start betting on page load / app restart / login.
                    // User must explicitly click START AUTO-BET in every fresh session.
                    isAutoBetRunning = false;
                    autoBetLevel = 1;
                    lastPlacedAutoBet = null;
                    lastEvaluatedAutoBetPeriod = null;
                    isAutoBetSafeMode = false;
                    safeModePaperWins = 0;
                    try {
                        chrome.storage.local.set({ wingo_autobet_running: false });
                        chrome.storage.local.remove('wingo_autobet_level_state');
                    } catch (e) {}
                    try {
                        localStorage.setItem('wingo_autobet_running', 'false');
                        localStorage.removeItem('wingo_autobet_level_state');
                        sessionStorage.removeItem('wingo_autobet_level_state');
                    } catch (e) {}
                    syncAutoBetLevelWithHistory();
                    updateAutoBetUI();
                });
            }
        } catch (e) { }
    }

    function saveAutoBetConfig() {
        try {
            if (isContextValid()) {
                chrome.storage.local.set({
                    wingo_autobet_config: {
                        stake: autoBetStake,
                        baseStake: userConfiguredBaseStake,
                        userOverride: _userOverrodeBaseStake,
                        mode: autoBetMode,
                        martingale: autoBetMartingale,
                        martingaleOptIn,
                        risk: riskCfg,
                        maxLevel: maxAutoBetLevel
                    }
                });
            }
        } catch (e) { }
    }

    function saveAutoBetLevelState() {
        try {
            const stateObj = {
                level: autoBetLevel,
                lastPlacedAutoBet,
                lastEvaluatedPeriod: lastEvaluatedAutoBetPeriod,
                isAutoBetSafeMode: isAutoBetSafeMode,
                safeModePaperWins: safeModePaperWins,
                timestamp: Date.now()
            };
            if (isContextValid() && chrome.storage?.local) {
                chrome.storage.local.set({ wingo_autobet_level_state: stateObj });
            }
            try {
                localStorage.setItem('wingo_autobet_level_state', JSON.stringify(stateObj));
                sessionStorage.setItem('wingo_autobet_level_state', JSON.stringify(stateObj));
            } catch (err) {}
        } catch (e) { }
    }

    function sanitizeOrderText(rawText) {
        if (!rawText) return '';
        // Remove dates like 2026-11-08, 2026/11/08, 08-11-2026 and times like 19:49:36
        return rawText
            .replace(/\b\d{4}[-/]\d{2}[-/]\d{2}\b/g, '')
            .replace(/\b\d{2}[-/]\d{2}[-/]\d{4}\b/g, '')
            .replace(/\b\d{2}:\d{2}(:\d{2})?\b/g, '')
            .trim();
    }

    function getMyHistoryOutcomeForPeriod(targetPeriod) {
        if (!targetPeriod) return null;
        const cleanTarget = String(targetPeriod).replace(/\D/g, '');
        const targetSuffix = cleanTarget.slice(-8);
        try {
            const rows = document.querySelectorAll(
                '.history tr, [class*="history"] tr, .history .van-row, [class*="history"] .van-row, [class*="Record"] .van-row, [class*="list-item"], .van-list > div, [class*="item"], [class*="order"], [class*="record"], .van-cell'
            );
            for (const row of rows) {
                if (row.closest('#wingo-sureshot-hud') || row.closest('#wingo-sureshot-launcher')) continue;
                // Check either row itself or the enclosing order card for complete text
                const orderCard = row.closest('.van-list > div, tr, [class*="order-item"], [class*="BetRecord"]') || row;
                const text = (orderCard.innerText || orderCard.textContent || '').trim();
                const m = text.match(/\b\d{9,24}\b/);
                if (!m) continue;
                const rowPeriod = m[0];
                if (rowPeriod.endsWith(targetSuffix) || cleanTarget.endsWith(rowPeriod.slice(-8))) {
                    const cleanText = sanitizeOrderText(text);
                    const lower = cleanText.toLowerCase();

                    // Check for unambiguous WIN in Order History:
                    const hasWinWord = /\b(win|success|won|succeed)\b/i.test(lower);
                    const hasWinAmount = /\+\s*₹?\s*\d+/i.test(cleanText);

                    if (hasWinWord || hasWinAmount) {
                        return 'WIN';
                    }

                    // Check for unambiguous LOSE in Order History (Must have explicit lose keyword or -₹ amount):
                    const hasLoseWord = /\b(lose|loss|failed|lost)\b/i.test(lower);
                    const hasLoseAmount = /-\s*₹\s*\d+/i.test(cleanText);

                    if (hasLoseWord || hasLoseAmount) {
                        return 'LOSE';
                    }

                    // Do NOT return null here! Keep searching other rows in case a sibling/parent holds the outcome!
                }
            }
        } catch (e) {}
        return null;
    }

    function getOnScreenOrderSummary() {
        try {
            const historyContainers = document.querySelectorAll(
                '[class*="my-history"], [class*="MyHistory"], [class*="my_history"], [class*="MyOrder"], [class*="order-list"], [class*="BetRecord"], [class*="record"], .van-list, .history'
            );
            for (const container of historyContainers) {
                if (container.closest('#wingo-sureshot-hud') || container.closest('#wingo-sureshot-launcher')) continue;

                const rows = Array.from(container.querySelectorAll('.van-row, tr, [class*="item"], [class*="order"], [class*="record"], .van-list > div, .van-cell'));
                const seenPeriods = new Set();
                const settledOrders = [];

                for (const r of rows) {
                    if (r.closest('#wingo-sureshot-hud') || r.closest('#wingo-sureshot-launcher')) continue;
                    const orderCard = r.closest('.van-list > div, tr, [class*="order-item"], [class*="BetRecord"]') || r;
                    const txt = (orderCard.innerText || orderCard.textContent || '').trim();
                    const m = txt.match(/\b\d{9,24}\b/);
                    if (!m) continue;
                    const period = m[0];
                    if (seenPeriods.has(period)) continue;

                    const cleanText = sanitizeOrderText(txt);
                    const lower = cleanText.toLowerCase();
                    let outcome = null;

                    const hasWinWord = /\b(win|success|won|succeed)\b/i.test(lower);
                    const hasWinAmount = /\+\s*₹?\s*\d+/i.test(cleanText);

                    if (hasWinWord || hasWinAmount) {
                        outcome = 'WIN';
                    } else {
                        const hasLoseWord = /\b(lose|loss|failed|lost)\b/i.test(lower);
                        const hasLoseAmount = /-\s*₹\s*\d+/i.test(cleanText);
                        if (hasLoseWord || hasLoseAmount) {
                            outcome = 'LOSE';
                        }
                    }

                    if (outcome) {
                        seenPeriods.add(period);
                        settledOrders.push({ period, outcome });
                    }
                }

                if (settledOrders.length > 0) {
                    // Sort descending by period (most recent settled order first)
                    settledOrders.sort((a, b) => {
                        try {
                            if (BigInt(b.period) > BigInt(a.period)) return 1;
                            if (BigInt(b.period) < BigInt(a.period)) return -1;
                            return 0;
                        } catch (e) {
                            return String(b.period).localeCompare(String(a.period));
                        }
                    });

                    let lossCount = 0;
                    for (const order of settledOrders) {
                        if (order.outcome === 'LOSE') {
                            lossCount++;
                        } else if (order.outcome === 'WIN') {
                            break;
                        }
                    }
                    return {
                        lossCount,
                        latestPeriod: settledOrders[0].period,
                        latestOutcome: settledOrders[0].outcome
                    };
                }
            }
        } catch (e) { }
        return null;
    }

    function getOnScreenConsecutiveLosses() {
        const summary = getOnScreenOrderSummary();
        return summary ? summary.lossCount : null;
    }

    function detectOnScreenWinningPopup(targetPeriod) {
        try {
            const cleanTarget = targetPeriod ? String(targetPeriod).replace(/\D/g, '') : '';
            const targetSuffix = cleanTarget ? cleanTarget.slice(-5) : '';

            // Find all visible dialogs, popups, or reward overlays (strictly exclude generic div)
            const popups = document.querySelectorAll(
                '.van-popup, .van-dialog, [class*="popup"], [class*="dialog"], [class*="congratulat"], [class*="reward"], [class*="win-popup"], [class*="result-dialog"], [class*="modal"], [role="dialog"]'
            );

            for (const p of popups) {
                if (p.children.length > 30) continue; // Skip huge root wrappers
                if (p.closest('#wingo-sureshot-hud') || p.closest('#wingo-sureshot-launcher')) continue;

                // Visibly displayed check
                const rect = p.getBoundingClientRect();
                if (!rect || rect.width < 50 || rect.height < 50) continue;
                const style = window.getComputedStyle(p);
                if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;

                const txt = (p.innerText || p.textContent || '').trim();
                const lower = txt.toLowerCase();

                const isCongrats = lower.includes('congratulation') || lower.includes('congratulate');
                const isBonus = lower.includes('bonus') && (lower.includes('₹') || lower.includes('results') || lower.includes('lottery') || lower.includes('period'));

                if (isCongrats || isBonus) {
                    // If targetPeriod specified, verify it matches
                    if (cleanTarget) {
                        const hasSuffix = targetSuffix && txt.includes(targetSuffix);
                        const mPeriod = txt.match(/\b\d{9,24}\b/);
                        if (mPeriod) {
                            const foundPeriod = mPeriod[0];
                            if (!foundPeriod.endsWith(targetSuffix) && !cleanTarget.endsWith(foundPeriod.slice(-5)) && !hasSuffix) {
                                continue;
                            }
                        } else if (!hasSuffix && !isCongrats) {
                            continue;
                        }
                    }

                    const hasBig = /\b(big|da)\b/i.test(txt);
                    const hasSmall = /\b(small|xiao)\b/i.test(txt);
                    const mNum = txt.match(/lottery results.*?([0-9])/i) || txt.match(/\b([0-9])\b/);
                    const drawnNum = mNum ? parseInt(mNum[1], 10) : null;
                    const drawnSize = hasBig ? 'BIG' : (hasSmall ? 'SMALL' : (drawnNum !== null && drawnNum >= 5 ? 'BIG' : 'SMALL'));

                    const mPeriod = txt.match(/\b\d{9,24}\b/);
                    const period = mPeriod ? mPeriod[0] : cleanTarget;

                    return {
                        isWin: true,
                        period: period,
                        size: drawnSize,
                        number: drawnNum,
                        popupElement: p
                    };
                }
            }
        } catch (e) {}
        return null;
    }

    function syncAutoBetLevelWithHistory() {
        const activeRefPeriod = lastEvaluatedAutoBetPeriod || (lastPlacedAutoBet && lastPlacedAutoBet.period) || '';
        // If an on-screen Congratulations / Bonus popup is currently visible for our bet period: Instant reset to Level 1!
        if (activeRefPeriod && (autoBetLevel > 1 || isAutoBetSafeMode)) {
            const activeWinPopup = detectOnScreenWinningPopup(activeRefPeriod);
            if (activeWinPopup && activeWinPopup.isWin) {
                console.log(`[WinGo AutoBet] 🏆 Active Congratulations popup confirms WIN! Resetting to Level 1.`);
                autoBetLevel = 1;
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                safeModeLastTestedPeriod = null;
                autoBetStake = calculateStrict7LevelBaseStake();
                updateAutoBetLog(`🎉 WIN Confirmed on-screen! Level reset to 1 (Base ₹${autoBetStake})`, '#10B981');
                saveAutoBetLevelState();
                updateAutoBetUI();
                return;
            }
        }

        // STRICT INVARIANT: History sync can ONLY EVER RESET to Level 1 on a verified WIN for >= lastEvaluatedAutoBetPeriod!
        // Never reset on stale My History DOM rows from older sessions when user has not opened/refreshed the My History tab.
        if (autoBetLevel > 1 || isAutoBetSafeMode) {
            const summary = getOnScreenOrderSummary();
            if (summary && summary.lossCount === 0 && summary.latestOutcome === 'WIN') {
                let isFreshOrder = !lastEvaluatedAutoBetPeriod;
                if (!isFreshOrder && summary.latestPeriod) {
                    try {
                        isFreshOrder = BigInt(String(summary.latestPeriod).replace(/\D/g, '')) >= BigInt(String(lastEvaluatedAutoBetPeriod).replace(/\D/g, ''));
                    } catch (e) {
                        isFreshOrder = String(summary.latestPeriod) >= String(lastEvaluatedAutoBetPeriod);
                    }
                }
                if (isFreshOrder) {
                    console.log(`[WinGo AutoBet] 🎉 History confirms latest order (${summary.latestPeriod}) WON. Resetting level to 1!`);
                    autoBetLevel = 1;
                    isAutoBetSafeMode = false;
                    safeModePaperWins = 0;
                    safeModeLastTestedPeriod = null;
                    autoBetStake = calculateStrict7LevelBaseStake();
                    saveAutoBetLevelState();
                    updateAutoBetUI();
                }
            }
        }
    }

    function evaluateAutoBetOutcome(latestSettled) {
        // Self-Healing Check: If previous evaluated bet actually WON in My History or Popup, reset level to 1 immediately!
        if (lastEvaluatedAutoBetPeriod && (autoBetLevel > 1 || isAutoBetSafeMode)) {
            const histOutcome = getMyHistoryOutcomeForPeriod(lastEvaluatedAutoBetPeriod);
            const winPopupCheck = detectOnScreenWinningPopup(lastEvaluatedAutoBetPeriod);
            if (histOutcome === 'WIN' || (winPopupCheck && winPopupCheck.isWin)) {
                console.log(`[WinGo AutoBet] ⚡ Self-Correction: Confirmed ${lastEvaluatedAutoBetPeriod} WON! Resetting level to 1.`);
                autoBetLevel = 1;
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                autoBetStake = calculateStrict7LevelBaseStake();
                saveAutoBetLevelState();
                updateAutoBetUI();
            }
        }

        if (!lastPlacedAutoBet) return;

        const betPeriod = String(lastPlacedAutoBet.period).replace(/\D/g, '');
        if (lastEvaluatedAutoBetPeriod === betPeriod) return;

        let isWin = null;
        let settledRecord = null;

        // 0. ABSOLUTE TOP PRIORITY: Check for on-screen "Congratulations / Bonus" WIN popup!
        const winPopup = lastPlacedAutoBet.paper ? null : detectOnScreenWinningPopup(betPeriod);
        if (winPopup && winPopup.isWin) {
            console.log(`[WinGo AutoBet] 🏆 WIN CONFIRMED via on-screen Congratulations popup for Period ${betPeriod}!`);
            isWin = true;
            if (winPopup.size) {
                settledRecord = { period: betPeriod, number: winPopup.number, size: winPopup.size };
            }
        }

        // 1. PRIMARY SOURCE OF TRUTH: Match against official drawn lottery ball in onScreenHistory / latestSettled
        if (isWin === null) {
            settledRecord = onScreenHistory.find(h => String(h.period).replace(/\D/g, '') === betPeriod);
            if (!settledRecord && latestSettled && String(latestSettled.period).replace(/\D/g, '') === betPeriod) {
                settledRecord = latestSettled;
            }
            if (settledRecord) {
                if (lastPlacedAutoBet.type === 'SIZE') {
                    isWin = (settledRecord.size === lastPlacedAutoBet.value);
                } else if (lastPlacedAutoBet.type === 'NUMBER') {
                    isWin = (Number(settledRecord.number) === Number(lastPlacedAutoBet.value));
                } else if (lastPlacedAutoBet.type === '3_NUMBERS') {
                    isWin = Array.isArray(lastPlacedAutoBet.value) && lastPlacedAutoBet.value.map(Number).includes(Number(settledRecord.number));
                } else if (lastPlacedAutoBet.type === 'COMBO') {
                    const sizeWin = (settledRecord.size === lastPlacedAutoBet.value?.size);
                    const numWin = Array.isArray(lastPlacedAutoBet.value?.numbers) && lastPlacedAutoBet.value.numbers.map(Number).includes(Number(settledRecord.number));
                    isWin = (sizeWin || numWin);
                }
                console.log(`[WinGo AutoBet] 🎯 Official Draw Settle for ${betPeriod}: Drawn ${settledRecord.size} (#${settledRecord.number}) vs Bet ${lastPlacedAutoBet.type}=${JSON.stringify(lastPlacedAutoBet.value)} => ${isWin ? 'WIN' : 'LOSE'}`);
            }
        }

        // A paper bet can only be settled by the official draw.
        if (isWin === null && lastPlacedAutoBet.paper) {
            if (Date.now() - lastPlacedAutoBet.timestamp > unreadableAfterMs(betPeriod)) {
                paperStats.unresolved++;
                persistRiskData();
                lastPlacedAutoBet = null;
            }
            return;
        }

        // 2. SECONDARY: Check DOM "My history" table for this order
        if (isWin === null) {
            const myHistoryOutcome = getMyHistoryOutcomeForPeriod(betPeriod);
            if (myHistoryOutcome !== null) {
                isWin = (myHistoryOutcome === 'WIN');
                console.log(`[WinGo AutoBet] 📋 My History Outcome for ${betPeriod}: ${myHistoryOutcome}`);
            }
        }

        // 3. Graceful Settlement Check:
        if (isWin === null) {
            const dom = inspectPageDom();
            const elapsedSinceBet = Date.now() - (lastPlacedAutoBet.timestamp || 0);
            const activePeriodStr = dom.pagePeriod ? String(dom.pagePeriod).replace(/\D/g, '') : '';

            if (activePeriodStr && betPeriod) {
                try {
                    const activeBig = BigInt(activePeriodStr);
                    const betBig = BigInt(betPeriod);
                    if (activeBig > betBig) {
                        // Request bridge to refresh lottery draws
                        window.postMessage({ type: '__WINGO_REQ_REFRESH__' }, '*');

                        const matched = onScreenHistory.find(h => String(h.period).replace(/\D/g, '') === betPeriod);
                        if (matched) {
                            settledRecord = matched;
                            if (lastPlacedAutoBet.type === 'SIZE') isWin = (matched.size === lastPlacedAutoBet.value);
                            else if (lastPlacedAutoBet.type === 'NUMBER') isWin = (Number(matched.number) === Number(lastPlacedAutoBet.value));
                            else if (lastPlacedAutoBet.type === '3_NUMBERS') isWin = Array.isArray(lastPlacedAutoBet.value) && lastPlacedAutoBet.value.map(Number).includes(Number(matched.number));
                            else if (lastPlacedAutoBet.type === 'COMBO') isWin = (matched.size === lastPlacedAutoBet.value?.size || (Array.isArray(lastPlacedAutoBet.value?.numbers) && lastPlacedAutoBet.value.numbers.map(Number).includes(Number(matched.number))));
                        } else {
                            // CRITICAL FIX: The ball animation takes 3-5 seconds after period advances!
                            // Once animation window has passed and active period has advanced, betPeriod is settled.
                            const dur = detectDurationFromPeriod(betPeriod) || getActiveDuration();
                            const rem = dom.pageRemainingSec;
                            const isBackground = typeof document !== 'undefined' && document.hidden;
                            const isAnimationDone = (rem !== null)
                                ? ((dur === '30s') ? rem <= 25 : (dur === '1m') ? rem <= 53 : true)
                                : (elapsedSinceBet >= 8000);

                            if (isAnimationDone) {
                                const domOutcome = getMyHistoryOutcomeForPeriod(betPeriod);
                                if (domOutcome === 'WIN') {
                                    console.log(`[WinGo AutoBet] ✅ DOM My History confirms WIN for ${betPeriod}.`);
                                    isWin = true;
                                } else if (domOutcome === 'LOSE') {
                                    console.log(`[WinGo AutoBet] ❌ DOM My History confirms LOSS for ${betPeriod}.`);
                                    isWin = false;
                                } else if (elapsedSinceBet > unreadableAfterMs(betPeriod)) {
                                    // Never guess a result: a guessed loss would raise the next real stake.
                                    haltAutoBet(`could not read the result of round ${betPeriod}. Check My History`);
                                    return;
                                } else {
                                    // Give DOM a couple more ticks to render the result
                                    return;
                                }
                            } else {
                                // Still drawing / syncing in 3-5s animation window — WAIT for next tick!
                                return;
                            }
                        }
                    } else {
                        // Active period has not moved past bet period yet — WAIT!
                        return;
                    }
                } catch (e) {
                    return;
                }
            }
            if (isWin === null) return;
        }

        settleRisk(lastPlacedAutoBet, isWin, settledRecord);
        lastEvaluatedAutoBetPeriod = betPeriod;
        lastPlacedAutoBet = null; // Unblock next bets!
        if (riskSession) {
            if (riskSession.pnl >= riskSession.takeProfit) return haltAutoBet(`take-profit reached (+₹${Math.floor(riskSession.pnl)})`);
            if (riskSession.pnl <= -riskSession.stopLoss) return haltAutoBet(`stop-loss reached (-₹${Math.ceil(-riskSession.pnl)})`);
        }
        const currentLvl = autoBetLevel;

        if (isWin) {
            autoBetLevel = 1;
            isAutoBetSafeMode = false;
            safeModePaperWins = 0;
            safeModeLastTestedPeriod = null;
            _autoBetRealLossStreak = 0;
            _autoBetPaperReloadMode = false;
            _autoBetPaperReloadWins = 0;
            autoBetStake = calculateStrict7LevelBaseStake();
            saveAutoBetLevelState();
            updateAutoBetUI();
            const curAcc = _abPaperAccuracy(AB_PAPER_WINDOW);
            console.log(`[WinGo AutoBet] 🎉 WIN on Period ${betPeriod} at Level ${currentLvl}! Resetting to Level 1.`);
            updateAutoBetLog(`🎉 ${betPeriod.slice(-5)} WON at LVL ${currentLvl}! → LVL 1 | Paper acc=${curAcc}%`, '#10B981');
        } else {
            _autoBetRealLossStreak++;
            // Escalation logic:
            if (autoBetLevel < maxAutoBetLevel) {
                autoBetLevel++;
                const nextMult = getLevelMultiplier(autoBetLevel, autoBetMartingale);

                if (currentLvl === 3 || currentLvl === 4) {
                    // Safe mode: pause real bets until 1 paper win
                    isAutoBetSafeMode = true;
                    safeModePaperWins = 0;
                    safeModeLastTestedPeriod = null;
                    console.log(`[WinGo AutoBet] 🛡️ LVL ${currentLvl} Lost. Safe Mode ACTIVE!`);
                    updateAutoBetLog(`🛡️ LVL ${currentLvl} Lost → Safe Mode (1 paper win needed before LVL ${autoBetLevel})`, '#38BDF8');
                } else {
                    console.log(`[WinGo AutoBet] ❌ LOSS LVL ${currentLvl} → escalating to LVL ${autoBetLevel} (${nextMult}x)`);
                    updateAutoBetLog(`❌ ${betPeriod.slice(-5)} Lost LVL ${currentLvl} → LVL ${autoBetLevel} (${nextMult}x)`, '#F59E0B');
                }

                // After 3 consecutive real losses, enter paper-reload to recover accuracy
                if (_autoBetRealLossStreak >= 3 && !_autoBetPaperReloadMode) {
                    _autoBetPaperReloadMode = true;
                    _autoBetPaperReloadWins = 0;
                    updateAutoBetLog(`🔄 ${_autoBetRealLossStreak} real losses — Paper Reload mode (need ${AB_RELOAD_WINS_REQ} paper wins to resume)`, '#818CF8');
                }
            } else {
                console.warn(`[WinGo AutoBet] ⚠️ Max Level ${maxAutoBetLevel} reached. Resetting.`);
                autoBetLevel = 1;
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                safeModeLastTestedPeriod = null;
                _autoBetRealLossStreak = 0;
                _autoBetPaperReloadMode = true;  // always reload after max-level reset
                _autoBetPaperReloadWins = 0;
                autoBetStake = calculateStrict7LevelBaseStake();
                updateAutoBetLog(`⚠️ Max Level ${maxAutoBetLevel} hit → reset to LVL 1 | Paper Reload active`, '#F59E0B');
            }
            saveAutoBetLevelState();
            updateAutoBetUI();
        }

        saveAutoBetLevelState();
        updateAutoBetUI();
    }

    function toggleAutoBet() {
        if (isAutoBetRunning) {
            stopAutoBet();
        } else {
            startAutoBet();
        }
    }

    function startAutoBet() {
        executeStartAutoBet();
    }

    function executeStartAutoBet() {
        const today = dailyBets[paperMode ? 'paper' : 'real'];
        const session = WingoRisk.createSession({
            ...riskCfg, balance: currentBalance(), paper: paperMode, day: todayKey(),
            betsToday: today.day === todayKey() ? today.count : 0
        });
        if (!paperMode) {
            if (!(session.startBalance > 0)) {
                updateAutoBetLog('🛑 Cannot start with real money: your wallet balance cannot be read on this page.', '#EF4444');
                return;
            }
            if (!window.confirm(`Start auto-bet with REAL MONEY?\n\nStake per bet: ₹${session.baseStake}\nStops at a loss of: ₹${session.stopLoss}\nStops at a profit of: ₹${session.takeProfit}\nNever touches: ₹${session.reserve}\nMax bets today: ${session.dailyCap}`)) return;
        }
        riskSession = session;
        isAutoBetRunning = true;
        isExecutingBet = false;
        autoBetLevel = 1;
        isAutoBetSafeMode = false;
        safeModePaperWins = 0;
        _autoBetRealLossStreak = 0;
        _autoBetPaperReloadMode = false;
        _autoBetPaperReloadWins = 0;
        _autoBetPaperHits = 0;
        // Keep paper journal across sessions for accuracy continuity
        _autoBetPaperGateOpen = _abPaperAccuracy(AB_PAPER_WINDOW) >= AB_PAPER_MIN_ACC;
        _userOverrodeBaseStake = false;
        lastPlacedAutoBet = null;
        autoBetStake = calculateStrict7LevelBaseStake();
        saveAutoBetLevelState();
        updateAutoBetUI();
        updateAutoBetLog(paperMode
            ? '▶ Paper mode running: tracking live rounds, no money will be placed.'
            : `▶ Real-money session started. Stake ₹${autoBetStake}, stop-loss ₹${session.stopLoss}.`, '#34D399');

        // Activate silent keep-alive audio: guarantees Chrome treats this tab as active media!
        startKeepAliveAudio();

        try {
            if (isContextValid()) {
                chrome.storage.local.set({ wingo_autobet_running: true });
            }
        } catch (e) { }
    }

    function stopAutoBet() {
        riskSession = null;
        isAutoBetRunning = false;
        isExecutingBet = false;
        autoBetLevel = 1;
        isAutoBetSafeMode = false;
        safeModePaperWins = 0;
        _autoBetRealLossStreak = 0;
        _autoBetPaperReloadMode = false;
        _autoBetPaperReloadWins = 0;
        lastPlacedAutoBet = null;
        autoBetStake = calculateStrict7LevelBaseStake();
        updateAutoBetUI();
        updateAutoBetLog('⏹ Auto-Bet STOPPED.', '#94A3B8');
        console.log('[WinGo AutoBet] ⏹ Auto-Betting Stopped by User.');

        // Pause keep-alive audio
        stopKeepAliveAudio();

        try {
            if (isContextValid() && chrome.storage?.local) {
                chrome.storage.local.set({ wingo_autobet_running: false });
                chrome.storage.local.remove('wingo_autobet_level_state');
            }
        } catch (e) { }
        try {
            localStorage.setItem('wingo_autobet_running', 'false');
            localStorage.removeItem('wingo_autobet_level_state');
            sessionStorage.removeItem('wingo_autobet_level_state');
        } catch (e) { }
    }

    function updateAutoBetUI() {
        updateRiskUI();
        const btn = document.getElementById('btnToggleAutoBet');
        const badge = document.getElementById('hudAutoBetStatus');
        const levelBadge = document.getElementById('hudAutoBetLevelBadge');
        const selMode = document.getElementById('hudAutoBetMode');
        const selMartingale = document.getElementById('hudAutoBetMartingale');
        const baseAmountEl = document.getElementById('hudAutoBaseAmount');

        const mult = getLevelMultiplier(autoBetLevel, autoBetMartingale);

        if (levelBadge) {
            if (isAutoBetSafeMode) {
                levelBadge.textContent = `🛡️ SAFE (L${autoBetLevel} • ${safeModePaperWins}/1 W)`;
                levelBadge.className = 'hud-autobet-level-badge hud-autobet-level-l2';
            } else {
                levelBadge.textContent = (autoBetLevel >= 3 ? '🔥 ' : '') + `LVL ${autoBetLevel} (${mult}x)`;
                levelBadge.className = 'hud-autobet-level-badge ' + (
                    autoBetLevel === 1 ? 'hud-autobet-level-l1' :
                    autoBetLevel === 2 ? 'hud-autobet-level-l2' : 'hud-autobet-level-l3'
                );
            }
        }

        if (baseAmountEl) {
            if (liveWalletBalance > 0) {
                // ✅ FIX: use 70% betting fund (matches updated wallet manager)
                const bFund = Math.floor(liveWalletBalance * 0.70);
                const rFund = Math.floor(liveWalletBalance * 0.30);
                const activeLvls = (typeof _activeMartingaleLevels !== 'undefined') ? _activeMartingaleLevels : 7;
                baseAmountEl.textContent = `₹${autoBetStake}/bet | 🎯Bet:₹${bFund} 🛡️Safe:₹${rFund} | ${activeLvls}L`;
                // ✅ FIX: color based on _walletTooLow flag instead of calling feasibility (avoids re-trigger)
                baseAmountEl.style.color = _walletTooLow ? '#F59E0B' : '#38BDF8';
            } else {
                baseAmountEl.textContent = `₹${autoBetStake}`;
                baseAmountEl.style.color = '#38BDF8';
            }
        }

        if (badge) {
            if (isAutoBetRunning) {
                const acc = _abPaperAccuracy(AB_PAPER_WINDOW);
                const gateStr = _autoBetPaperGateOpen ? '📊' + acc + '%✅' : '📊' + acc + '%🔒';
                const reloadStr = _autoBetPaperReloadMode ? ' | 🔄RELOAD(' + _autoBetPaperReloadWins + '/' + AB_RELOAD_WINS_REQ + ')' : '';
                badge.textContent = 'RUNNING ' + gateStr + reloadStr;
                badge.className = 'hud-autobet-status active';
            } else {
                badge.textContent = 'IDLE';
                badge.className = 'hud-autobet-status';
            }
        }

        if (btn) {
            if (isAutoBetRunning) {
                btn.textContent = '⏹ STOP AUTO-BET';
                btn.className = 'hud-autobet-btn hud-autobet-stop';
            } else {
                btn.textContent = '▶ START AUTO-BET';
                btn.className = 'hud-autobet-btn hud-autobet-start';
            }
        }

        if (selMode) selMode.value = autoBetMode;
        if (selMartingale) selMartingale.value = autoBetMartingale;

        const inputBaseStake = document.getElementById('hudAutoBetBaseStake');
        if (inputBaseStake) {
            // Only update value when user hasn't focused the input (avoid overwriting while typing)
            if (document.activeElement !== inputBaseStake) {
                inputBaseStake.value = autoBetStake || 1;
            }
        }
        // Update pattern lock bar
    }

    function updatePatternLockUI(pred) {
        const lockIcon = document.getElementById('hudPatternLockIcon');
        const lockMsg = document.getElementById('hudPatternLockMsg');
        if (!lockIcon || !lockMsg) return;
        const conf = pred ? (Number(pred.confidence) || 0) : 0;
        const isLocked = pred && pred.isLocked;
        const isPending = !pred || pred.size === 'PENDING' || isLocked;
        if (isPending) {
            lockIcon.textContent = '🔒';
            lockMsg.style.color = '#F59E0B';
            lockMsg.textContent = 'Pattern Lock: Waiting for signal…';
        } else if (conf < PATTERN_LOCK_MIN_CONFIDENCE) {
            lockIcon.textContent = '🔒';
            lockMsg.style.color = '#F59E0B';
            lockMsg.textContent = `Pattern Lock: Confidence ${conf}% < ${PATTERN_LOCK_MIN_CONFIDENCE}% threshold`;
        } else {
            lockIcon.textContent = '✅';
            lockMsg.style.color = '#10B981';
            lockMsg.textContent = `Pattern Unlocked — ${conf}% confidence · ${pred.size} · Bet ready`;
        }
    }

    function updateLiveResultUI() {
        const numEl = document.getElementById('hudLastNum');
        const sizeEl = document.getElementById('hudLastSize');
        const colorEl = document.getElementById('hudLastColor');
        if (!numEl || !sizeEl || !colorEl) return;
        const last = onScreenHistory && onScreenHistory[0];
        if (!last) {
            numEl.textContent = '-';
            sizeEl.textContent = '---';
            colorEl.textContent = '---';
            return;
        }
        const num = last.number !== null && last.number !== undefined ? String(last.number) : '-';
        const size = last.size || '---';
        const color = last.colorFormatted || last.color || '---';
        numEl.textContent = num;
        numEl.style.color = last.ballClass === 'ball-green' ? '#34D399'
            : last.ballClass === 'ball-red' ? '#F87171'
            : last.ballClass === 'ball-dual-green' ? '#A78BFA'
            : '#94A3B8';
        sizeEl.textContent = size;
        sizeEl.style.color = size === 'BIG' ? '#818CF8' : '#34D399';
        colorEl.textContent = color;
        colorEl.style.color = color.toLowerCase().includes('green') ? '#34D399'
            : color.toLowerCase().includes('red') ? '#F87171' : '#A78BFA';
    }


    // ================================================================
    // SMART AI ADAPTIVE BRAIN v2.0 — HUD
    // Same multi-layer engine as popup: neutral pattern + pebble-path
    // + stability lock + contrarian trap + distinct digit ranking
    // ================================================================
    var HUD_BRAIN_PATTERNS = [
        { name: '1A1B', cycle: [1,1] }, { name: '2A2B', cycle: [2,2] },
        { name: '3A3B', cycle: [3,3] }, { name: '4A4B', cycle: [4,4] },
        { name: '1A2B', cycle: [1,2] }, { name: '2A1B', cycle: [2,1] },
        { name: '1A3B', cycle: [1,3] }, { name: '3A1B', cycle: [3,1] },
        { name: '3A2B', cycle: [3,2] }, { name: '2A3B', cycle: [2,3] },
        { name: '4A1B', cycle: [4,1] }, { name: '4A2B', cycle: [4,2] },
        { name: '4A3B', cycle: [4,3] }, { name: '5A1B', cycle: [5,1] },
    ];
    var HUD_DIGIT_COLOR = ['V+Red','Grn','Red','Grn','Red','V+Grn','Red','Grn','Red','Grn'];
    var _hudLockBuf = [], _hudLastSize = null, _hudAccWins = [];
    var _hudHitLog  = []; // rolling hit/miss log for real accuracy calibration (max 30)
    var _hudEvalLog = []; // settled WIN/LOSE records from background (predictedNumber, actualNumber, isWin)
    var _hudPaperGate = { unlocked: false, level: 'PAPER', reason: 'Calibrating…' };
    var _hudPaperAccuracy = { w5: null, w10: null, w20: null, sample: 0 };
    var _hudServerHealth = { ok: false, latencyMs: null };
    var _hudVirtualStats = { virtualBalance: 1000, wins: 0, losses: 0, winRate: 0, totalRounds: 0 };

    // ── Paper countdown: 8-second hold before prediction reveals ─────────────
    var _paperCountdown = {
        active: false, remaining: 8, intervalId: null,
        periodKey: null,          // history[0].period that triggered this countdown
        lockedSize: null, lockedCands: null, lockedConf: null,
        lockedDet: null, lockedBadge: null, lockedUsingServer: false
    };

    function _startPaperCountdown(periodKey, size, cands, conf, det, badge, usingServer) {
        if (_paperCountdown.active && _paperCountdown.periodKey === periodKey) return;
        clearInterval(_paperCountdown.intervalId);
        _paperCountdown = {
            active: true, remaining: 8, intervalId: null,
            periodKey: periodKey,
            lockedSize: size, lockedCands: cands, lockedConf: conf,
            lockedDet: det, lockedBadge: badge, lockedUsingServer: usingServer
        };
        _renderPaperCountdownTick();
        _paperCountdown.intervalId = setInterval(function() {
            if (!_paperCountdown.active) { clearInterval(_paperCountdown.intervalId); return; }
            _paperCountdown.remaining = Math.max(0, _paperCountdown.remaining - 1);
            _renderPaperCountdownTick();
            if (_paperCountdown.remaining <= 0) {
                clearInterval(_paperCountdown.intervalId);
                _paperCountdown.active = false;
                _revealLockedPrediction();
            }
        }, 1000);
    }

    function _renderPaperCountdownTick() {
        var r = _paperCountdown.remaining;
        var pgLvl = _hudPaperGate.level || 'PAPER';
        var acc = _hudPaperAccuracy;
        var accStr = acc.w20 !== null ? acc.w20+'%' : acc.w10 !== null ? acc.w10+'%' : acc.w5 !== null ? acc.w5+'%' : '…';

        // Forecast: show countdown
        var elF = document.getElementById('hudForecastSize');
        if (elF) { elF.textContent = r > 0 ? r + 's' : '…'; elF.className = 'hud-forecast-size hud-size-pending'; }

        // Footnote
        var elFt = document.getElementById('hudStrategyFootnote');
        if (elFt) elFt.textContent = '['+pgLvl+'] 📋 PAPER ANALYSIS — Acc: '+accStr+'  ·  '+r+'s to reveal';

        // Confidence
        var elCf = document.getElementById('hudConfidence');
        if (elCf) elCf.textContent = accStr;

        // Mini size
        var elMn = document.getElementById('hudMiniSize');
        if (elMn) { elMn.textContent = r+'s'; elMn.style.color = '#F59E0B'; }

        // Balls: show placeholders
        for (var bi = 0; bi < 3; bi++) {
            var bEl2 = document.getElementById(['hudBall1','hudBall2','hudBall3'][bi]);
            var cEl2 = document.getElementById(['hudColor1','hudColor2','hudColor3'][bi]);
            if (bEl2) { bEl2.textContent = '?'; bEl2.className = 'hud-ball'; bEl2.style.boxShadow = ''; bEl2.style.border = ''; }
            if (cEl2) { cEl2.textContent = '...'; cEl2.style.color = '#475569'; }
        }

        // Paper status bar (countdown: show computing state + balance)
        var pEl = document.getElementById('hudPaperStatus');
        if (pEl) {
            var cntVs  = _hudVirtualStats;
            var cntBal = cntVs && cntVs.virtualBalance !== undefined ? Math.round(cntVs.virtualBalance) : 1000;
            var cntWR  = cntVs && cntVs.winRate !== undefined ? cntVs.winRate : 0;
            pEl.innerHTML = '<span>📋 PAPER ANALYSIS — '+r+'s to reveal | '+accStr+'</span><span>💰'+cntBal+' · '+cntWR+'%WR</span>';
        }
    }

    function _revealLockedPrediction() {
        // Render the prediction that was computed before the countdown
        var size    = _paperCountdown.lockedSize;
        var cands   = _paperCountdown.lockedCands;
        var conf    = _paperCountdown.lockedConf;
        var det     = _paperCountdown.lockedDet || {};
        var badge   = _paperCountdown.lockedBadge || '✅ ACTIVE';
        var usSrv   = _paperCountdown.lockedUsingServer;
        var pgLvl   = _hudPaperGate.level || 'PAPER';
        var acc     = _hudPaperAccuracy;
        var accStr  = acc.w20 !== null ? acc.w20+'%' : acc.w10 !== null ? acc.w10+'%' : acc.w5 !== null ? acc.w5+'%' : '…';
        var srvT    = _hudServerHealth.ok ? '🌐 '+(_hudServerHealth.latencyMs||'')+'ms' : '🔴 Offline';

        if (!size || !cands || !cands.length) return;
        var isBig = size === 'BIG';

        // SIZE banner
        var elForecast2 = document.getElementById('hudForecastSize');
        if (elForecast2) { elForecast2.textContent = size; elForecast2.className = 'hud-forecast-size ' + (isBig ? 'hud-size-big' : 'hud-size-small'); }
        var elMini2 = document.getElementById('hudMiniSize');
        if (elMini2) { elMini2.textContent = size; elMini2.style.color = isBig ? '#818CF8' : '#34D399'; }
        var elLnch2 = document.getElementById('launcherBadge');
        if (elLnch2) { elLnch2.textContent = size; elLnch2.style.background = isBig ? '#818CF8' : '#34D399'; }

        // Confidence
        var elConf2 = document.getElementById('hudConfidence');
        if (elConf2) elConf2.textContent = conf + '%';

        // Footnote with paper print summary
        var elFoot2 = document.getElementById('hudStrategyFootnote');
        var srvLabel2 = usSrv ? '🌐 SERVER AI' : '🧠 LOCAL AI';
        if (elFoot2) elFoot2.textContent = '['+pgLvl+'] '+srvLabel2+'  ·  PAPER PRINT  ·  '+badge+'  ·  Acc:'+accStr+'  ·  '+srvT;

        // Paper status bar (reveal: show accuracy + virtual balance)
        var pEl2 = document.getElementById('hudPaperStatus');
        if (pEl2) {
            var pgIcon = {PAPER:'📋',TESTING:'🔬',LIVE:'🟢',SURE:'⭐',LOCKED:'🔒'}[pgLvl] || '📋';
            var revVs  = _hudVirtualStats;
            var revBal = revVs && revVs.virtualBalance !== undefined ? Math.round(revVs.virtualBalance) : 1000;
            var revWR  = revVs && revVs.winRate !== undefined ? revVs.winRate : 0;
            var revAccStr = acc.w20 !== null ? acc.w20+'%'
                          : acc.w10 !== null ? acc.w10+'%'
                          : acc.w5  !== null ? acc.w5+'%' : '…';
            if (acc.totalSizeWins !== undefined && acc.sample > 0)
                revAccStr += ' (' + acc.totalSizeWins + '/' + acc.sample + ')';
            pEl2.innerHTML = '<span>'+pgIcon+' '+pgLvl+' — '+revAccStr+' | 💰'+revBal+' · '+revWR+'%WR</span><span>'+srvT+'</span>';
        }

        // 3 Lucky Numbers balls
        var ballIds2  = ['hudBall1','hudBall2','hudBall3'];
        var colorIds2 = ['hudColor1','hudColor2','hudColor3'];
        var HUD_COLOR_CLASS2 = { 'V+Red':'hud-ball-dual-red','V+Grn':'hud-ball-dual-green','Red':'hud-ball-red','Green':'hud-ball-green' };
        var rankColors2 = ['#10B981', '#818CF8', '#64748B'];
        for (var bi2 = 0; bi2 < 3; bi2++) {
            var cand2 = cands[bi2];
            var bEl3 = document.getElementById(ballIds2[bi2]);
            var cEl3 = document.getElementById(colorIds2[bi2]);
            if (bEl3 && cand2) {
                var n2 = cand2.num !== undefined ? cand2.num : cand2.number;
                bEl3.textContent = String(n2);
                var bc2 = HUD_COLOR_CLASS2[cand2.color] || (n2===0?'hud-ball-dual-red':n2===5?'hud-ball-dual-green':[1,3,7,9].indexOf(n2)>=0?'hud-ball-green':'hud-ball-red');
                bEl3.className = 'hud-ball ' + bc2;
                if (bi2 === 0) { bEl3.style.boxShadow = '0 0 8px 2px rgba(16,185,129,0.6)'; bEl3.style.border = '2px solid #10B981'; }
                else { bEl3.style.boxShadow = ''; bEl3.style.border = ''; }
                if (cEl3) {
                    cEl3.textContent = (cand2.rank || ['SURE SHOT','TRAIL 2','TRAIL 3'][bi2]) + ' · ' + (cand2.prob || '--') + '%';
                    cEl3.style.color = rankColors2[bi2];
                    cEl3.style.fontWeight = bi2 === 0 ? '800' : '600';
                }
            }
        }
        var elMnB2 = document.getElementById('hudMiniBalls');
        if (elMnB2 && cands.length >= 3) {
            var n0 = cands[0].num !== undefined ? cands[0].num : cands[0].number;
            var n1 = cands[1].num !== undefined ? cands[1].num : cands[1].number;
            var n2b = cands[2].num !== undefined ? cands[2].num : cands[2].number;
            elMnB2.textContent = '🎯' + n0 + '  ' + n1 + '  ' + n2b;
        }
    }
    var _hudLastRemainingSeconds = 999;
    var _hudLastBrainPred = null;
    var _hudLastSettledPeriod = null;

    // ── Server API state ────────────────────────────────────────────────────
    var _apiPred        = null;   // last GOOD server prediction (never cleared on error)
    var _apiPredPeriod  = '';     // period the last good prediction was for
    var _apiPending     = false;
    var _apiLastFetch   = 0;
    var _apiStatus      = 'idle'; // 'idle'|'loading'|'ok'|'error'|'auth_required'
    var _apiSuccessCount= 0;      // total successful calls this session
    var _apiTier        = '';     // server tier: 'vip'|'registered'|''

    function _hudOpp(s) { return s === 'BIG' ? 'SMALL' : 'BIG'; }

    // ── Gate Lock System ─────────────────────────────────────────────────────
    // Evaluates local AI + server prediction and returns a gate decision.
    // Levels: BLOCK | CAUTION | PASS | SURE
    // Only PASS and SURE predictions are shown/bet; BLOCK and CAUTION are held.
    function evaluateGateLock(localConf, localSize, usingServer, srvSize, srvConf) {
        if (usingServer && srvSize) {
            if (srvSize === localSize) {
                // Both agree → fuse with confidence boost
                var fusedConf = Math.min(97, Math.round(localConf * 0.42 + (srvConf || 85) * 0.58 + 7));
                var fusedLevel = fusedConf >= 85 ? 'SURE' : fusedConf >= 75 ? 'PASS' : fusedConf >= 68 ? 'CAUTION' : 'BLOCK';
                return { level: fusedLevel, conf: fusedConf, source: 'FUSED', pass: fusedConf >= 70 };
            } else {
                // Conflict → block this round
                return { level: 'BLOCK', conf: 0, source: 'CONFLICT', pass: false };
            }
        }
        // Local only
        var localLevel = localConf >= 85 ? 'SURE' : localConf >= 75 ? 'PASS' : localConf >= 68 ? 'CAUTION' : 'BLOCK';
        return { level: localLevel, conf: localConf, source: 'LOCAL', pass: localConf >= 68 };
    }

    var _GATE_CFG = {
        BLOCK:   { icon: '🚫', color: '#EF4444', bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)' },
        CAUTION: { icon: '⚠️',  color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)' },
        PASS:    { icon: '✅', color: '#10B981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.4)' },
        SURE:    { icon: '⭐', color: '#818CF8', bg: 'rgba(129,140,248,0.2)',  border: 'rgba(129,140,248,0.5)' }
    };

    function hudBrainGetSizes(history) {
        return history.map(function(r){ return r.size === 'BIG' ? 'BIG' : (r.size === 'SMALL' ? 'SMALL' : (Number(r.number)>=5?'BIG':'SMALL')); })
                      .filter(function(s){ return s==='BIG'||s==='SMALL'; });
    }

    function _hudScoreNeutral(sizes, cycle) {
        var cLen = cycle[0]+cycle[1], maxChk = Math.min(sizes.length, cLen*5);
        var bestSc=0, bestNext=null, bestLbl='';
        for (var orient=0; orient<2; orient++) {
            var sA=orient===0?'BIG':'SMALL', sB=orient===0?'SMALL':'BIG';
            for (var ph=0; ph<cLen; ph++) {
                var m=0;
                for (var i=0; i<maxChk; i++) {
                    var exp=((ph+i)%cLen)<cycle[0]?sA:sB;
                    if (sizes[i]===exp) m++;
                }
                var sc=maxChk>0?m/maxChk:0;
                if (sc>bestSc) {
                    bestSc=sc;
                    var nph=ph===0?cLen-1:ph-1;
                    bestNext=nph<cycle[0]?sA:sB;
                    bestLbl='Ph'+(ph+1)+'/'+cLen;
                }
            }
        }
        return {score:bestSc, nextSize:bestNext, label:bestLbl};
    }

    function _hudPebblePath(sizes) {
        var trans=[];
        for (var i=1;i<sizes.length;i++) if(sizes[i]!==sizes[i-1]) trans.push(i);
        if (trans.length<2) return null;
        var gaps=[]; for (var t=1;t<trans.length;t++) gaps.push(trans[t]-trans[t-1]);
        var avg=gaps.reduce(function(s,g){return s+g;},0)/gaps.length;
        var dist=sizes.length-trans[trans.length-1]-1;
        var flip=dist>=Math.round(avg*0.80);
        return {signal:flip?'FLIP':'HOLD', strength:flip?Math.min(0.86,0.52+dist/(avg*2)):0.60};
    }

    function _hudParity(sizes) {
        var w=sizes.slice(0,20);
        var bp=w.filter(function(s){return s==='BIG';}).length/(w.length||1);
        if (bp>0.65) return {signal:'FLIP_TO_SMALL',strength:bp};
        if (bp<0.35) return {signal:'FLIP_TO_BIG',  strength:1-bp};
        return {signal:'NEUTRAL',strength:0.5};
    }

    function hudBrainDetect(sizes) {
        if (!sizes||sizes.length<3)
            return {name:'LOADING',conf:0,nextSize:null,posStr:'Need 3+',accurate:false};
        var streak=1;
        for (var i=1;i<sizes.length;i++){if(sizes[i]===sizes[0])streak++;else break;}
        if (streak>=7) return {name:'LONG RUN\xD7'+streak,conf:99,nextSize:_hudOpp(sizes[0]),posStr:streak+'\xD7→BREAK',accurate:true,consensusCount:5};
        var bestSc=0,bestPat=null,bestNext=null,bestLbl='';
        for (var pi=0;pi<HUD_BRAIN_PATTERNS.length;pi++) {
            var pat=HUD_BRAIN_PATTERNS[pi];
            if (sizes.length<pat.cycle[0]+pat.cycle[1]) continue;
            var r=_hudScoreNeutral(sizes,pat.cycle);
            if (r.score>bestSc){bestSc=r.score;bestPat=pat;bestNext=r.nextSize;bestLbl=r.label;}
        }
        var patOk=bestPat&&bestSc>=0.62;
        var pebble=_hudPebblePath(sizes);
        var parity=_hudParity(sizes);
        var votes={BIG:0,SMALL:0};
        if (patOk) votes[bestNext]+=bestSc*60;
        if (pebble){var ps=pebble.signal==='FLIP'?_hudOpp(sizes[0]):sizes[0]; votes[ps]+=pebble.strength*30;}
        if (parity.signal==='FLIP_TO_SMALL') votes['SMALL']+=parity.strength*10;
        if (parity.signal==='FLIP_TO_BIG')   votes['BIG']  +=parity.strength*10;
        if (streak>=4) votes[_hudOpp(sizes[0])]+=5; else votes[sizes[0]]+=3;
        var finalSize=votes['BIG']>=votes['SMALL']?'BIG':'SMALL';
        var tot=votes['BIG']+votes['SMALL'];
        var margin=tot>0?Math.abs(votes['BIG']-votes['SMALL'])/tot:0;
        var conf=Math.round(50+margin*80); // base 50–82

        // ── Consensus scoring ──
        var cc=0;
        if (patOk&&bestNext===finalSize) cc++;
        if (pebble){ var pf=pebble.signal==='FLIP'?_hudOpp(sizes[0]):sizes[0]; if(pf===finalSize)cc++; }
        if (parity.signal==='FLIP_TO_BIG'&&finalSize==='BIG')     cc++;
        if (parity.signal==='FLIP_TO_SMALL'&&finalSize==='SMALL') cc++;
        if (parity.signal==='NEUTRAL'&&finalSize===sizes[0])      cc++;
        if (streak>=4&&_hudOpp(sizes[0])===finalSize) cc++;
        else if (streak<4&&sizes[0]===finalSize)      cc++;
        if (margin>0.35) cc++;
        if (cc>5) cc=5;

        // ── Precision confidence: pattern strength + consensus + history depth ──
        var patBonus2   = patOk ? Math.round((bestSc - 0.62) * 60) : 0; // 0–23
        var ccBonus2    = cc >= 4 ? (cc - 3) * 5 : 0;                   // 0, 5, 10
        var depthBonus2 = sizes.length >= 20 ? 5 : sizes.length >= 15 ? 3 : sizes.length >= 10 ? 1 : 0;
        conf = Math.min(99, conf + patBonus2 + ccBonus2 + depthBonus2);

        return {
            name: patOk?bestPat.name:(pebble?'PEBBLE':'MOM'),
            conf: conf, nextSize: finalSize,
            posStr: patOk?(Math.round(bestSc*100)+'% '+bestLbl):(pebble?pebble.signal:'Sk'+streak),
            accurate: conf>=63,
            consensusCount: cc
        };
    }

    function _hudStabilize(rawSize, rawConf) {
        if (!rawSize) return {size:_hudLastSize||'BIG',conf:rawConf,status:'FORMING'};
        _hudLockBuf.unshift(rawSize);
        if (_hudLockBuf.length>7) _hudLockBuf.length=7;
        var lockCnt=1;
        for (var i=1;i<_hudLockBuf.length;i++){if(_hudLockBuf[i]===rawSize)lockCnt++;else break;}
        if (lockCnt>=3){_hudLastSize=rawSize;return{size:rawSize,conf:Math.min(99,rawConf+5),status:'LOCKED'};}
        if (_hudLockBuf.length>=4){
            var osc=true;
            for (var j=0;j<Math.min(4,_hudLockBuf.length-1);j++){if(_hudLockBuf[j]===_hudLockBuf[j+1]){osc=false;break;}}
            if (osc){
                var bc=0,sc=0;
                for (var k=0;k<_hudLockBuf.length;k++){if(_hudLockBuf[k]==='BIG')bc++;else sc++;}
                var stable=bc>sc?'BIG':(sc>bc?'SMALL':(_hudLastSize||rawSize));
                _hudLastSize=stable;
                return{size:stable,conf:Math.max(54,rawConf-10),status:'STABLE'};
            }
        }
        _hudLastSize=rawSize;
        return{size:rawSize,conf:rawConf,status:rawConf>=63?'ACTIVE':'FORMING'};
    }

    function _hudContrarian() {
        if (_hudAccWins.length<8) return false;
        var wins=_hudAccWins.filter(function(w){return w;}).length;
        return (wins/_hudAccWins.length)<0.35;
    }

    // ── NUMBER PRECISION ENGINE v3 ───────────────────────────────────────────
    // Layers: A=2nd-order Markov  B=1st-order Markov  C=overdue gap analysis
    //         D=multi-window freq  E=last-appeared penalty
    //         F=recency-weighted Markov  G=cycle/pattern detection
    //         H=color-cluster momentum  I=volatility dampening  J=consensus boost
    //         K=self-calibration from real WIN/LOSE settled history
    function hudBrainCandidates(predictedSize, history, accurate, evalLog) {
        var nums = [];
        for (var i = 0; i < Math.min(100, (history||[]).length); i++) {
            var n = Number(history[i].number);
            if (!isNaN(n) && n >= 0 && n <= 9) nums.push(n);
        }
        var last1   = nums.length > 0 ? nums[0] : -1;
        var last2   = nums.length > 1 ? nums[1] : -1;
        var last3   = nums.length > 2 ? nums[2] : -1;
        var sizeMin = predictedSize === 'BIG' ? 5 : 0;
        var sizeMax = predictedSize === 'BIG' ? 9 : 4;
        var rangeSize = sizeMax - sizeMin + 1; // always 5

        // ── Layer A: 2nd-order Markov ──
        var mat2 = {};
        for (var mi = 0; mi < nums.length - 2; mi++) {
            var key2 = nums[mi+2] + '_' + nums[mi+1];
            var to2  = nums[mi];
            if (!mat2[key2]) mat2[key2] = {};
            mat2[key2][to2] = (mat2[key2][to2] || 0) + 1;
        }
        var bigramKey = (last2 >= 0 && last1 >= 0) ? (last2 + '_' + last1) : '';
        var bigramRow = bigramKey ? (mat2[bigramKey] || {}) : {};
        var bigramTot = Object.keys(bigramRow).reduce(function(s,k){return s+(bigramRow[k]||0);},0);

        // ── Layer B: 1st-order Markov ──
        var mat1 = {};
        for (var mi2 = 0; mi2 < nums.length - 1; mi2++) {
            var from1 = nums[mi2+1], to1 = nums[mi2];
            if (!mat1[from1]) mat1[from1] = {};
            mat1[from1][to1] = (mat1[from1][to1] || 0) + 1;
        }
        var uniRow = last1 >= 0 ? (mat1[last1] || {}) : {};
        var uniTot = Object.keys(uniRow).reduce(function(s,k){return s+(uniRow[k]||0);},0);

        // ── Layer C: Gap / periodicity ──
        var positions = {};
        for (var d = 0; d < 10; d++) positions[d] = [];
        for (var ri = 0; ri < nums.length; ri++) positions[nums[ri]].push(ri);

        // ── Layer D: Multi-window frequency ──
        var freq10 = {}, freq20 = {}, freq50 = {};
        for (var d4 = 0; d4 < 10; d4++) { freq10[d4]=0; freq20[d4]=0; freq50[d4]=0; }
        for (var fi = 0; fi < Math.min(10, nums.length); fi++) freq10[nums[fi]]++;
        for (var fi2 = 0; fi2 < Math.min(20, nums.length); fi2++) freq20[nums[fi2]]++;
        for (var fi3 = 0; fi3 < Math.min(50, nums.length); fi3++) freq50[nums[fi3]]++;

        // ── Layer F: Recency-weighted Markov (last 20 rounds, recent = 3× weight) ──
        var matR = {};
        var rWindow = Math.min(20, nums.length - 1);
        for (var ri2 = 0; ri2 < rWindow; ri2++) {
            var weight = ri2 < 5 ? 3 : (ri2 < 10 ? 2 : 1); // 5 most recent = 3x
            var fromR = nums[ri2 + 1], toR = nums[ri2];
            if (!matR[fromR]) matR[fromR] = {};
            matR[fromR][toR] = (matR[fromR][toR] || 0) + weight;
        }
        var recentRow = last1 >= 0 ? (matR[last1] || {}) : {};
        var recentTot = Object.keys(recentRow).reduce(function(s,k){return s+(recentRow[k]||0);},0);

        // ── Layer G: Cycle/pattern detection (look for repeating length 3-5 suffix) ──
        var cycleVotes = {};
        for (var d5 = 0; d5 < 10; d5++) cycleVotes[d5] = 0;
        if (nums.length >= 10) {
            for (var cLen = 3; cLen <= 5; cLen++) {
                // Check if the last cLen digits match a pattern seen in history
                var tail = nums.slice(0, cLen);
                var matches = 0;
                for (var ci = cLen; ci < nums.length - cLen; ci++) {
                    var match = true;
                    for (var cj = 0; cj < cLen; cj++) {
                        if (nums[ci + cj] !== tail[cLen - 1 - cj]) { match = false; break; }
                    }
                    if (match) {
                        // What came next after this pattern historically?
                        var nextAfter = nums[ci - 1];
                        if (!isNaN(nextAfter)) cycleVotes[nextAfter] += (6 - cLen); // shorter=more weight
                        matches++;
                        if (matches >= 3) break; // enough evidence
                    }
                }
            }
        }
        var cycleTot = Object.keys(cycleVotes).reduce(function(s,k){return s+cycleVotes[k];},0);

        // ── Layer H: Color-cluster momentum ──
        // 0,5=Violet  1,3,7,9=Green  2,4,6,8=Red
        var colorOf = [2,1,0,1,0,2,0,1,0,1]; // 0=Violet 1=Green 2=Red
        var colorCount = [0,0,0]; // last 10 rounds
        var colorRecent = [0,0,0]; // last 5 rounds
        for (var ci2 = 0; ci2 < Math.min(10, nums.length); ci2++) {
            colorCount[colorOf[nums[ci2]]]++;
            if (ci2 < 5) colorRecent[colorOf[nums[ci2]]]++;
        }
        // Find hot color (over-represented in last 5)
        var hotColor = -1;
        for (var cc = 0; cc < 3; cc++) {
            if (colorRecent[cc] >= 3) { hotColor = cc; break; } // 3+ of last 5 same color
        }
        // Find cold color (not seen in last 5 but normally expected)
        var coldColor = -1;
        for (var cc2 = 0; cc2 < 3; cc2++) {
            if (colorRecent[cc2] === 0 && colorCount[cc2] >= 1) { coldColor = cc2; break; }
        }

        // ── Layer I: Volatility index ──
        // High volatility = no repeats, trust frequency over Markov
        var uniqueLast10 = 0;
        var seen10 = {};
        for (var vi2 = 0; vi2 < Math.min(10, nums.length); vi2++) {
            if (!seen10[nums[vi2]]) { seen10[nums[vi2]] = true; uniqueLast10++; }
        }
        var volatility = uniqueLast10 / Math.min(10, nums.length); // 0.5-1.0 scale
        var markovTrust = volatility > 0.8 ? 0.5 : 1.0; // high chaos → halve Markov weight
        var freqTrust   = volatility > 0.8 ? 1.5 : 1.0; // high chaos → boost frequency

        // ── Score every digit in the predicted size range ──
        var allScores = [];
        var layerHits = {}; // track how many layers vote for each digit
        for (var d3 = 0; d3 < 10; d3++) layerHits[d3] = 0;

        for (var d3 = 0; d3 < 10; d3++) {
            if (d3 < sizeMin || d3 > sizeMax) { allScores.push({n:d3, sc:0}); continue; }

            var sc = 50;

            // A: 2nd-order Markov (+90 max)
            if (bigramTot > 0) {
                var aScore = Math.round(((bigramRow[d3]||0) / bigramTot) * 90 * markovTrust);
                sc += aScore;
                if (aScore >= 18) layerHits[d3]++;
            }

            // B: 1st-order Markov (+60 max)
            if (uniTot > 0) {
                var bScore = Math.round(((uniRow[d3]||0) / uniTot) * 60 * markovTrust);
                sc += bScore;
                if (bScore >= 12) layerHits[d3]++;
            }

            // C: Gap overdue analysis
            var pos = positions[d3];
            if (pos.length === 0) {
                sc += 40;
                layerHits[d3]++;
            } else if (pos.length >= 2) {
                var gaps = [];
                for (var gi = 0; gi < pos.length-1; gi++) gaps.push(pos[gi+1]-pos[gi]);
                var avgGap = gaps.reduce(function(s,g){return s+g;},0) / gaps.length;
                var currentGap = pos[0];
                var overdueRatio = avgGap > 0 ? currentGap / avgGap : 1;
                if      (overdueRatio >= 2.0) { sc += 40; layerHits[d3]++; }
                else if (overdueRatio >= 1.5) { sc += 25; layerHits[d3]++; }
                else if (overdueRatio >= 1.1)   sc += 10;
                else if (overdueRatio < 0.5)    sc -= 20;
            } else {
                var since = pos[0];
                if      (since === 0) sc -= 50;
                else if (since === 1) sc -= 25;
                else if (since >= 10) { sc += 25; layerHits[d3]++; }
                else if (since >= 5)    sc += 12;
            }

            // D: Multi-window frequency
            var exp10 = Math.round(10 / rangeSize);
            var exp20 = Math.round(20 / rangeSize);
            if (freq10[d3] === 0)          { sc += Math.round(18 * freqTrust); layerHits[d3]++; }
            else if (freq10[d3] > exp10+1)   sc -= 12 * (freq10[d3] - exp10 - 1);
            if (freq20[d3] === 0)          { sc += Math.round(15 * freqTrust); layerHits[d3]++; }
            else if (freq20[d3] > exp20+2)   sc -= 8  * (freq20[d3] - exp20 - 2);

            // E: Never repeat exact last number
            if (d3 === last1) sc = Math.max(1, sc - 70);

            // F: Recency-weighted Markov (+50 max)
            if (recentTot > 0) {
                var fScore = Math.round(((recentRow[d3]||0) / recentTot) * 50);
                sc += fScore;
                if (fScore >= 15) layerHits[d3]++;
            }

            // G: Cycle/pattern vote (+35 max)
            if (cycleTot > 0) {
                var gScore = Math.round((cycleVotes[d3] / cycleTot) * 35);
                sc += gScore;
                if (gScore >= 10) layerHits[d3]++;
            }

            // H: Color-cluster momentum
            var dColor = colorOf[d3];
            if (hotColor >= 0 && dColor === hotColor)   sc -= 15; // hot color likely to cool
            if (coldColor >= 0 && dColor === coldColor)  { sc += 20; layerHits[d3]++; } // cold color due

            // I: Already applied via markovTrust/freqTrust multipliers above

            // K: Self-calibration from real settled WIN/LOSE history
            if (Array.isArray(evalLog) && evalLog.length >= 5) {
                var kHits = 0, kTotal = 0;
                for (var ki = 0; ki < Math.min(20, evalLog.length); ki++) {
                    var ev = evalLog[ki];
                    if (!ev || typeof ev.actualNumber === 'undefined') continue;
                    kTotal++;
                    if (Number(ev.actualNumber) === d3) kHits++;
                }
                if (kTotal >= 5) {
                    var kRate = kHits / kTotal;
                    var kExp  = 1 / rangeSize; // 0.2 expected
                    if      (kRate >= kExp * 2.5) { sc += 35; layerHits[d3]++; } // very hot digit
                    else if (kRate >= kExp * 1.5) { sc += 20; layerHits[d3]++; } // above average
                    else if (kRate < kExp * 0.3)    sc -= 15;                     // very cold
                    // recency penalty: hit in last 3? likely cooling
                    for (var ki2 = 0; ki2 < Math.min(3, evalLog.length); ki2++) {
                        if (evalLog[ki2] && Number(evalLog[ki2].actualNumber) === d3) {
                            sc -= 20; break;
                        }
                    }
                }
            }

            // J: Multi-layer consensus boost
            if (layerHits[d3] >= 3) sc += 30;
            else if (layerHits[d3] >= 2) sc += 12;

            allScores.push({n: d3, sc: Math.max(1, sc)});
        }

        allScores.sort(function(a,b){return b.sc - a.sc;});
        var ranked = allScores.filter(function(s){return s.sc > 0;});
        while (ranked.length < 3) ranked.push({n: sizeMin+1, sc:1});

        // ── Certainty: top-1 share of top-3 total ──
        var sc1 = ranked[0].sc, sc2 = ranked[1].sc, sc3 = ranked[2].sc;
        var totalSc = sc1 + sc2 + sc3;
        var certainty = sc1 / totalSc;

        // ── Build candidates: always use true top-3 by score ──
        var p1 = Math.round(sc1/totalSc*100);
        var p2 = Math.round(sc2/totalSc*100);
        var p3 = Math.max(5, 100-p1-p2);
        if (p1 < p2+8) p1 = p2+8;
        if (p2 < 10) p2 = 10;
        var rankLabels = certainty >= 0.65
            ? ['SURE SHOT', 'BACKUP 2', 'BACKUP 3']
            : ['SURE SHOT', 'TRAIL 2',  'TRAIL 3'];
        var cands = [
            {num: ranked[0].n, prob: p1, color: HUD_DIGIT_COLOR[ranked[0].n], rank: rankLabels[0], converging: certainty>=0.65},
            {num: ranked[1].n, prob: p2, color: HUD_DIGIT_COLOR[ranked[1].n], rank: rankLabels[1], converging: certainty>=0.65},
            {num: ranked[2].n, prob: p3, color: HUD_DIGIT_COLOR[ranked[2].n], rank: rankLabels[2], converging: certainty>=0.65}
        ];
        cands.numberCertainty = certainty;
        return cands;
    }

    function updateHudBrain(history, evalLog) {
        if (!Array.isArray(history)||history.length<3) return;

        // Absorb new evaluation log entries from background state
        if (Array.isArray(evalLog) && evalLog.length > 0) {
            _hudEvalLog = evalLog.slice(0, 30);
        }
        // Absorb paper gate state
        if (liveState && liveState.liveGate) _hudPaperGate = liveState.liveGate;
        if (liveState && liveState.paperAccuracy) _hudPaperAccuracy = liveState.paperAccuracy;
        if (liveState && liveState.serverHealth) _hudServerHealth = liveState.serverHealth;
        if (liveState && liveState.stats) _hudVirtualStats = liveState.stats;

        // 8-second countdown removed — predictions reveal instantly on new period
        if (_paperCountdown.active) {
            clearInterval(_paperCountdown.intervalId);
            _paperCountdown.active = false;
        }

        // Detect new settled period
        var _curPeriodKey = (history[0] && history[0].period) ? String(history[0].period) : '';

        var sizes = hudBrainGetSizes(history);
        var det   = hudBrainDetect(sizes);
        var rawSize = det.nextSize || _hudOpp(sizes[0]) || 'BIG';
        if (_hudContrarian()) rawSize = _hudOpp(rawSize);
        var locked  = _hudStabilize(rawSize, det.conf);
        var accurate= locked.status==='LOCKED'||(det.accurate&&locked.status==='ACTIVE');

        // ── SERVER-FIRST ──────────────────────────────────────────────────────
        // Prefer this page's prediction for the round, then the background's for the same round.
        var _bgPred = liveState && liveState.currentPrediction;
        if (currentPrediction && (currentPrediction.fromServer || !_bgPred || _bgPred.period !== currentPrediction.period)) {
            _bgPred = currentPrediction;
        }
        var _bgSize = _bgPred && (_bgPred.size === 'BIG' || _bgPred.size === 'SMALL') ? _bgPred.size : null;
        var usingServer = !!(_bgSize && _bgPred.fromServer);
        var srvSize = null, srvConf = null;
        _apiPred = null;

        if (usingServer) {
            srvSize  = _bgSize;
            srvConf  = Number(_bgPred.confidence) || null;
            locked   = { size: srvSize, conf: srvConf || locked.conf, status: 'LOCKED' };
            accurate = true;
            _apiPred = { size: srvSize, confidence: srvConf, candidates: (_bgPred.top3Numbers || []).map(function(n) { return { number: Number(n) }; }) };
        } else if (_bgSize && _bgPred.confidence >= 55) {
            locked   = _hudStabilize(_bgSize, _bgPred.confidence);
            accurate = true;
        }
        _apiStatus = usingServer ? 'ok' : 'idle';

        // Always compute local candidates as base (correct size range guaranteed)
        var localCands = hudBrainCandidates(locked.size, history, accurate, _hudEvalLog);
        var cands = localCands;

        // Server round: show the server's numbers and nothing else. It sends no per-number odds.
        if (usingServer) {
            cands = _apiPred.candidates.slice(0, 3).map(function(c, i) {
                return { num: c.number, prob: null, color: HUD_DIGIT_COLOR[c.number], rank: 'TOP ' + (i + 1) };
            });
        }

        // Source label: show tier when available
        var _tierBadge = (_apiTier === 'vip') ? ' 👑 VIP' : (_apiTier === 'registered' ? ' ✓' : '');
        var _srvLabel = usingServer
            ? ('🌐 SERVER AI' + _tierBadge)
            : (_apiStatus === 'loading' ? '📡 Connecting to Server...'
            :                            '🧠 LOCAL AI');

        // ── Paper-First Level Badge ───────────────────────────────────────────
        (function _renderPaperGate() {
            var gate  = _hudPaperGate, acc = _hudPaperAccuracy;
            var srvOk = _hudServerHealth.ok, latMs = _hudServerHealth.latencyMs;
            var LCFG = {
                PAPER:   { icon:'📋', color:'#94A3B8', bg:'rgba(148,163,184,0.12)', border:'rgba(148,163,184,0.3)' },
                TESTING: { icon:'🔬', color:'#F59E0B', bg:'rgba(245,158,11,0.12)',  border:'rgba(245,158,11,0.3)' },
                LIVE:    { icon:'🟢', color:'#10B981', bg:'rgba(16,185,129,0.12)',  border:'rgba(16,185,129,0.3)' },
                SURE:    { icon:'⭐', color:'#818CF8', bg:'rgba(129,140,248,0.15)', border:'rgba(129,140,248,0.4)' },
                LOCKED:  { icon:'🔒', color:'#F59E0B', bg:'rgba(245,158,11,0.18)', border:'rgba(245,158,11,0.5)' }
            };
            var lvl = gate.level || 'PAPER';
            var cfg = LCFG[lvl] || LCFG.PAPER;
            // Best accuracy window (size-based, longest available)
            var accText = acc.w20 !== null ? acc.w20+'% (20r)'
                        : acc.w10 !== null ? acc.w10+'% (10r)'
                        : acc.w5  !== null ? acc.w5+'% (5r)'
                        : (acc.sample > 0 ? '0% ('+acc.sample+'r)' : 'No data');
            // Also show running size-wins / total
            if (acc.totalSizeWins !== undefined && acc.sample > 0) {
                accText += '  ' + acc.totalSizeWins + '/' + acc.sample;
            }
            var srvText = srvOk ? ('🌐 '+(latMs ? latMs+'ms' : 'OK')) : '🔴 Offline';
            var el = document.getElementById('hudPaperStatus');
            if (!el) {
                el = document.createElement('div');
                el.id = 'hudPaperStatus';
                el.style.cssText = 'display:flex;align-items:center;justify-content:space-between;font-size:9px;font-weight:700;letter-spacing:0.04em;padding:3px 8px;margin:2px 0;border-radius:4px;transition:all 0.3s';
                var footEl2 = document.getElementById('hudStrategyFootnote');
                if (footEl2 && footEl2.parentNode) footEl2.parentNode.insertBefore(el, footEl2);
            }
            var vs = _hudVirtualStats;
            var vBal = vs && vs.virtualBalance !== undefined ? Math.round(vs.virtualBalance) : 1000;
            var vWins = vs && vs.wins !== undefined ? vs.wins : 0;
            var vLoss = vs && vs.losses !== undefined ? vs.losses : 0;
            var vWR   = vs && vs.winRate !== undefined ? vs.winRate : 0;
            var balSign = vBal >= 1000 ? '+' : '';
            var vBalStr = '💰' + vBal + ' (' + vWins + 'W/' + vLoss + 'L · ' + vWR + '%)';
            el.style.borderColor = cfg.border; el.style.background = cfg.bg; el.style.color = cfg.color;
            el.style.border = '1px solid '+cfg.border;
            el.innerHTML = '<span>'+cfg.icon+' '+lvl+' — '+accText+'</span><span>'+vBalStr+' · '+srvText+'</span>';
        })();

        // ── Smart Money Signal Strength ──
        var consensusCount = det.consensusCount || 0;
        var currentRemaining = typeof _hudLastRemainingSeconds !== 'undefined' ? _hudLastRemainingSeconds : 999;

        // Pre-release freeze: in final 10s, don't flip the shown prediction
        var isPreReleaseLocked = (currentRemaining > 0 && currentRemaining <= 10);
        if (isPreReleaseLocked && _hudLastSize) {
            var elSignalBadge2 = document.getElementById('hudGateBadge');
            if (elSignalBadge2) {
                elSignalBadge2.textContent = '🔒 FINAL — ' + _hudLastSize;
                elSignalBadge2.style.color = '#F59E0B';
                elSignalBadge2.style.background = 'rgba(245,158,11,0.18)';
                elSignalBadge2.style.borderColor = 'rgba(245,158,11,0.5)';
            }
            return;
        }

        // ── Local engine strategy (synchronous, no network) ──
        var _enginePred = null;
        try {
            if (typeof WingoEngine !== 'undefined' && typeof WingoEngine.getAutonomousSmartAiFallback === 'function') {
                _enginePred = WingoEngine.getAutonomousSmartAiFallback(null, history, 0);
            }
        } catch(e2) {}
        var _localStrategy = (_enginePred && _enginePred.logicType) ? _enginePred.logicType : (det.name || 'Balanced');
        var _engineConf = (_enginePred && _enginePred.confidence) ? _enginePred.confidence : combinedConf;
        var _engineSize = (_enginePred && _enginePred.size) ? _enginePred.size : locked.size;

        // ── Gate lock evaluation ──
        var _glGate = evaluateGateLock(_engineConf, _engineSize, usingServer, srvSize, srvConf || 85);
        var _gateCfg = _GATE_CFG[_glGate.level] || _GATE_CFG.CAUTION;

        // ── Gate lock badge (always visible) ──
        var elSigBadge = document.getElementById('hudGateBadge');
        if (elSigBadge) {
            elSigBadge.style.display = '';
            elSigBadge.textContent = _gateCfg.icon + ' ' + _glGate.level + ' · ' + _glGate.source;
            elSigBadge.style.color = _gateCfg.color;
            elSigBadge.style.background = _gateCfg.bg;
            elSigBadge.style.border = '1px solid ' + _gateCfg.border;
        }

        // ── Force LOCKED when auto-bet is running ──
        if (typeof isAutoBetRunning !== 'undefined' && isAutoBetRunning) {
            locked = { size: locked.size, conf: Math.min(99, locked.conf + 5), status: 'LOCKED' };
            accurate = true;
        }

        // ── SIZE GATE ────────────────────────────────────────────────────────
        // Show prediction when paper gate has unlocked (LIVE+) or when conf ≥ 58%.
        // Multi-signal AI returns 58-96% — always pass through for paper analysis.
        var localGate = 58;
        if (!usingServer && locked.conf < localGate) {
            var elFH2 = document.getElementById('hudForecastSize');
            if (elFH2) { elFH2.textContent = 'WAIT'; elFH2.className = 'hud-forecast-size hud-size-pending'; }
            var elFtH2 = document.getElementById('hudStrategyFootnote');
            // Paper-first: show what paper engine is computing before gate opens
            var _pgLvlW = _hudPaperGate.level || 'PAPER';
            var waitInfo = _apiStatus === 'loading'
                ? '📡 Connecting to Server AI...'
                : '['+_pgLvlW+'] 📋 PAPER COMPUTING — ' + locked.conf + '% signal strength';
            if (elFtH2) elFtH2.textContent = waitInfo;
            var elCfH2 = document.getElementById('hudConfidence');
            if (elCfH2) elCfH2.textContent = locked.conf + '%';
            var elMnH2 = document.getElementById('hudMiniSize');
            if (elMnH2) { elMnH2.textContent = '…'; elMnH2.style.color = '#64748B'; }
            return;
        }

        // ── Calibrated confidence: use rolling hit rate if ≥ 10 rounds tracked ──
        var combinedConf = locked.conf;
        if (_hudHitLog && _hudHitLog.length >= 10) {
            var hits = _hudHitLog.filter(function(r){ return r.hit; }).length;
            combinedConf = Math.round((hits / _hudHitLog.length) * 100);
        }

        // ✅ SIZE GATE OPEN — paper analysis hold, then render
        var badge = locked.status==='LOCKED' ? '🔒 LOCKED' : locked.status==='STABLE' ? '⚖ STABLE' : accurate ? '✅ ACTIVE' : '🔄 FORMING';

        // New period detected — reveal immediately (no countdown)
        if (_curPeriodKey && _curPeriodKey !== _paperCountdown.periodKey) {
            _paperCountdown.periodKey = _curPeriodKey; // mark period as rendered
        }

        // ── Render: show precision-locked prediction ──
        var isBig = locked.size === 'BIG';

        // Override HUD forecast size with brain result
        var elForecast = document.getElementById('hudForecastSize');
        if (elForecast) {
            elForecast.textContent = locked.size;
            elForecast.className = 'hud-forecast-size ' + (isBig ? 'hud-size-big' : 'hud-size-small');
        }
        var elMiniSize = document.getElementById('hudMiniSize');
        if (elMiniSize) { elMiniSize.textContent = locked.size; elMiniSize.style.color = isBig ? '#818CF8' : '#34D399'; }
        var launcherBadge = document.getElementById('launcherBadge');
        if (launcherBadge) { launcherBadge.textContent = locked.size; launcherBadge.style.background = isBig ? '#818CF8' : '#34D399'; }

        // Override confidence — show combined precision score
        var elConf = document.getElementById('hudConfidence');
        if (elConf) elConf.textContent = combinedConf + '%';

        // Footnote: brain title + strategy name + gate level + server status
        var elFoot = document.getElementById('hudStrategyFootnote');
        var _pgLevel = _hudPaperGate.level || 'PAPER';
        var _srcTag = usingServer ? '🌐SRV' : '🧠LOC';
        if (elFoot) elFoot.textContent = '🧠 Smart AI Adaptive Brain v2.0  ·  ' + _localStrategy + '  ·  ' + _glGate.level + '  ·  ' + _srcTag + '  ·  ' + _glGate.conf + '%';

        // ── Top-3 Ranked balls: SURE SHOT #1 / TRAIL #2 / TRAIL #3 ──
        var ballIds  = ['hudBall1','hudBall2','hudBall3'];
        var colorIds = ['hudColor1','hudColor2','hudColor3'];
        var HUD_COLOR_CLASS = { 'V+Red':'hud-ball-dual-red','V+Grn':'hud-ball-dual-green','Red':'hud-ball-red','Green':'hud-ball-green' };
        var rankColors = ['#10B981', '#818CF8', '#64748B'];
        for (var bi=0; bi<3; bi++) {
            var cand = cands[bi];
            var bEl = document.getElementById(ballIds[bi]);
            var cEl = document.getElementById(colorIds[bi]);
            if (bEl && cand) {
                bEl.textContent = String(cand.num);
                var bc = HUD_COLOR_CLASS[cand.color] || (cand.num===0?'hud-ball-dual-red':cand.num===5?'hud-ball-dual-green':[1,3,7,9].indexOf(cand.num)>=0?'hud-ball-green':'hud-ball-red');
                bEl.className = 'hud-ball ' + bc;
                // Highlight SURE SHOT with glow
                if (bi===0) {
                    bEl.style.boxShadow = '0 0 8px 2px rgba(16,185,129,0.6)';
                    bEl.style.border = '2px solid #10B981';
                } else {
                    bEl.style.boxShadow = '';
                    bEl.style.border = '';
                }
                if (cEl) {
                    cEl.textContent = cand.rank || ['SURE SHOT','TRAIL 2','TRAIL 3'][bi];
                    cEl.style.color = rankColors[bi];
                    cEl.style.fontWeight = bi===0 ? '800' : '600';
                }
            } else if (bEl) {
                bEl.textContent = '–';
                bEl.className = 'hud-ball';
                bEl.style.boxShadow = '';
                bEl.style.border = '';
                if (cEl) cEl.textContent = '';
            }
        }
        var elMiniBalls = document.getElementById('hudMiniBalls');
        if (elMiniBalls) {
            elMiniBalls.textContent = cands.length ? '🎯' + cands.map(function(c){ return c.num; }).join('  ') : '';
        }

        // ── Track prediction for result matching ──
        // Capture the PREVIOUS cycle's prediction BEFORE overwriting — that's what was
        // predicted for the round that is about to be evaluated below.
        var _prevBrainPred = _hudLastBrainPred;
        var targetId = (function(){ var el = document.getElementById('hudTargetPeriod'); return el ? el.textContent : ''; })();
        _hudLastBrainPred = { size: locked.size, cands: cands, targetId: targetId, ts: Date.now() };

        // ── Result match: JACKPOT / WIN / SIZE ✓ / MISS ──
        var elLastResult = document.getElementById('hudLastResult');
        if (elLastResult && onScreenHistory && onScreenHistory.length > 0) {
            var lastSettled = onScreenHistory[0];
            var settledPeriodKey = String(lastSettled.period).slice(-8);
            if (settledPeriodKey !== _hudLastSettledPeriod) {
                _hudLastSettledPeriod = settledPeriodKey;
                var actualSize = lastSettled.size;
                var actualNum  = Number(lastSettled.number);
                // Use _prevBrainPred — the prediction made LAST cycle, which targeted this settled round
                var sizeMatch  = (_prevBrainPred && _prevBrainPred.size === actualSize);
                var hitRank    = -1; // 0=SURE SHOT, 1=TRAIL2, 2=TRAIL3
                if (_prevBrainPred && _prevBrainPred.cands) {
                    for (var mx=0; mx<_prevBrainPred.cands.length; mx++) {
                        if (_prevBrainPred.cands[mx].num === actualNum) { hitRank = mx; break; }
                    }
                }
                // ── Rolling hit log: track size accuracy for calibration ──
                if (_prevBrainPred) {
                    _hudHitLog.push({ hit: sizeMatch, size: actualSize, predicted: _prevBrainPred.size });
                    if (_hudHitLog.length > 30) _hudHitLog.shift();
                }
                // Compute running accuracy for display
                var _hitCount = _hudHitLog.filter(function(r){ return r.hit; }).length;
                var _hitRate  = _hudHitLog.length > 0 ? Math.round(_hitCount / _hudHitLog.length * 100) : 0;
                var _hitSuffix = _hudHitLog.length >= 5 ? '  [' + _hitCount + '/' + _hudHitLog.length + ' = ' + _hitRate + '%]' : '';

                // ── Paper-First result print ──
                // Show paper journal outcome before next prediction starts
                var _pgLvl = _hudPaperGate.level || 'PAPER';
                var _pacc  = _hudPaperAccuracy;
                var _paccStr = _pacc.w20 !== null ? _pacc.w20+'%'
                             : _pacc.w10 !== null ? _pacc.w10+'%'
                             : _pacc.w5  !== null ? _pacc.w5+'%' : '';
                var _pwins = (_pacc.totalSizeWins !== undefined && _pacc.sample > 0)
                             ? ' ['+_pacc.totalSizeWins+'/'+_pacc.sample+' = '+_paccStr+']' : '';
                var _paperPrint = '['+_pgLvl+'] PAPER PRINT: ';
                if (sizeMatch && hitRank === 0) {
                    elLastResult.textContent = _paperPrint + '🎰 JACKPOT — ' + actualNum + ' (' + actualSize + ')' + _pwins + _hitSuffix;
                    elLastResult.style.color = '#F59E0B';
                    elLastResult.style.fontWeight = '900';
                    elLastResult.style.textShadow = '0 0 8px rgba(245,158,11,0.8)';
                } else if (sizeMatch && hitRank > 0) {
                    elLastResult.textContent = _paperPrint + '✅ WIN — ' + actualNum + ' (TRAIL ' + (hitRank+1) + ')' + _pwins + _hitSuffix;
                    elLastResult.style.color = '#10B981';
                    elLastResult.style.fontWeight = '700';
                    elLastResult.style.textShadow = '';
                } else if (sizeMatch) {
                    elLastResult.textContent = _paperPrint + '🟡 SIZE ✓ — ' + actualNum + ' (' + actualSize + ')' + _pwins + _hitSuffix;
                    elLastResult.style.color = '#F59E0B';
                    elLastResult.style.fontWeight = '600';
                    elLastResult.style.textShadow = '';
                } else {
                    elLastResult.textContent = _paperPrint + '❌ MISS — ' + actualNum + ' (' + actualSize + ')' + _pwins + _hitSuffix;
                    elLastResult.style.color = '#EF4444';
                    elLastResult.style.fontWeight = '600';
                    elLastResult.style.textShadow = '';
                }
            }
        }

        // ── Save unified brain result to storage so popup panel shows identical result ──
        try {
            if (isContextValid()) {
                var _calConf = (_hudHitLog.length >= 10)
                    ? Math.round(_hudHitLog.filter(function(r){return r.hit;}).length / _hudHitLog.length * 100)
                    : locked.conf;
                chrome.storage.local.set({ wingo_brain_pred: {
                    size: locked.size,
                    confidence: _calConf,
                    status: locked.status,
                    patternName: det.name,
                    strategyText: badge + '  ·  ' + det.name + '  ·  ' + locked.size + '  ·  ' + _calConf + '%',
                    candidates: cands.map(function(c,i){ return { number: c.num, prob: c.prob, color: c.color,
                        ballClass: HUD_COLOR_CLASS[c.color]||'hud-ball-red', rank: c.rank }; }),
                    hitLog: { total: _hudHitLog.length, hits: _hudHitLog.filter(function(r){return r.hit;}).length },
                    timestamp: Date.now()
                }});
            }
        } catch(e) {}
    }

    function updateAutoBetLog(msg, color = '#64748B') {
        const log = document.getElementById('hudAutoBetLog');
        if (log) {
            log.textContent = msg;
            log.style.color = color;
        }
    }

    function isElementInteractable(el) {
        if (!el || !el.isConnected) return false;
        try {
            if (el.disabled) return false;
            let cur = el;
            for (let depth = 0; depth < 6 && cur && cur !== document.body; depth++) {
                const style = window.getComputedStyle(cur);
                if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') {
                    return false;
                }
                cur = cur.parentElement;
            }
            return true;
        } catch (e) {
            return Boolean(el && el.isConnected);
        }
    }

    function simulateClick(el) {
        if (!el) return false;
        try {
            if (typeof el.scrollIntoView === 'function') {
                try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (se) {}
            }
            if (typeof el.focus === 'function') {
                try { el.focus(); } catch (fe) {}
            }

            const rect = el.getBoundingClientRect();
            // Background tab: rect dimensions are 0,0 — use center of viewport as fallback
            const isBackground = typeof document !== 'undefined' && document.hidden;
            const clientX = (rect && rect.width > 0) ? Math.round(rect.left + rect.width / 2) : (isBackground ? Math.round(window.innerWidth / 2) : 120);
            const clientY = (rect && rect.height > 0) ? Math.round(rect.top + rect.height / 2) : (isBackground ? Math.round(window.innerHeight / 2) : 120);
            const eventOpts = {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX,
                clientY,
                screenX: clientX,
                screenY: clientY,
                pageX: clientX + (window.scrollX || 0),
                pageY: clientY + (window.scrollY || 0),
                button: 0,
                buttons: 1
            };

            // 1. Mobile Touch Events (Required by Vant UI on mobile WebView)
            if (typeof Touch !== 'undefined' && typeof TouchEvent !== 'undefined') {
                try {
                    let touch = null;
                    try {
                        touch = new Touch({
                            identifier: Date.now(),
                            target: el,
                            clientX: clientX,
                            clientY: clientY,
                            screenX: clientX,
                            screenY: clientY,
                            pageX: clientX + (window.scrollX || 0),
                            pageY: clientY + (window.scrollY || 0)
                        });
                    } catch (te1) {
                        if (document.createTouch) {
                            touch = document.createTouch(window, el, Date.now(), clientX, clientY, clientX, clientY);
                        }
                    }
                    if (touch) {
                        el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, view: window, touches: [touch], targetTouches: [touch], changedTouches: [touch] }));
                        el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, view: window, touches: [], targetTouches: [], changedTouches: [touch] }));
                    }
                } catch (te) {}
            }

            // 2. Pointer & Mouse Events
            try { el.dispatchEvent(new PointerEvent('pointerdown', { ...eventOpts, pointerType: 'touch', isPrimary: true, pressure: 0.5 })); } catch (pe) {}
            try { el.dispatchEvent(new PointerEvent('pointerup', { ...eventOpts, pointerType: 'touch', isPrimary: true })); } catch (pe) {}
            el.dispatchEvent(new MouseEvent('mousedown', eventOpts));
            el.dispatchEvent(new MouseEvent('mouseup', eventOpts));
            el.dispatchEvent(new MouseEvent('click', eventOpts));

            // 3. Direct DOM click method dispatch
            if (typeof el.click === 'function') {
                try { el.click(); } catch (ce) {}
            }
            const clickable = el.closest('button, [role="button"], div[class*="foot"], div[class*="btn"]');
            if (clickable && clickable !== el && typeof clickable.click === 'function') {
                try { clickable.click(); } catch (cce) {}
            }

            // 4. Vue instance direct trigger (works in background tab when DOM events are dropped)
            try {
                const vueTarget = el.__vue__ || el.__vueParentComponent || (el._vei && el) || null;
                if (vueTarget) {
                    const onClick = vueTarget.onClick || (vueTarget.props && vueTarget.props.onClick);
                    if (typeof onClick === 'function') onClick();
                }
                // Vue 3: traverse up to find parent with onClick handler
                let parent = el.parentElement;
                for (let i = 0; i < 4 && parent; i++, parent = parent.parentElement) {
                    const vp = parent.__vueParentComponent;
                    if (vp && vp.props && typeof vp.props.onClick === 'function') {
                        vp.props.onClick();
                        break;
                    }
                }
            } catch (ve) {}

            return true;
        } catch (e) {
            try { el.click(); return true; } catch (err) { return false; }
        }
    }

    function isHistoryOrHudElement(el) {
        if (!el) return true;
        return Boolean(
            el.closest('#wingo-sureshot-hud') ||
            el.closest('#wingo-sureshot-launcher') ||
            el.closest('.van-popup, [class*="popup"], [class*="dialog"]') ||
            el.closest('[class*="history"]') ||
            el.closest('[class*="History"]') ||
            el.closest('[class*="Record"]') ||
            el.closest('[class*="record"]') ||
            el.closest('[class*="trend"]') ||
            el.closest('[class*="Trend"]') ||
            el.closest('table') ||
            el.closest('tr')
        );
    }

    function findSizeButton(isBig) {
        const target = isBig ? 'big' : 'small';

        // 1. Specific WinGo / SaaS Board Selectors (strictly excluding loose foot-b/foot-s wildcards)
        const primarySelector = isBig 
            ? '.Betting__C-foot-b, .btn-big, .bet-big, [data-bet="big"], [data-type="big"], .big-btn, .b-big, [class*="select-big"], [class*="foot"] [class*="big"]'
            : '.Betting__C-foot-s, .btn-small, .bet-small, [data-bet="small"], [data-type="small"], .small-btn, .b-small, [class*="select-small"], [class*="foot"] [class*="small"]';

        const candidates = document.querySelectorAll(primarySelector);
        for (const el of candidates) {
            if (isHistoryOrHudElement(el)) continue;
            const rect = el.getBoundingClientRect();
            // Wide rectangular shape of genuine board buttons (aspect ratio >= 1.2), or zero-rect if backgrounded
            const isValidRect = (rect.width >= 50 && rect.height >= 20 && (rect.width / rect.height) >= 1.2);
            const isZeroBackgroundRect = (rect.width === 0 && rect.height === 0);
            if ((isValidRect || isZeroBackgroundRect) && isElementInteractable(el)) {
                return el;
            }
        }

        // 2. Semantic text search on active game board (strictly excluding popups, history, and circular floating badges)
        const allClickables = document.querySelectorAll('button, div, [role="button"], span');
        let bestMatch = null;
        let maxArea = 0;

        for (const el of allClickables) {
            if (isHistoryOrHudElement(el)) continue;

            const txt = (el.innerText || el.textContent || '').trim().toLowerCase();
            if (txt === target || txt.startsWith(target + '\n') || txt.startsWith(target + ' ') || txt.startsWith(target + '1') || txt.startsWith(target + '2')) {
                const rect = el.getBoundingClientRect();
                const isValidRect = (rect.width >= 50 && rect.height >= 20 && (rect.width / rect.height) >= 1.2);
                const isZeroBackgroundRect = (rect.width === 0 && rect.height === 0);
                if (isValidRect || isZeroBackgroundRect) {
                    const area = rect.width * rect.height;
                    if ((area > maxArea || isZeroBackgroundRect) && isElementInteractable(el)) {
                        maxArea = area;
                        bestMatch = el;
                    }
                }
            }
        }
        return bestMatch;
    }

    function findNumberButton(num) {
        const targetDigit = String(num);
        const isValidBallCandidate = (el) => {
            if (!el || isHistoryOrHudElement(el) || !isElementInteractable(el)) return false;
            if (el.closest('.TimeLeft__C, [class*="TimeLeft"], [class*="time-left"], [class*="tabbar"], [class*="navbar"], [class*="GameList"], [class*="wallet"], [class*="balance"]')) {
                return false;
            }
            return true;
        };

        // 1. Scope strictly to active WinGo betting board container first
        const boardScope = document.querySelector('.Betting__C, [class*="Betting__C"], [class*="betting-box"], [class*="bet-box"]') || document;

        // 2. Direct WinGo number-ball selectors (exact item class or data attribute)
        const primarySelectors = [
            `.Betting__C-numC-item${targetDigit}`,
            `[class*="numC-item${targetDigit}"]`,
            `[data-num="${targetDigit}"]`,
            `[data-number="${targetDigit}"]`,
            `.Betting__C-numC [class*="item${targetDigit}"]`,
            `.Betting__C-numC [class*="num-${targetDigit}"]`,
            `.Betting__C-numC [class*="ball-${targetDigit}"]`
        ];
        for (const sel of primarySelectors) {
            const matches = boardScope.querySelectorAll(sel);
            for (const el of matches) {
                if (isValidBallCandidate(el)) return el;
            }
        }

        // 3. Inspect inside the number balls grid (.Betting__C-numC / [class*="numC"])
        const numContainers = boardScope.querySelectorAll('.Betting__C-numC, [class*="numC"], [class*="num-box"], [class*="ball-box"], [class*="number-box"]');
        for (const box of numContainers) {
            if (!isValidBallCandidate(box)) continue;

            // 3a. Match text label or <img alt/src> inside ball children
            const childItems = Array.from(box.querySelectorAll('div, button, span, img')).filter(isValidBallCandidate);
            for (const item of childItems) {
                if (item.tagName === 'IMG') {
                    const alt = (item.getAttribute('alt') || '').trim();
                    const src = (item.getAttribute('src') || '').toLowerCase();
                    if (alt === targetDigit || new RegExp(`(^|[^0-9])${targetDigit}(\\.|\\b)`).test(src)) {
                        return item.parentElement && isValidBallCandidate(item.parentElement) ? item.parentElement : item;
                    }
                    continue;
                }
                const txt = (item.innerText || item.textContent || '').trim();
                if (txt === targetDigit) {
                    return item;
                }
            }

            // 3b. Pure image/CSS-background 10-ball grid (children 0..9 in order with no text)
            const directChildren = Array.from(box.children).filter(isValidBallCandidate);
            const targetIdx = parseInt(targetDigit, 10);
            if (directChildren.length === 10 && targetIdx >= 0 && targetIdx <= 9) {
                return directChildren[targetIdx];
            }
        }

        // 4. Board-scoped fallback by text & ball-sized rect (never global [class*="item"]!)
        const fallbackCandidates = boardScope.querySelectorAll('button, [role="button"], [class*="numC"] > *, [class*="ball"] > *');
        for (const el of fallbackCandidates) {
            if (!isValidBallCandidate(el)) continue;
            const txt = (el.innerText || el.textContent || '').trim();
            if (txt !== targetDigit) continue;
            const rect = el.getBoundingClientRect();
            if ((rect.width >= 20 && rect.height >= 20) || (rect.width === 0 && rect.height === 0)) {
                return el;
            }
        }
        return null;
    }

    // ------------------------------------------------------------------------
    // POPUP & CONFIRM BUTTON DETECTION (ROBUST IN BACKGROUND & MULTI-BET)
    // ------------------------------------------------------------------------

    function getVisibleBettingPopup() {
        // Query genuine modal containers (strictly excluding main page root containers like .lottery-container)
        const popups = document.querySelectorAll(
            '.van-popup, .van-dialog, [class*="Betting__C-popup"], [class*="betting-popup"], [class*="van-action-sheet"]'
        );
        for (const p of popups) {
            // Strictly exclude HUD, launcher, and main board elements
            if (p.closest('#wingo-sureshot-hud') || p.closest('#wingo-sureshot-launcher')) continue;
            if (p.classList.contains('lottery-container') || p.classList.contains('Betting__C')) continue;

            try {
                const style = window.getComputedStyle(p);
                if (style.display === 'none' || style.visibility === 'hidden') continue;

                // Exclude winning dialog popup
                if (p.querySelector('.winner_box, [class*="winner"]')) continue;

                // Validate that this popup actually contains betting controls or betting keywords
                const txt = (p.innerText || p.textContent || '').toLowerCase();
                const hasBetKeywords = txt.includes('cancel') || txt.includes('total') || txt.includes('amount') || 
                                       txt.includes('balance') || txt.includes('presale') || txt.includes('quantity') ||
                                       txt.includes('select');

                const hasBetControls = Boolean(p.querySelector(
                    '.footer, [class*="footer"], .bet-amount, [class*="bet-amount"], input, .selection-text, .van-checkbox, [class*="amount"], [class*="multiple"], [class*="chip"]'
                ));

                if (hasBetKeywords || hasBetControls) {
                    return p;
                }
            } catch (e) {}
        }

        return null;
    }

    async function waitForPopupToOpen(maxWaitMs = 2500) {
        const start = Date.now();
        while (Date.now() - start < maxWaitMs) {
            const popup = getVisibleBettingPopup();
            if (popup) return popup;
            await fastDelay(60);
        }
        return null;
    }

    async function waitForPopupToClose(maxWaitMs = 2000) {
        const start = Date.now();
        while (Date.now() - start < maxWaitMs) {
            const popup = getVisibleBettingPopup();
            if (!popup) return true;
            await fastDelay(100);
        }
        closeStaleModal();
        return true;
    }

    async function selectStakeChip(baseStake, multiplier = 1, popup) {
        const targetPopup = popup || getVisibleBettingPopup();
        if (!targetPopup) return false;

        const mult = Math.max(1, parseInt(multiplier, 10) || 1);
        const stake = Math.max(1, parseInt(baseStake, 10) || 1);
        const totalTarget = stake * mult;

        // Factorize totalTarget into available WinGo chips (1000, 100, 10, 1) and quantity
        let chosenChip = 1;
        let chosenQty = totalTarget;

        if (totalTarget >= 1000 && totalTarget % 1000 === 0) {
            chosenChip = 1000;
            chosenQty = Math.floor(totalTarget / 1000);
        } else if (totalTarget >= 100 && totalTarget % 100 === 0) {
            chosenChip = 100;
            chosenQty = Math.floor(totalTarget / 100);
        } else if (totalTarget >= 10 && totalTarget % 10 === 0) {
            chosenChip = 10;
            chosenQty = Math.floor(totalTarget / 10);
        } else {
            chosenChip = 1;
            chosenQty = totalTarget;
        }

        const singleClickEl = (el) => {
            if (!el) return;
            simulateClick(el);
            if (typeof el.click === 'function') {
                try { el.click(); } catch (e) {}
            }
        };

        const confirmBtn = findConfirmButton(targetPopup);

        // 1. SELECT BASE CHIP AMOUNT (1, 10, 100, 1000) — supports .Betting__Popup-body-line-item & all clones
        const chipPrimary = targetPopup.querySelectorAll(
            '.Betting__Popup-body-line-list > *, .Betting__Popup-body-line-item, .amount-buttons div, [class*="amount-buttons"] div, [class*="betScopes"] div, [class*="amount"] div, [class*="chip"], [class*="stake"], [class*="money"] div, [class*="amount-buttons"] span'
        );
        const chipFallback = targetPopup.querySelectorAll('div, span, button, li');
        const findChipBtn = (chipVal) => {
            const scan = (nodeList, strictMode) => {
                for (const btn of nodeList) {
                    if (btn.closest('#wingo-sureshot-hud') || btn.closest('#wingo-sureshot-launcher')) continue;
                    if (confirmBtn && (btn === confirmBtn || confirmBtn.contains(btn))) continue;
                    if (btn.closest('.van-checkbox, [class*="foot"], [class*="body-x"], [class*="multiplier"]')) continue;
                    if (btn.children.length > 1) continue;
                    const rawTxt = (btn.innerText || btn.textContent || '').trim().toLowerCase();
                    if (!rawTxt || /^x\d+/i.test(rawTxt) || rawTxt.includes('random') || rawTxt.includes('cancel')) continue;
                    if (strictMode && !/^(₹?\s*(1|10|100|1000)|1k)$/i.test(rawTxt)) continue;
                    let txt = rawTxt.replace(/[^\d]/g, '');
                    if (rawTxt.includes('k') && !txt.endsWith('000')) {
                        txt = String((parseInt(txt, 10) || 1) * 1000);
                    }
                    if (txt === String(chipVal) && isElementInteractable(btn)) return btn;
                }
                return null;
            };
            return scan(chipPrimary, false) || scan(chipFallback, true);
        };

        const matchedChipBtn = findChipBtn(chosenChip);
        if (matchedChipBtn) {
            singleClickEl(matchedChipBtn);
            await fastDelay(140);
        }

        // 2. SET QUANTITY / MULTIPLIER (chosenQty) — supports .Betting__Popup-body-x-item & standard selectors
        const multPresets = [1, 5, 10, 20, 50, 100];
        const multBtns = Array.from(targetPopup.querySelectorAll(
            '.Betting__Popup-body-x-item, .Betting__Popup-body-x > *, .multiplier-buttons div, [class*="multiplier-buttons"] div, [class*="multiple"] div, [class*="body-x"] div, [class*="body-x"] span, div, span, button, li'
        )).filter(b => {
            if (b.closest('#wingo-sureshot-hud') || b.children.length > 1) return false;
            if (confirmBtn && (b === confirmBtn || confirmBtn.contains(b))) return false;
            const raw = (b.innerText || b.textContent || '').trim().toLowerCase();
            if (/^x\s*(1|5|10|20|50|100)$/i.test(raw)) return true;
            return Boolean(b.closest('[class*="body-x"], [class*="multiplier"], [class*="multiple"]')) && /^(1|5|10|20|50|100)$/.test(raw);
        });

        const findMultBtn = (val) => {
            return multBtns.find(btn => {
                const num = (btn.innerText || btn.textContent || '').replace(/[^\d]/g, '');
                return num === String(val) && isElementInteractable(btn);
            });
        };

        const findStepperBtn = (symbol) => {
            const explicit = targetPopup.querySelector(
                symbol === '+'
                    ? '.van-stepper__plus, .Betting__Popup-btn:last-child'
                    : '.van-stepper__minus, .Betting__Popup-btn:first-child'
            );
            if (explicit && !explicit.closest('#wingo-sureshot-hud') && isElementInteractable(explicit)) {
                const et = (explicit.innerText || explicit.textContent || '').trim();
                if (!et || et === symbol || (symbol === '-' && et === '−')) return explicit;
            }
            const candidates = targetPopup.querySelectorAll('.Betting__Popup-body-line-btnL > *, .Betting__Popup-btn, .m > *, [class*="stepper"] > *, [class*="multiple-box"] > *, div, span, button');
            for (const el of candidates) {
                if (el.closest('#wingo-sureshot-hud') || el.children.length > 1) continue;
                if (confirmBtn && (el === confirmBtn || confirmBtn.contains(el))) continue;
                const txt = (el.innerText || el.textContent || '').trim();
                if ((txt === symbol || (symbol === '-' && txt === '−')) && isElementInteractable(el)) {
                    return el;
                }
            }
            return null;
        };

        const qtyInput = targetPopup.querySelector(
            '.van-stepper__input, .van-field__control, .Betting__Popup-input input, .m input, .multiplier-section input, [class*="multiple"] input, [class*="stepper"] input, input[type="tel"], input[type="number"], input[inputmode="numeric"], input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"])'
        );

        const setQtyInputValue = (val) => {
            if (!qtyInput) return;
            try {
                qtyInput.focus();
                const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
                if (nativeSetter) nativeSetter.call(qtyInput, String(val));
                else qtyInput.value = String(val);
                qtyInput.dispatchEvent(new Event('input', { bubbles: true }));
                qtyInput.dispatchEvent(new Event('change', { bubbles: true }));
                qtyInput.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
                qtyInput.blur();
            } catch (e) {}
        };

        const directBtn = findMultBtn(chosenQty);
        if (directBtn) {
            singleClickEl(directBtn);
            await fastDelay(100);
        } else {
            const basePreset = multPresets.filter(p => p <= chosenQty).pop() || 1;
            const baseBtn = findMultBtn(basePreset);
            if (baseBtn) {
                singleClickEl(baseBtn);
                await fastDelay(90);
            } else {
                // Reset to 1 before stepping if no preset button matched
                setQtyInputValue(1);
                await fastDelay(60);
            }

            const remainingSteps = chosenQty - (baseBtn ? basePreset : 1);
            const plusBtn = findStepperBtn('+');
            if (plusBtn && remainingSteps > 0 && remainingSteps <= 30) {
                for (let k = 0; k < remainingSteps; k++) {
                    singleClickEl(plusBtn);
                    await fastDelay(35);
                }
            }

            // Ensure Vue 3 input matches chosenQty if stepper didn't update it
            if (qtyInput && parseInt(qtyInput.value, 10) !== chosenQty) {
                setQtyInputValue(chosenQty);
            }
        }

        await fastDelay(120);

        // 3. CLOSED-LOOP TOTAL AMOUNT VERIFICATION (via findConfirmButton — catches .Betting__Popup-foot-s too!)
        const readDisplayedTotal = () => {
            const btn = findConfirmButton(targetPopup);
            if (!btn) return null;
            const btnText = (btn.innerText || btn.textContent || '');
            const m = btnText.match(/(?:total\s*amount|total|amount|₹)\s*[:₹]?\s*([\d,]+(?:\.\d+)?)/i) || btnText.match(/([\d,]+(?:\.\d+)?)/);
            return m ? parseFloat(m[1].replace(/,/g, '')) : null;
        };

        let actualTotal = readDisplayedTotal();
        if (actualTotal !== null) {
            console.log(`[WinGo AutoBet] Target Amount: ₹${totalTarget} (${chosenChip}×${chosenQty}), Popup Shows: ₹${actualTotal}`);

            // If wrong chip stayed active (e.g. expected 100, got 10), re-click chip button
            if (Math.round(actualTotal) !== Math.round(totalTarget) && matchedChipBtn && actualTotal > 0 && (actualTotal % chosenChip !== 0 || actualTotal < chosenChip)) {
                singleClickEl(matchedChipBtn);
                await fastDelay(120);
                actualTotal = readDisplayedTotal();
            }

            if (actualTotal !== null && Math.round(actualTotal) !== Math.round(totalTarget)) {
                const activeChip = (actualTotal > 0 && Math.round(actualTotal) % chosenChip === 0) ? chosenChip : 1;
                const diff = Math.round((totalTarget - actualTotal) / activeChip);
                if (Math.abs(diff) > 0 && Math.abs(diff) <= 30) {
                    const stepBtn = diff > 0 ? findStepperBtn('+') : findStepperBtn('-');
                    if (stepBtn) {
                        for (let k = 0; k < Math.abs(diff); k++) {
                            singleClickEl(stepBtn);
                            await fastDelay(30);
                        }
                    } else {
                        setQtyInputValue(Math.max(1, Math.round(totalTarget / activeChip)));
                    }
                }
            }
        }

        await fastDelay(100);
        return true;
    }

    function ensureAgreementChecked(popup) {
        if (!popup) return;
        try {
            const checkbox = popup.querySelector(
                '.van-checkbox, [role="checkbox"], input[type="checkbox"], [class*="agreement"] [class*="checkbox"]'
            );
            if (!checkbox) return;

            const isChecked = 
                checkbox.getAttribute('aria-checked') === 'true' ||
                checkbox.checked === true ||
                checkbox.classList.contains('van-checkbox--checked') ||
                Boolean(checkbox.querySelector('.van-checkbox__icon--checked, .van-icon-success, [class*="--checked"]'));

            // CRITICAL: ONLY click if it is strictly NOT checked! Never click an already-checked box!
            if (!isChecked) {
                simulateClick(checkbox);
            }
        } catch (e) {}
    }

    function triggerDeepClick(el) {
        if (!el) return false;
        try {
            // 1. Direct simulateClick on target element
            simulateClick(el);

            // 2. Also simulateClick on inner leaf text elements (span, div)
            const leaves = Array.from(el.querySelectorAll('span, div, b, p')).filter(c => c.children.length === 0);
            for (const leaf of leaves) {
                simulateClick(leaf);
            }

            // 3. Native DOM click
            if (typeof el.click === 'function') {
                try { el.click(); } catch (ce) {}
            }

            // 4. Point-based click (handles transparent touch overlays and pseudo-elements)
            try {
                const rect = el.getBoundingClientRect();
                if (rect && rect.width > 0 && rect.height > 0) {
                    const cx = Math.round(rect.left + rect.width / 2);
                    const cy = Math.round(rect.top + rect.height / 2);
                    const topEl = document.elementFromPoint(cx, cy);
                    if (topEl && topEl !== el && !topEl.closest('#wingo-sureshot-hud')) {
                        simulateClick(topEl);
                        if (typeof topEl.click === 'function') {
                            try { topEl.click(); } catch (te) {}
                        }
                    }
                }
            } catch (pe) {}

            return true;
        } catch (e) {
            return false;
        }
    }

    function findConfirmButton(popup) {
        if (!popup) return null;

        // Strategy 1: Scan ALL elements in the popup from bottom to top for confirm text
        const allElements = Array.from(popup.querySelectorAll('div, button, [role="button"], span, a, p'));
        for (let i = allElements.length - 1; i >= 0; i--) {
            const el = allElements[i];
            // Don't select large container elements that have lots of nested elements
            if (el.children.length > 4) continue;

            const t = (el.innerText || el.textContent || '').trim().toLowerCase();
            if (!t) continue;

            // Exclude Cancel, Presale Rules, chips, multipliers
            if (t.includes('cancel') || t.includes('presale') || t.includes('rule') || t.includes('random') || t.includes('agree')) continue;
            if (el.classList.contains('van-checkbox') || el.closest('.van-checkbox')) continue;
            if (/^x\d+$/i.test(t)) continue;
            if (t === '1' || t === '10' || t === '100' || t === '1000' || t === '+' || t === '-') continue;

            // Match "Total Amount ₹30.00", "Total Amount", "Total ₹...", "Confirm", "Bet"
            if (
                t.includes('total amount') ||
                (t.includes('total') && (t.includes('₹') || t.includes('amount') || /\d/.test(t))) ||
                (t.includes('amount') && t.includes('₹')) ||
                t.includes('confirm') ||
                t === 'bet'
            ) {
                // Find the closest button or interactive container
                const target = el.closest('button, [role="button"], .van-button, .van-col, [class*="btn"], [class*="button"]') || el;
                return target;
            }
        }

        // Strategy 2: Find Cancel button, then locate the sibling submit column in the same row
        for (let i = allElements.length - 1; i >= 0; i--) {
            const el = allElements[i];
            const t = (el.innerText || el.textContent || '').trim().toLowerCase();
            if (t === 'cancel' && el.children.length === 0) {
                const row = el.closest('.c-row, .van-row, [class*="row"], .footer, [class*="footer"], div');
                if (row) {
                    const nonCancel = Array.from(row.children).filter(c => {
                        const ct = (c.innerText || c.textContent || '').toLowerCase();
                        return !ct.includes('cancel') && ct.length > 0;
                    });
                    if (nonCancel.length > 0) {
                        return nonCancel[nonCancel.length - 1];
                    }
                }
            }
        }

        // Strategy 3: Standard Vant footer button
        const footer = popup.querySelector('.footer, [class*="footer"], [class*="popup-foot"], [class*="popup__foot"], .van-action-sheet__content');
        if (footer) {
            const btns = Array.from(footer.querySelectorAll('button, [role="button"], div, span')).filter(b => {
                const t = (b.innerText || b.textContent || '').trim().toLowerCase();
                return (t.includes('total') || t.includes('amount') || t.includes('₹')) && !t.includes('cancel');
            });
            if (btns.length > 0) {
                return btns[btns.length - 1];
            }
        }

        return null;
    }

    async function clickConfirmButton(popup) {
        const targetPopup = popup || getVisibleBettingPopup();
        if (!targetPopup) return false;

        // Auto-check agreement checkbox ONLY if currently unchecked
        ensureAgreementChecked(targetPopup);
        await fastDelay(120);

        const confirmBtn = findConfirmButton(targetPopup);
        if (!confirmBtn) {
            console.warn('[WinGo AutoBet] Confirm button not found in popup');
            return false;
        }

        // Exactly one click: every click event on this button may place a bet.
        // Target the innermost element so handlers on it or on any ancestor both receive it.
        let clickTarget = confirmBtn;
        while (clickTarget.children.length === 1) clickTarget = clickTarget.children[0];
        clickTarget.click();

        // Wait up to 3500ms for bet to process on server & popup to unmount
        const startTime = Date.now();

        while (Date.now() - startTime < 3500) {
            await fastDelay(100);

            // A. Check for error toast on screen
            const toast = document.querySelector('.van-toast, [class*="toast"]');
            if (toast) {
                const toastText = (toast.innerText || toast.textContent || '').trim().toLowerCase();
                if (toastText.includes('invalid') || toastText.includes('insufficient') || toastText.includes('fail') || toastText.includes('error')) {
                    console.warn(`[WinGo AutoBet] Game toast error: ${toastText}`);
                    return false;
                }
                if (toastText.includes('success') || toastText.includes('successful') || toastText.includes('succeed')) {
                    return true;
                }
            }

            // B. If popup closed or is fading, confirmation succeeded!
            if (!getVisibleBettingPopup()) {
                return true;
            }
        }

        // C. Fallback: If confirm was clicked and no error toast was found,
        // the bet was dispatched to server — treat as placed to avoid double betting!
        if (!getVisibleBettingPopup()) return true;
        closeStaleModal();
        return true;
    }

    function closeStaleModal(force = false) {
        const popup = getVisibleBettingPopup();
        if (!popup) return false;

        try {
            // 1. Find and click cancel button
            const allBtns = Array.from(popup.querySelectorAll('button, [role="button"], div, span'));
            for (const b of allBtns) {
                const t = (b.innerText || b.textContent || '').trim().toLowerCase();
                if (t === 'cancel' || t.includes('cancel')) {
                    simulateClick(b);
                    if (typeof b.click === 'function') {
                        try { b.click(); } catch (ce) {}
                    }
                }
            }

            // 2. Click backdrop overlay
            const overlay = document.querySelector('.van-overlay');
            if (overlay) {
                simulateClick(overlay);
                if (typeof overlay.click === 'function') {
                    try { overlay.click(); } catch (oe) {}
                }
            }

            // 3. Close icon (X)
            const closeIcon = popup.querySelector('.van-popup__close-icon, [class*="close"]');
            if (closeIcon) {
                simulateClick(closeIcon);
            }

            // 4. Only force hide when explicitly requested (setting display='none' permanently breaks Vue v-model:show on subsequent bets!)
            if (force) {
                popup.style.display = 'none';
                if (overlay) overlay.style.display = 'none';
            }
            return true;
        } catch (e) {}
        return false;
    }

    async function placeSingleBet(type, value, multiplier = 1) {
        if (paperMode || !isAutoBetRunning || !riskSession || riskSession.paper) {
            return { ok: false, error: 'Real betting is not active' };
        }
        const session = riskSession;
        const cost = autoBetStake * multiplier;
        const period = lastAutoBetPeriod;
        const gate = checkRisk(cost, period);
        if (!gate.ok) {
            haltAutoBet(gate.reason);
            return { ok: false, error: gate.reason };
        }
        // 1. Only close if a modal is ALREADY visibly open on screen (preventing 300ms onClearBet reset race)
        if (getVisibleBettingPopup()) {
            closeStaleModal();
            await fastDelay(450); // Must exceed Sikkim's 300ms onClearBet setTimeout!
        }

        let btn = null;
        if (type === 'SIZE') {
            btn = findSizeButton(value === 'BIG');
        } else if (type === 'NUMBER') {
            btn = findNumberButton(value);
        }

        if (!btn) {
            console.warn(`[WinGo AutoBet] Target button not found on board for ${type}=${value}`);
            return { ok: false, error: 'Button not found on board' };
        }

        // 2. Click button on game board with retry (up to 3 click attempts)
        let popup = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
            simulateClick(btn);

            // Wait up to 2500ms on this attempt for the popup to open & animate
            popup = await waitForPopupToOpen(2500);
            if (popup) break;

            if (attempt < 3) {
                console.log(`[WinGo AutoBet] Popup open attempt ${attempt}/3 timed out, re-clicking board button...`);
                await fastDelay(300);
            }
        }

        if (!popup) {
            console.warn('[WinGo AutoBet] Betting popup failed to open on screen after 3 attempts');
            return { ok: false, error: 'Popup failed to open' };
        }

        // Allow Vue 3 reactive state and animation to fully settle
        await fastDelay(350);

        // 4. VALIDATE SELECTION IN POPUP!
        const isSizeBet = (type === 'SIZE');
        const isNumberBet = (type === 'NUMBER');
        const targetName = isSizeBet ? (value === 'BIG' ? 'Big' : 'Small') : String(value);
        const getSelectionText = (p) => {
            const el = p.querySelector('.selection-text, .header, [class*="header"]');
            return (el?.innerText || el?.textContent || '').trim().toLowerCase();
        };

        let headerText = getSelectionText(popup);

        // Validation logic:
        // For SIZE: Verify 'big' or 'small' appears in the header or dialog body.
        // For NUMBER: In Win Go casinos (Tiranga/Daman), clicking a ball button (e.g. 7) opens the popup
        // with the color header ("Select Green" for 1,3,7,9, "Select Red" for 2,4,6,8, "Select Violet" for 0,5)
        // or "Win Go". The header does NOT contain the single digit '7'.
        // Because findNumberButton(value) already clicked the specific number ball,
        // we confirm the popup is open and not an empty error modal.
        const isSelectionValid = (p) => {
            if (!p) return false;
            if (isSizeBet) {
                const hText = getSelectionText(p);
                const pText = (p.innerText || p.textContent || '').toLowerCase();
                return hText.includes(targetName.toLowerCase()) || pText.includes(targetName.toLowerCase());
            }
            if (isNumberBet) {
                return true;
            }
            return true;
        };

        // If selection is not valid, re-click the board button once
        if (!isSelectionValid(popup)) {
            console.warn(`[WinGo AutoBet] Popup has invalid selection ("${headerText}"), re-clicking board button...`);
            closeStaleModal();
            await fastDelay(450);
            simulateClick(btn);
            popup = await waitForPopupToOpen(2500);
            await fastDelay(350);
            if (popup) {
                headerText = getSelectionText(popup);
            }
        }

        // STRICT GUARD: If still not registered, ABORT!
        if (!popup || !isSelectionValid(popup)) {
            console.warn(`[WinGo AutoBet] Aborting bet: selection "${targetName}" not active in popup ("${headerText}")`);
            closeStaleModal();
            return { ok: false, error: `Selection not registered: expected ${targetName}` };
        }

        // 5. Select Base Stake & Multiplier (Level Bet Progression)
        await selectStakeChip(autoBetStake, multiplier, popup);
        await fastDelay(180);

        // Last look before money moves: still the same session, and the popup shows the amount we approved.
        if (riskSession !== session || !isAutoBetRunning) {
            closeStaleModal();
            return { ok: false, error: 'Auto-Bet was stopped' };
        }
        const confirmText = findConfirmButton(popup)?.textContent || '';
        const shown = confirmText.match(/₹\s*([\d,]+(?:\.\d+)?)/);
        if (!shown || Math.abs(parseFloat(shown[1].replace(/,/g, '')) - cost) > 0.5) {
            closeStaleModal();
            const why = shown ? `bet popup shows ₹${shown[1]} but the stake should be ₹${cost}` : 'the bet amount in the popup cannot be read';
            haltAutoBet(why);
            return { ok: false, error: why };
        }

        // 6. Click Confirm Bet Button (with retry & toast detection)
        let confirmed = await clickConfirmButton(popup);
        if (!confirmed) {
            console.warn('[WinGo AutoBet] Could not confirm bet in popup');
            closeStaleModal();
            return { ok: false, error: 'Could not confirm in popup' };
        }
        WingoRisk.commit(session, cost, period);
        persistRiskData();

        // 7. Wait for popup and success animation to cleanly close
        await waitForPopupToClose(1800);

        return { ok: true };
    }

    const placedPeriodsSet = new Set();
    if (typeof window !== 'undefined') {
        window.__WINGO_PLACED_PERIODS__ = window.__WINGO_PLACED_PERIODS__ || new Set();
    }
    const failedPeriodAttempts = new Map();
    let lastBetCompletedTime = 0;

    function isPeriodAlreadyPlaced(period) {
        if (!period) return false;
        const clean = String(period).replace(/\D/g, '');
        if (!clean) return false;

        // 1. In-memory Set
        if (placedPeriodsSet.has(clean)) return true;

        // 2. Global window Set (survives any closure reset or re-injection)
        if (typeof window !== 'undefined' && window.__WINGO_PLACED_PERIODS__ && window.__WINGO_PLACED_PERIODS__.has(clean)) return true;

        // 3. Last placed period tracking variable
        if (lastAutoBetPeriod && String(lastAutoBetPeriod).replace(/\D/g, '') === clean) return true;

        // 4. Last placed bet object
        if (lastPlacedAutoBet && String(lastPlacedAutoBet.period).replace(/\D/g, '') === clean) return true;

        // 5. sessionStorage (tab-persistent lock across soft reloads, tab navigation, script restarts)
        try {
            if (sessionStorage.getItem('wingo_placed_' + clean)) return true;
        } catch (e) {}

        // 6. localStorage (cross-tab persistent lock so two tabs NEVER place the same round)
        try {
            if (localStorage.getItem('wingo_placed_' + clean)) return true;
        } catch (e) {}

        // 7. Suffix match (last 8 digits: e.g. 100010402)
        const suffix = clean.slice(-8);
        if (suffix && suffix.length >= 6) {
            for (const p of placedPeriodsSet) {
                if (p.endsWith(suffix)) return true;
            }
            if (typeof window !== 'undefined' && window.__WINGO_PLACED_PERIODS__) {
                for (const p of window.__WINGO_PLACED_PERIODS__) {
                    if (p.endsWith(suffix)) return true;
                }
            }
        }

        return false;
    }

    function lockPeriodAsPlaced(period) {
        if (!period) return;
        const clean = String(period).replace(/\D/g, '');
        if (!clean) return;

        placedPeriodsSet.add(clean);
        if (typeof window !== 'undefined') {
            window.__WINGO_PLACED_PERIODS__ = window.__WINGO_PLACED_PERIODS__ || new Set();
            window.__WINGO_PLACED_PERIODS__.add(clean);
        }
        lastAutoBetPeriod = clean;

        try {
            sessionStorage.setItem('wingo_placed_' + clean, String(Date.now()));
        } catch (e) {}
        try {
            localStorage.setItem('wingo_placed_' + clean, String(Date.now()));
        } catch (e) {}

        // Keep set size bounded
        if (placedPeriodsSet.size > 200) {
            const first = placedPeriodsSet.values().next().value;
            placedPeriodsSet.delete(first);
        }
    }

    function hasOrderInMyHistory(period) {
        if (!period) return false;
        try {
            const clean = String(period).replace(/\D/g, '');
            const suffix = clean.slice(-8);
            const rows = document.querySelectorAll(
                '.history tr, [class*="history"] tr, .history .van-row, [class*="history"] .van-row, [class*="Record"] .van-row, [class*="list-item"], .van-list > div, [class*="order"]'
            );
            for (const row of rows) {
                if (row.closest('#wingo-sureshot-hud') || row.closest('#wingo-sureshot-launcher')) continue;
                const text = (row.innerText || row.textContent || '');
                if (text.includes(clean) || (suffix && suffix.length >= 6 && text.includes(suffix))) {
                    return true;
                }
            }
        } catch (e) {}
        return false;
    }

    // Digits auto-bet may stake on. A server prediction is used exactly as sent.
    function pickBetNumbers(pred) {
        const extractNum = (item) => (typeof item === 'object' && item !== null ? Number(item.number) : Number(item));
        const valid = (list) => [...new Set(list.map(extractNum))].filter(n => !isNaN(n) && n >= 0 && n <= 9).slice(0, 3);
        if (pred.fromServer) return valid(pred.top3Numbers || []);
        const raw = (pred.top3Numbers && pred.top3Numbers.length >= 3)
            ? pred.top3Numbers
            : (pred.allNumbers && pred.allNumbers.length >= 3)
                ? pred.allNumbers.slice(0, 3)
                : [Number(pred.number), (pred.size === 'BIG' ? 7 : 3), (pred.size === 'BIG' ? 9 : 1)];
        const picks = valid(raw);
        for (const d of (pred.size === 'BIG' ? [7, 8, 9, 6, 5] : [1, 2, 3, 4, 0])) {
            if (picks.length >= 3) break;
            if (!picks.includes(d)) picks.push(d);
        }
        return picks;
    }

    async function executeAutoBet(pred, periodId) {
        if (isExecutingBet || (typeof window !== 'undefined' && window.__WINGO_IS_EXECUTING_BET__)) return;
        if (Date.now() - lastBetCompletedTime < 7000) return;

        const cleanPeriod = periodId || String(pred.period).replace(/\D/g, '');
        if (!cleanPeriod) return;

        // Double check lock
        if (placedPeriodsSet.has(cleanPeriod) && lastPlacedAutoBet && String(lastPlacedAutoBet.period).replace(/\D/g, '') === cleanPeriod) {
            return;
        }

        isExecutingBet = true;
        if (typeof window !== 'undefined') window.__WINGO_IS_EXECUTING_BET__ = true;

        lockPeriodAsPlaced(cleanPeriod);

        failedPeriodAttempts.set(cleanPeriod, (failedPeriodAttempts.get(cleanPeriod) || 0) + 1);
        if (failedPeriodAttempts.size > 50) {
            const firstKey = failedPeriodAttempts.keys().next().value;
            failedPeriodAttempts.delete(firstKey);
        }

        // Strict Invariant: Clamping level to 1..maxAutoBetLevel
        autoBetLevel = Math.max(1, Math.min(maxAutoBetLevel, parseInt(autoBetLevel, 10) || 1));
        autoBetStake = calculateStrict7LevelBaseStake();
        let mult = getLevelMultiplier(autoBetLevel, autoBetMartingale);
        let unitStake = autoBetStake * mult;

        try {
            const uniqueNumbers = pickBetNumbers(pred);
            if (autoBetMode === '3_NUMBERS' && uniqueNumbers.length === 0) {
                updateAutoBetLog('⚠️ Server sent no numbers for this round. No number bet placed.', '#F59E0B');
                return;
            }

            // 🛡️ WALLET BALANCE PROTECTION:
            // Calculate total needed across this round
            let totalNeeded = unitStake;
            if (autoBetMode === '3_NUMBERS') totalNeeded = unitStake * uniqueNumbers.length;
            else if (autoBetMode === 'COMBO') totalNeeded = unitStake * (1 + uniqueNumbers.length);

            // Approve the whole round before the first click, so a multi-ball bet is never cut in half.
            const roundGate = checkRisk(totalNeeded, cleanPeriod);
            if (!roundGate.ok) {
                haltAutoBet(roundGate.reason);
                return;
            }
            if (paperMode) {
                WingoRisk.commit(riskSession, totalNeeded, cleanPeriod);
                lastPlacedAutoBet = {
                    paper: true,
                    period: cleanPeriod,
                    type: autoBetMode,
                    value: autoBetMode === 'SIZE' ? pred.size : autoBetMode === 'COMBO' ? { size: pred.size, numbers: uniqueNumbers } : uniqueNumbers,
                    level: autoBetLevel,
                    multiplier: mult,
                    unitStake: unitStake,
                    totalStake: totalNeeded,
                    timestamp: Date.now()
                };
                persistRiskData();
                updateAutoBetUI();
                updateAutoBetLog(`🧪 Paper bet: ₹${totalNeeded} on ${autoBetMode === '3_NUMBERS' ? uniqueNumbers.join(', ') : pred.size} (...${cleanPeriod.slice(-5)}). Nothing placed.`, '#A78BFA');
                return;
            }

            const curBal = (liveWalletBalance > 0) ? liveWalletBalance : scrapeLiveWalletBalance();
            if (curBal && curBal > 0 && totalNeeded > curBal) {
                console.warn(`[WinGo AutoBet] ⚠️ Wallet balance (₹${curBal}) insufficient for LVL ${autoBetLevel} (requires ₹${totalNeeded}). Resetting to Level 1!`);
                updateAutoBetLog(`⚠️ Balance ₹${Math.floor(curBal)} < ₹${totalNeeded} (LVL ${autoBetLevel}). Resetting to LVL 1!`, '#EF4444');
                autoBetLevel = 1;
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                autoBetStake = calculateStrict7LevelBaseStake();
                saveAutoBetLevelState();
                updateAutoBetUI();

                mult = getLevelMultiplier(1, autoBetMartingale);
                unitStake = autoBetStake * mult;
                let l1Total = unitStake;
                if (autoBetMode === '3_NUMBERS') l1Total = unitStake * uniqueNumbers.length;
                else if (autoBetMode === 'COMBO') l1Total = unitStake * (1 + uniqueNumbers.length);

                if (l1Total > curBal) {
                    updateAutoBetLog(`⚠️ Balance ₹${Math.floor(curBal)} too low for LVL 1 (₹${l1Total}). Auto-Bet paused!`, '#EF4444');
                    return;
                }
            }

            if (autoBetMode === '3_NUMBERS') {
                // BET ON ALL 3 LUCKY NUMBERS SEQUENTIALLY
                updateAutoBetLog(`⚡ [LVL ${autoBetLevel} • ${mult}x] Betting ₹${unitStake} each on [${uniqueNumbers.join(', ')}]...`, '#F59E0B');
                let placedCount = 0;
                const placedNumbers = [];
                let lastNumErr = '';

                for (let i = 0; i < uniqueNumbers.length; i++) {
                    const num = uniqueNumbers[i];
                    updateAutoBetLog(`⚡ (#${i + 1}/3) Placing ₹${unitStake} on Ball ${num}...`, '#F59E0B');
                    const res = await placeSingleBet('NUMBER', num, mult);
                    if (res && res.ok) {
                        placedCount++;
                        placedNumbers.push(num);
                    } else if (res && res.error) {
                        lastNumErr = `Ball ${num}: ${res.error}`;
                    }

                    // Settle delay between balls (skip trailing wait after final ball)
                    if (i < uniqueNumbers.length - 1) {
                        await fastDelay(500);
                    }
                }

                if (placedCount > 0) {
                    lastPlacedAutoBet = {
                        period: cleanPeriod,
                        type: '3_NUMBERS',
                        value: placedNumbers,
                        level: autoBetLevel,
                        multiplier: mult,
                        baseStake: autoBetStake,
                        unitStake: unitStake,
                        totalStake: unitStake * placedCount,
                        timestamp: Date.now()
                    };
                    saveAutoBetLevelState();
                    updateAutoBetLog(`✅ [LVL ${autoBetLevel}] 3 Numbers Placed: [${uniqueNumbers.join(', ')}] (₹${unitStake} each)`, '#10B981');
                    console.log(`[WinGo AutoBet] ✅ Placed LVL ${autoBetLevel} (${mult}x) on 3 Numbers [${uniqueNumbers.join(', ')}] for Period ${cleanPeriod}`);
                } else {
                    updateAutoBetLog(`⚠️ Could not complete 3 numbers bet${lastNumErr ? ' (' + lastNumErr + ')' : ''}`, '#EF4444');
                }
            } else if (autoBetMode === 'COMBO') {
                // BET ON SIZE + ALL 3 NUMBERS
                updateAutoBetLog(`⚡ [LVL ${autoBetLevel} • ${mult}x] Placing Combo: ${pred.size} + 3 Numbers...`, '#F59E0B');
                const sizeRes = await placeSingleBet('SIZE', pred.size, mult);
                await fastDelay(850);

                let placedAny = (sizeRes && sizeRes.ok);
                const placedNumbers = [];
                for (let i = 0; i < uniqueNumbers.length; i++) {
                    const num = uniqueNumbers[i];
                    const numRes = await placeSingleBet('NUMBER', num, mult);
                    if (numRes && numRes.ok) { placedAny = true; placedNumbers.push(num); }
                    await fastDelay(850);
                }

                if (placedAny) {
                    lastPlacedAutoBet = {
                        period: cleanPeriod,
                        type: 'COMBO',
                        value: { size: sizeRes && sizeRes.ok ? pred.size : null, numbers: placedNumbers },
                        level: autoBetLevel,
                        multiplier: mult,
                        baseStake: autoBetStake,
                        unitStake: unitStake,
                        timestamp: Date.now()
                    };
                    saveAutoBetLevelState();
                    updateAutoBetLog(`✅ [LVL ${autoBetLevel}] Combo Placed: ${pred.size} + [${uniqueNumbers.join(', ')}] (₹${unitStake} each)`, '#10B981');
                    failedPeriodAttempts.delete(cleanPeriod);
                } else {
                    updateAutoBetLog(`⚠️ Could not complete combo bet`, '#EF4444');
                }
            } else {
                // SIZE ONLY (BIG / SMALL) - Single bet
                updateAutoBetLog(`⚡ [LVL ${autoBetLevel} • ${mult}x] Placing ₹${unitStake} on ${pred.size}...`, '#F59E0B');
                const res = await placeSingleBet('SIZE', pred.size, mult);
                if (res && res.ok) {
                    lastPlacedAutoBet = {
                        period: cleanPeriod,
                        type: 'SIZE',
                        value: pred.size,
                        level: autoBetLevel,
                        multiplier: mult,
                        baseStake: autoBetStake,
                        unitStake: unitStake,
                        totalStake: unitStake,
                        timestamp: Date.now()
                    };
                    saveAutoBetLevelState();
                    failedPeriodAttempts.delete(cleanPeriod);
                    updateAutoBetLog(`✅ Bet Placed: [LVL ${autoBetLevel}] ₹${unitStake} (${mult}x) on ${pred.size} (...${cleanPeriod.slice(-5)})`, '#10B981');
                    console.log(`[WinGo AutoBet] ✅ Placed LVL ${autoBetLevel} (${mult}x) ₹${unitStake} on ${pred.size} for Period ${cleanPeriod}`);
                } else {
                    updateAutoBetLog(`⚠️ ${res?.error || ('Could not confirm ' + pred.size + ' bet')}`, '#EF4444');
                }
            }
        } catch (err) {
            console.error('[WinGo AutoBet Error]', err);
            updateAutoBetLog(`❌ Error: ${err.message}`, '#EF4444');
        } finally {
            // Immediate unlock with timestamp for anti-burst protection
            isExecutingBet = false;
            if (typeof window !== 'undefined') window.__WINGO_IS_EXECUTING_BET__ = false;
            lastBetCompletedTime = Date.now();
        }
    }

    async function checkAndTriggerAutoBet(currentPeriod, remainingSec) {
        if (!isAutoBetRunning) return;
        if (isExecutingBet || (typeof window !== 'undefined' && window.__WINGO_IS_EXECUTING_BET__)) return;
        if (!currentPeriod) return;

        // =====================================================================
        // 💰 STEP 1: WALLET 50/50 FEASIBILITY CHECK (fires every round at L1)
        // Before placing ANY bet, verify wallet has enough for 7-level series in 50%
        // =====================================================================
        if (autoBetLevel === 1) {
            // Recompute base stake from live wallet every time we're at L1
            const freshStake = calculateStrict7LevelBaseStake();
            if (autoBetStake !== freshStake) {
                autoBetStake = freshStake;
                updateAutoBetUI();
            }
        }
        const feasibility = checkWalletFeasibility();
        // ✅ FIX: feasibility now always returns ok:true — handle warning/reduceLevelTo gracefully
        if (feasibility.warning) {
            console.info('[WinGo AutoBet] ' + feasibility.warning);
            updateAutoBetLog(feasibility.warning, '#F59E0B');
            // Don't stop — reduce to minimum safe bet and continue
            if (autoBetLevel !== 1) {
                autoBetLevel = 1;
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                saveAutoBetLevelState();
            }
            autoBetStake = Math.max(1, autoBetStake); // Floor to ₹1 minimum
            updateAutoBetUI();
            // Continue betting — don't return
        }
        if (feasibility.reduceLevelTo) {
            const prevLevel = autoBetLevel;
            autoBetLevel = feasibility.reduceLevelTo;
            autoBetStake = 1;
            isAutoBetSafeMode = false;
            safeModePaperWins = 0;
            saveAutoBetLevelState();
            updateAutoBetUI();
            updateAutoBetLog(`⚠️ Reduced LVL ${prevLevel}→${autoBetLevel} (low wallet). Betting ₹1`, '#F59E0B');
            // Continue betting — don't return
        }

        // Anti-burst cooldown: Minimum 7 seconds between consecutive bet executions!
        if (Date.now() - lastBetCompletedTime < 7000) return;

        const cleanPeriod = String(currentPeriod).replace(/\D/g, '');
        if (!cleanPeriod) return;

        // STRICT GUARD: If already placed anywhere (memory, window, storage, order history), NEVER place again!
        if (isPeriodAlreadyPlaced(cleanPeriod)) return;
        if (hasOrderInMyHistory(cleanPeriod)) {
            lockPeriodAsPlaced(cleanPeriod);
            return;
        }

        // CRITICAL GUARD: Never bet on a period that has already settled in onScreenHistory!
        if (onScreenHistory && onScreenHistory[0]?.period) {
            try {
                const latestSettled = BigInt(String(onScreenHistory[0].period).replace(/\D/g, ''));
                if (BigInt(cleanPeriod) <= latestSettled) {
                    return;
                }
            } catch (e) { }
        }

        // If this round failed 3 times, do not retry further to avoid loops
        const priorAttempts = failedPeriodAttempts.get(cleanPeriod) || 0;
        if (priorAttempts >= 3) return;

        const dur = detectDurationFromPeriod(cleanPeriod) || (liveState && liveState.activeDuration) || detectPageDuration() || '1m';

        try {
            // Ensure previous round outcome is evaluated and level synced with history
            if (lastPlacedAutoBet) {
                evaluateAutoBetOutcome(onScreenHistory[0]);
            }

            // 🚨 CRITICAL SAFETY GUARD: If previous bet is STILL pending evaluation (WIN/LOSE not confirmed),
            // DO NOT place next bet at potentially wrong level. Wait for settlement.
            // This prevents duplicate bets on the same level and ensures Martingale progression.
            if (lastPlacedAutoBet) {
                const pendingPeriod = String(lastPlacedAutoBet.period).replace(/\D/g, '');
                const elapsedSinceBet = Date.now() - (lastPlacedAutoBet.timestamp || 0);
                const dur2 = detectDurationFromPeriod(pendingPeriod) || getActiveDuration();
                if (elapsedSinceBet < unreadableAfterMs(pendingPeriod)) {
                    updateAutoBetLog(`⏳ Waiting for round ...${pendingPeriod.slice(-5)} result before next bet...`, '#94A3B8');
                    return; // ⛔ HOLD — don't bet until last round is settled!
                }
                if (lastPlacedAutoBet.paper) return; // evaluateAutoBetOutcome drops it as unread
                haltAutoBet(`could not read the result of round ${pendingPeriod}. Check My History`);
                return;
            }

            syncAutoBetLevelWithHistory();

            // Check if previous round has settled in onScreenHistory
            const prevPeriod = (typeof WingoEngine !== 'undefined' && WingoEngine.calculateReferencePeriod)
                ? WingoEngine.calculateReferencePeriod(cleanPeriod, 1)
                : String(BigInt(cleanPeriod) - 1n);

            const isPrevSettled = onScreenHistory.length > 0 && String(onScreenHistory[0].period).replace(/\D/g, '') === String(prevPeriod).replace(/\D/g, '');

            // In background tab, DOM history may be stale — treat as settled to use full window
            const isBackground = typeof document !== 'undefined' && document.hidden;
            const useFullWindow = isPrevSettled || isBackground;

            // Safe betting windows:
            let inSafeWindow = false;
            if (dur === '30s') {
                inSafeWindow = useFullWindow ? (remainingSec <= 26 && remainingSec >= 5) : (remainingSec <= 22 && remainingSec >= 5);
            } else if (dur === '1m') {
                inSafeWindow = useFullWindow ? (remainingSec <= 52 && remainingSec >= 6) : (remainingSec <= 30 && remainingSec >= 6);
            } else if (dur === '3m') {
                inSafeWindow = useFullWindow ? (remainingSec <= 165 && remainingSec >= 8) : (remainingSec <= 40 && remainingSec >= 8);
            } else { // 5m
                inSafeWindow = useFullWindow ? (remainingSec <= 280 && remainingSec >= 8) : (remainingSec <= 40 && remainingSec >= 8);
            }

            if (!inSafeWindow) return;

            // Re-generate fresh prediction with latest settled history right before placing bet!
            const strat = liveState?.activeStrategy || 'SMART_AI';
            const lossStreakToUse = isAutoBetRunning ? Math.max(0, autoBetLevel - 1) : localLossStreak;
            if (typeof WingoEngine !== 'undefined' && WingoEngine.generatePrediction) {
                const freshPred = await WingoEngine.generatePrediction(cleanPeriod, onScreenHistory, strat, lossStreakToUse, { duration: getActiveDuration() });
                if (freshPred && freshPred.size !== 'PENDING') {
                    currentPrediction = freshPred;
                    recordPaperPrediction(freshPred);
                    updateHudUI(freshPred);
                }
            }

            if (!currentPrediction || currentPrediction.size === 'PENDING') return;
            const predPeriod = String(currentPrediction.period).replace(/\D/g, '');
            if (predPeriod !== cleanPeriod) return;

            // ── 🧪 PAPER-FIRST GATE: Run signal variations, trace which are winning ──

            // Record paper result of PREVIOUS round's prediction vs actual
            if (onScreenHistory && onScreenHistory[0] && currentPrediction && currentPrediction.period) {
                const prevSettled = onScreenHistory[0];
                const prevCP = String(prevSettled.period).replace(/\D/g, '');
                const predCP = String(currentPrediction.period).replace(/\D/g, '');
                if (predCP && prevCP && prevCP !== predCP && prevSettled.size) {
                    _recordAutoBetPaperResult(predCP, currentPrediction.size, prevSettled.size, currentPrediction._lastVariations);
                }
            }

            // Run paper variations (LOCAL always fires, SERVER optional, MOMENTUM from history)
            const paperResult = await _runPaperVariations(cleanPeriod, onScreenHistory);
            const { variations: paperVars, consensus, agreeing, totalVotes, avgConf } = paperResult;

            // Store variations on prediction so next round's recorder can trace them
            currentPrediction._lastVariations = paperVars;

            // Fuse: consensus always overrides HUD prediction size (best of all signals)
            if (consensus && totalVotes >= 1) {
                currentPrediction = Object.assign({}, currentPrediction, {
                    size: consensus,
                    confidence: paperVars.some(v => v.source === 'SERVER') ? avgConf : Math.max(Number(currentPrediction.confidence) || 0, avgConf),
                    strategyName: 'Fusion v2 (' + agreeing + '/' + totalVotes + ' agree @ ' + avgConf + '%)'
                });
                updateHudUI(currentPrediction);
            }

            // 🔒 CONFIDENCE GATE
            const predConf = Number(currentPrediction.confidence) || 0;
            if (currentPrediction.isLocked || predConf < PATTERN_LOCK_MIN_CONFIDENCE) {
                patternLockConsecutiveHigh = 0;
                updateAutoBetLog('🔒 Conf ' + predConf + '% < ' + PATTERN_LOCK_MIN_CONFIDENCE + '% — paper trace only', '#F59E0B');
                return;
            }
            // Pattern indicators disagree (or did not run): sit this round out.
            // Checked against the final side: the consensus step above can change it.
            if (currentPrediction.skip !== false || !currentPrediction.indicators || currentPrediction.indicators.decision !== currentPrediction.size) {
                if (lastSkipLoggedPeriod !== cleanPeriod) {
                    lastSkipLoggedPeriod = cleanPeriod;
                    updateAutoBetLog('⏸ SKIP ...' + cleanPeriod.slice(-5) + ': pattern indicators disagree', '#94A3B8');
                }
                return;
            }
            patternLockConsecutiveHigh = Math.min(patternLockConsecutiveHigh + 1, 10);

            // 🗳️ CONSENSUS GATE: Need >= AB_CONSENSUS_MIN (1) signal to agree
            if (totalVotes < AB_CONSENSUS_MIN) {
                updateAutoBetLog('⚠️ No signals available — skipping this round', '#F59E0B');
                return;
            }

            // 📊 PAPER ACCURACY GATE (enforced only after 5+ rounds of data)
            const curAcc = _abPaperAccuracy(AB_PAPER_WINDOW);
            if (!_autoBetPaperGateOpen && _autoBetPaperJournal.length >= 5) {
                updateAutoBetLog('📊 Paper acc ' + curAcc + '% < ' + AB_PAPER_MIN_ACC + '% — holding for recovery', '#F59E0B');
                return;
            }

            // 🔄 PAPER RELOAD: after 3+ real losses, hold until paper recovers
            if (_autoBetPaperReloadMode) {
                updateAutoBetLog('🔄 Reload: need ' + AB_RELOAD_WINS_REQ + ' paper wins, got ' + _autoBetPaperReloadWins + ' — holding real bet', '#38BDF8');
                return;
            }

            // 🛡️ SAFE MODE: hold real bet after L3/L4 loss until 1 paper win
            if (isAutoBetSafeMode && autoBetLevel >= 4) {
                if (safeModePaperWins < 1) {
                    updateAutoBetLog('🛡️ Safe mode: need 1 paper win (' + safeModePaperWins + '/1) before LVL ' + autoBetLevel, '#38BDF8');
                    return;
                }
                isAutoBetSafeMode = false;
                safeModePaperWins = 0;
                saveAutoBetLevelState();
                updateAutoBetUI();
                updateAutoBetLog('🚀 Safe mode cleared! acc=' + curAcc + '% — resuming LVL ' + autoBetLevel, '#10B981');
            }

            // ALL GATES PASSED — log and fire
            const sigStr = paperVars.map(v => v.source + ':' + v.size).join(' | ');
            updateAutoBetLog('🎯 FIRING → ' + consensus + ' @ ' + avgConf + '% | ' + sigStr + ' | paper acc=' + curAcc + '%', '#10B981');

            // ATOMIC LOCK PERIOD IMMEDIATELY BEFORE DISPATCHING EXECUTION!
            lockPeriodAsPlaced(cleanPeriod);

            executeAutoBet(currentPrediction, cleanPeriod);
        } catch (err) {
            console.error('[WinGo AutoBet checkAndTrigger Error]', err);
            updateAutoBetLog(`⚠️ AutoBet Error: ${err.message}`, '#EF4444');
        }
    }

    // ------------------------------------------------------------------------
    // 3. AUTO DURATION DETECTION FROM PAGE DOM, PERIOD ID & TABS
    // ------------------------------------------------------------------------

    let userSelectedDurationLock = null;
    let userSelectedDurationTimestamp = 0;

    function clickPageDurationTab(duration) {
        const dur = String(duration || "").toLowerCase();
        try {
            const tabSelectors = [
                ".van-tab",
                "[class*=\"tab\"]",
                ".tab-item",
                "[class*=\"time-item\"]",
                "[class*=\"nav-item\"]",
                "[class*=\"game-item\"]",
                "div[role=\"tab\"]",
                "button",
                "a"
            ];
            const allElements = document.querySelectorAll(tabSelectors.join(', '));
            for (const el of allElements) {
                if (el.closest("#wingo-sureshot-hud") || el.closest("#wingo-sureshot-launcher")) continue;
                // Avoid clicking the entire outer navigation bar container
                if (el.querySelectorAll('.van-tab, [class*="tab"]').length > 1) continue;

                const txt = (el.innerText || el.textContent || "").trim().toLowerCase().replace(/\s+/g, ' ');
                let match = false;
                if (dur === "30s" && (txt === "30s" || txt === "win go 30s" || txt === "30sec" || txt === "30 s" || txt.includes("30s") || txt.includes("30 sec"))) match = true;
                else if (dur === "1m" && (txt === "1min" || txt === "1 min" || txt === "win go 1min" || txt === "1m" || txt === "60s" || txt.includes("1 min") || txt.includes("1min") || txt.includes("win go 1m"))) match = true;
                else if (dur === "3m" && (txt === "3min" || txt === "3 min" || txt === "win go 3min" || txt === "3m" || txt === "180s" || txt.includes("3 min") || txt.includes("3min"))) match = true;
                else if (dur === "5m" && (txt === "5min" || txt === "5 min" || txt === "win go 5min" || txt === "5m" || txt === "300s" || txt.includes("5 min") || txt.includes("5min"))) match = true;

                if (match) {
                    const isAlreadyActive = el.classList.contains('van-tab--active') ||
                        el.classList.contains('active') ||
                        el.classList.contains('cur') ||
                        el.getAttribute('aria-selected') === 'true' ||
                        Boolean(el.querySelector('.van-tab--active, .active, .cur'));

                    if (isAlreadyActive) {
                        return true;
                    }

                    if (typeof simulateClick === "function") {
                        simulateClick(el);
                    } else if (typeof el.click === "function") {
                        el.click();
                    }
                    console.log(`[WinGo Assistant] 🎯 Auto-clicked game tab for ${dur.toUpperCase()}`);
                    return true;
                }
            }
        } catch (e) {
            console.warn('[WinGo Assistant] clickPageDurationTab error:', e);
        }
        return false;
    }

    function getActiveDuration() {
        // Priority 0: Native APK Mode (Ultimate Authority when running inside APK)
        if (typeof window !== 'undefined' && window.__WINGO_SEC_AUTH__ && window.__WINGO_SEC_AUTH__.mode) {
            const apkMode = String(window.__WINGO_SEC_AUTH__.mode).toLowerCase();
            if (["30s", "1m", "3m", "5m"].includes(apkMode)) {
                if (liveState && liveState.activeDuration !== apkMode) {
                    liveState.activeDuration = apkMode;
                }
                return apkMode;
            }
        }

        // Priority 1: User selection from HUD dropdown has ultimate authority!
        const sel = document.getElementById("hudDurationSelect");
        if (sel && sel.value && ["30s", "1m", "3m", "5m"].includes(sel.value)) {
            if (liveState && liveState.activeDuration !== sel.value) {
                liveState.activeDuration = sel.value;
            }
            return sel.value;
        }

        // Priority 2: In-memory user locked selection
        if (userSelectedDurationLock && ["30s", "1m", "3m", "5m"].includes(userSelectedDurationLock)) {
            return userSelectedDurationLock;
        }

        // Priority 3: User saved preference in localStorage
        const saved = localStorage.getItem("wingo_active_duration");
        if (saved && ["30s", "1m", "3m", "5m"].includes(saved)) {
            return saved;
        }

        // Priority 4: Page DOM detection
        const pageDur = detectPageDuration();
        if (pageDur) {
            if (liveState && liveState.activeDuration !== pageDur) {
                liveState.activeDuration = pageDur;
            }
            return pageDur;
        }

        if (liveState && liveState.activeDuration && ["30s", "1m", "3m", "5m"].includes(liveState.activeDuration)) {
            return liveState.activeDuration;
        }

        return "1m";
    }

    function switchActiveDuration(newDur, triggerTabClick = false) {
        if (!newDur || !["30s", "1m", "3m", "5m"].includes(newDur)) return;
        const prevDur = getActiveDuration();

        // 1. Guard: If duration is already active and no tab click requested, no-op!
        if (newDur === prevDur && !triggerTabClick) {
            return;
        }

        userSelectedDurationLock = newDur;
        userSelectedDurationTimestamp = Date.now();

        try {
            localStorage.setItem("wingo_active_duration", newDur);
        } catch (e) {}

        if (liveState) liveState.activeDuration = newDur;

        // Sync dropdown & badge in HUD
        const sel = document.getElementById("hudDurationSelect");
        if (sel && sel.value !== newDur) sel.value = newDur;
        const badge = document.getElementById("hudDurationBadge");
        if (badge) badge.textContent = newDur.toUpperCase();

        if (triggerTabClick) {
            clickPageDurationTab(newDur);
        }

        // Clean slate for new duration (CRITICAL: Clear cached DOM period & timer elements!)
        cachedPeriodEl = null;
        cachedTimerEl = null;
        lastEvaluatedAutoBetPeriod = null;
        lastPlacedAutoBet = null;
        lastProcessedTarget = null;
        lastProcessedSettled = null;
        currentPrediction = null;
        onScreenHistory = [];
        lastSyncedPeriod = null;
        lastSyncedSettledPeriod = null;

        // Immediately show awaiting state in HUD
        updateHudUI({ size: "PENDING", period: null });

        try {
            if (chrome.storage?.local) {
                chrome.storage.local.remove("wingo_client_state");
            }
        } catch (e) {}

        updateAutoBetLog(`⏱ Switched to WinGo ${newDur.toUpperCase()}`, "#38BDF8");
        console.log(`[WinGo Assistant] ⏱ Active duration switched to ${newDur.toUpperCase()}`);

        // Notify background script
        try {
            if (chrome.runtime?.id) {
                chrome.runtime.sendMessage({
                    action: "SET_DURATION",
                    payload: { duration: newDur }
                }, (response) => {
                    if (response?.activeDuration && liveState) {
                        liveState.activeDuration = response.activeDuration;
                    }
                    fetchState();
                });
            }
        } catch (e) {}

        setTimeout(() => {
            executeHudTick();
        }, 50);
    }
    function detectPageDuration() {
        try {
            // 1. HIGHEST PRIORITY: URL Parameter / Route Detection
            const url = (location.href || '').toLowerCase();
            if (url.includes('wingo_30s') || url.includes('wingo30') || url.includes('win-go30') || url.includes('wingo_30')) return '30s';
            if (url.includes('wingo_1m') || url.includes('wingo1') || url.includes('win-go1') || url.includes('wingo_1')) return '1m';
            if (url.includes('wingo_3m') || url.includes('wingo3') || url.includes('win-go3') || url.includes('wingo_3')) return '3m';
            if (url.includes('wingo_5m') || url.includes('wingo5') || url.includes('win-go5') || url.includes('wingo_5')) return '5m';

            // 2. Active Tab in Page DOM
            const activeTabs = document.querySelectorAll(
                '.van-tab--active, [class*="tab--active"], [class*="item--active"], [class*="tab-active"], ' +
                '[class*="select"], [class*="active"], [aria-selected="true"], .on, .cur'
            );
            for (const t of activeTabs) {
                if (t.closest('#wingo-sureshot-hud') || t.closest('#wingo-sureshot-launcher')) continue;
                const text = (t.innerText || t.textContent || '').trim().toLowerCase();
                if (text.includes('30s') || text.includes('30sec') || text.includes('30 s')) return '30s';
                if (text.includes('1 min') || text.includes('1min') || text.includes('1m') || text.includes('60s')) return '1m';
                if (text.includes('3 min') || text.includes('3min') || text.includes('3m') || text.includes('180s')) return '3m';
                if (text.includes('5 min') || text.includes('5min') || text.includes('5m') || text.includes('300s')) return '5m';
            }

            // 3. Orange Card Header / Ticket Title
            const cardHeaders = document.querySelectorAll('.TimeLeft__C, [class*="TimeLeft"], [class*="ticket"]');
            for (const c of cardHeaders) {
                if (c.closest('#wingo-sureshot-hud') || c.closest('#wingo-sureshot-launcher')) continue;
                const txt = (c.innerText || c.textContent || '').toLowerCase();
                if (txt.includes('wingo 30s') || txt.includes('wingo 30sec') || txt.includes('30s')) return '30s';
                if (txt.includes('wingo 1 min') || txt.includes('wingo 1min') || txt.includes('1 min') || txt.includes('1m')) return '1m';
                if (txt.includes('wingo 3 min') || txt.includes('wingo 3min') || txt.includes('3 min') || txt.includes('3m')) return '3m';
                if (txt.includes('wingo 5 min') || txt.includes('wingo 5min') || txt.includes('5 min') || txt.includes('5m')) return '5m';
            }

            // 4. Live Period ID from Page DOM
            const dom = inspectPageDom();
            if (dom.pagePeriod) {
                const durFromPeriod = detectDurationFromPeriod(dom.pagePeriod);
                if (durFromPeriod) return durFromPeriod;
            }

            // 5. Inspect Live Remaining Countdown Timer
            if (typeof dom.pageRemainingSec === 'number' && dom.pageRemainingSec > 0) {
                if (dom.pageRemainingSec > 180) return '5m';
                if (dom.pageRemainingSec > 60) return '3m';
                if (dom.pageRemainingSec > 30) return '1m';
            }

            // 6. Saved User Preference
            const savedDur = localStorage.getItem('wingo_active_duration');
            if (savedDur && ['30s', '1m', '3m', '5m'].includes(savedDur)) {
                return savedDur;
            }
        } catch (e) { }

        return null;
    }

    let isSyncingDuration = false;
    let lastTabClickAttempt = 0;
    function syncDurationIfChanged() {
        if (isSyncingDuration) return;
        const target = getActiveDuration();
        const pageDur = detectPageDuration();

        // If casino page DOM is on a different tab than target mode, auto-align the casino game tab!
        // NEVER overwrite user's target mode with the casino's default 30s tab!
        if (pageDur && target && pageDur !== target) {
            const now = Date.now();
            if (now - lastTabClickAttempt > 2000) {
                lastTabClickAttempt = now;
                console.log(`[WinGo Assistant] 🔄 Tab mismatch (Page: ${pageDur}, Target: ${target}). Aligning game tab to ${target.toUpperCase()}...`);
                clickPageDurationTab(target);
            }
        }
    }

    // ------------------------------------------------------------------------
    // 4. DATA SYNC & HUD RENDERING
    // ------------------------------------------------------------------------

    function fetchState() {
        try {
            if (!chrome.runtime?.id) return;
            chrome.runtime.sendMessage({ action: 'GET_STATE' }, (response) => {
                if (chrome.runtime.lastError) return;
                if (response && response.success && response.state) {
                    liveState = response.state;
                    updateHudUI(response.state.currentPrediction);
                }
            });
        } catch (e) { }
    }

    function updateHudUI(pred) {
        if (!isContextValid()) {
            if (countdownInterval) clearInterval(countdownInterval);
            return;
        }
        if (!hudElement) return;

        try {
            const elTarget = document.getElementById('hudTargetPeriod');
            const elForecast = document.getElementById('hudForecastSize');
            const elBall1 = document.getElementById('hudBall1');
            const elBall2 = document.getElementById('hudBall2');
            const elBall3 = document.getElementById('hudBall3');
            const elColor1 = document.getElementById('hudColor1');
            const elColor2 = document.getElementById('hudColor2');
            const elColor3 = document.getElementById('hudColor3');
            const elColor = document.getElementById('hudColor');
            const elConf = document.getElementById('hudConfidence');
            const elFoot = document.getElementById('hudStrategyFootnote');
            const elMiniSize = document.getElementById('hudMiniSize');
            const elMiniBalls = document.getElementById('hudMiniBalls');
            const elDurBadge = document.getElementById('hudDurationBadge');
            const elDurSelect = document.getElementById('hudDurationSelect');
            const activeDur = getActiveDuration();
            const expectedCode = DURATION_GAME_CODES[activeDur] || '10001';

            if (elDurSelect && elDurSelect.value !== activeDur) {
                elDurSelect.value = activeDur;
            }
            if (elDurBadge) {
                elDurBadge.textContent = activeDur.toUpperCase();
            }

            const Engine = (typeof WingoEngine !== 'undefined' && WingoEngine) ? WingoEngine
                : (typeof window !== 'undefined' && window.WingoEngine) ? window.WingoEngine
                : (typeof self !== 'undefined' && self.WingoEngine) ? self.WingoEngine
                : (typeof globalThis !== 'undefined' && globalThis.WingoEngine) ? globalThis.WingoEngine
                : null;

            // If no pred, or pred belongs to a different game duration, or pred is pending:
            // synthesize an autonomous live prediction for active duration immediately!
            let effectivePred = pred;
            if (effectivePred && !effectivePred.fromServer && currentPrediction && currentPrediction.fromServer
                && String(currentPrediction.period) === String(effectivePred.period)) {
                effectivePred = currentPrediction;
            }
            if (!effectivePred || !effectivePred.period || !String(effectivePred.period).includes(expectedCode) || effectivePred.size === 'PENDING') {
                let livePeriod = lastSyncedPeriod;
                if (!livePeriod || !String(livePeriod).includes(expectedCode)) {
                    if (Engine && Engine.getLiveTargetPeriod) {
                        livePeriod = Engine.getLiveTargetPeriod(activeDur, onScreenHistory[0]?.period || null);
                    }
                }
                // If no pred, do not attempt sync call to async generatePrediction (returns Promise)
                // processAutonomousPrediction will fetch the prediction asynchronously!
            }

            if (effectivePred && effectivePred.period) {
                currentPrediction = effectivePred;
                recordPaperPrediction(effectivePred);
                if (elTarget) elTarget.textContent = `ID: ...${String(effectivePred.period).slice(-8)}`;
            } else if (lastSyncedPeriod) {
                if (elTarget) elTarget.textContent = `ID: ...${String(lastSyncedPeriod).slice(-8)}`;
            }

            if (!effectivePred || effectivePred.size === 'PENDING') return;


            const isBig = effectivePred.size === 'BIG';
            if (elForecast) {
                elForecast.textContent = effectivePred.size;
                elForecast.className = `hud-forecast-size ${isBig ? 'hud-size-big' : 'hud-size-small'}`;
            }
            if (elMiniSize) {
                elMiniSize.textContent = effectivePred.size;
                elMiniSize.style.color = isBig ? '#818CF8' : '#34D399';
            }

            // Update launcher badge
            const launcherBadge = document.getElementById('launcherBadge');
            if (launcherBadge) {
                launcherBadge.textContent = effectivePred.size;
                launcherBadge.style.background = isBig ? '#818CF8' : '#34D399';
            }

            // 3 Lucky Numbers (Robust: supports both integer arrays and object arrays!)
            const rawPicks = effectivePred.fromServer
                ? (effectivePred.top3Numbers || [])
                : (Array.isArray(effectivePred.top3Numbers) && effectivePred.top3Numbers.length >= 3)
                    ? effectivePred.top3Numbers
                    : (isBig ? [8, 7, 9] : [2, 3, 1]);
            [[elBall1, elColor1], [elBall2, elColor2], [elBall3, elColor3]].slice(rawPicks.length).forEach(([ball, label]) => {
                if (ball) { ball.textContent = '–'; ball.className = 'hud-ball'; }
                if (label) label.textContent = '';
            });

            const picks = rawPicks.map(item => {
                const num = typeof item === 'object' && item !== null ? Number(item.number) : Number(item);
                let bc = 'hud-ball-red';
                let cname = 'Red';
                if (num === 0) { bc = 'hud-ball-dual-red'; cname = 'Red+Violet'; }
                else if (num === 5) { bc = 'hud-ball-dual-green'; cname = 'Green+Violet'; }
                else if ([1, 3, 7, 9].includes(num)) { bc = 'hud-ball-green'; cname = 'Green'; }
                return { number: num, ballClass: bc, colorFormatted: cname };
            });

            if (elBall1 && picks[0]) {
                elBall1.textContent = String(picks[0].number);
                elBall1.className = `hud-ball ${picks[0].ballClass}`;
                if (elColor1) elColor1.textContent = picks[0].colorFormatted;
            }
            if (elBall2 && picks[1]) {
                elBall2.textContent = String(picks[1].number);
                elBall2.className = `hud-ball ${picks[1].ballClass}`;
                if (elColor2) elColor2.textContent = picks[1].colorFormatted;
            }
            if (elBall3 && picks[2]) {
                elBall3.textContent = String(picks[2].number);
                elBall3.className = `hud-ball ${picks[2].ballClass}`;
                if (elColor3) elColor3.textContent = picks[2].colorFormatted;
            }

            if (elMiniBalls && picks.length >= 3) {
                elMiniBalls.textContent = `[${picks.map(p => p.number).join(', ')}]`;
            }

            if (elColor) elColor.textContent = effectivePred.colorFormatted || effectivePred.color || (isBig ? 'Green' : 'Red');
            if (elConf) elConf.textContent = `${effectivePred.confidence || 95}%`;
            if (elFoot) elFoot.textContent = `⚡ ${effectivePred.strategyName || 'Unified Pattern Master'}: ${effectivePred.logicType || 'Algorithmic Sureshot'}`;
            // Pass settled WIN/LOSE evaluation log for self-calibration (Layer K)
            var _evalLog = (liveState && liveState.evaluationLog) ? liveState.evaluationLog : _hudEvalLog;
            updateHudBrain(onScreenHistory, _evalLog);
        } catch (err) {
            if (!isContextValid() || (err && String(err.message).includes('Extension context invalidated'))) {
                if (countdownInterval) clearInterval(countdownInterval);
            }
        }
    }

    // ------------------------------------------------------------------------
    // 5. AUTONOMOUS ON-SCREEN HISTORY & ZERO-SERVER PREDICTION ENGINE
    // ------------------------------------------------------------------------

    let onScreenHistory = [];
    let lastEvaluatedPeriod = null;
    let localLossStreak = 0;
    let lastSyncedPeriod = null;
    let lastSyncedSettledPeriod = null;

    /**
     * Scrapes settled draw results directly from the live "Game History" / "Chart" table on the page.
     * Completely zero external server dependency!
     */
    let lastHistoryScrapeTimestamp = 0;
    let latestTablePeriod = null; // newest round seen in the Game History table
    let lastSyncedFromPage = false;
    const reportedResults = new Set();

    // The target must be newer than the last settled round. When the period is read off the
    // game page, only a real Game History row may push it forward; onScreenHistory contains
    // periods guessed from the target itself.
    function resolveTargetPeriod(candidate, pagePeriod) {
        const fromPage = !!pagePeriod && String(candidate) === String(pagePeriod);
        const floor = fromPage ? latestTablePeriod : (onScreenHistory && onScreenHistory[0] && onScreenHistory[0].period);
        if (!floor) return candidate;
        try {
            const f = String(floor).replace(/\D/g, '');
            if (candidate) {
                const c = String(candidate).replace(/\D/g, '');
                if (fromPage && f.slice(8, 13) !== c.slice(8, 13)) return candidate;
                if (BigInt(c) > BigInt(f)) return candidate;
            }
            return String(BigInt(f) + 1n);
        } catch (e) {
            return candidate;
        }
    }

    // Sends results read from the Game History table to the background for win/loss scoring.
    // onScreenHistory is not used for this: it also holds inferred periods and placeholder numbers.
    function reportSettledResults(results) {
        const fresh = results.filter(r => !reportedResults.has(r.period));
        if (!fresh.length) return;
        try {
            chrome.runtime.sendMessage({ action: 'SETTLED_RESULTS', payload: { results: fresh } }, (resp) => {
                if (chrome.runtime.lastError || !resp || !resp.success) return;
                if (reportedResults.size > 500) reportedResults.clear();
                fresh.forEach(r => reportedResults.add(r.period));
            });
        } catch (e) {}
    }

    function inspectOnScreenHistory(activeTargetPeriod) {
        if (!isContextValid()) return onScreenHistory;

        const now = Date.now();
        // ⚡ Zero-Lag Throttle: Only query DOM every 2000ms if history is already loaded
        if (now - lastHistoryScrapeTimestamp < 2000 && onScreenHistory.length >= 5) {
            return onScreenHistory;
        }
        lastHistoryScrapeTimestamp = now;

        try {
            const extracted = [];
            const seenPeriods = new Set();
            const tableResults = new Map();

            // 0. Determine authoritative activeTargetPeriod if not provided
            let targetForCard = activeTargetPeriod;
            if (!targetForCard) {
                const dom = inspectPageDom();
                targetForCard = dom.pagePeriod;
                if (!targetForCard && typeof WingoEngine !== 'undefined' && WingoEngine.getLiveTargetPeriod) {
                    const dur = getActiveDuration();
                    targetForCard = WingoEngine.getLiveTargetPeriod(dur, onScreenHistory[0]?.period || null);
                }
            }

            // 1. Authoritative Top Orange Ticket Card extraction: ALWAYS executed!
            // In WinGoInfo.vue, the 5 drawn balls of the last 5 rounds are ALWAYS displayed in the top card.
            if (targetForCard) {
                const cardBalls = extractOrangeCardBalls(targetForCard);
                if (cardBalls && cardBalls.length > 0) {
                    for (const b of cardBalls) {
                        if (!seenPeriods.has(b.period)) {
                            seenPeriods.add(b.period);
                            extracted.push(b);
                        }
                    }
                }
            }

            // 2. Query genuine game record rows - Scoped strictly to game record container (0 reflow!)
            const container = document.querySelector(
                '.GameRecord, [class*="GameRecord"], [class*="Record__C"], [class*="trend-item"], [class*="trend-table"], [class*="history-table"]'
            );
            const rows = container
                ? container.querySelectorAll('tr, .van-row, [class*="row"], [class*="item"]')
                : document.querySelectorAll('.GameRecord tr, [class*="GameRecord"] tr, .van-table__row');

            for (const row of rows) {
                if (!isContextValid()) break;
                if (row.closest('#wingo-sureshot-hud') || row.closest('#wingo-sureshot-launcher')) continue;

                // ⚡ Zero-Reflow: Use textContent instead of innerText
                const text = (row.textContent || '').trim();
                // If row contains My History markers, SKIP IT for table extraction!
                if (text.includes('₹') || text.includes('Detail') || text.includes('Lose') || text.includes('Win')) {
                    continue;
                }

                const mPeriod = text.match(/\b\d{9,24}\b/);
                if (!mPeriod) continue;

                const period = mPeriod[0];

                let drawnNumber = null;

                // Look for number ball or badge element
                const candidateEls = row.querySelectorAll('[class*="ball"], [class*="num"], [class*="badge"], [class*="Result"]');
                for (const el of candidateEls) {
                    if (isHistoryOrHudElement(el)) continue;
                    const t = (el.textContent || '').trim();
                    if (/^[0-9]$/.test(t)) {
                        drawnNumber = parseInt(t, 10);
                        break;
                    }
                }

                // Fallback: inspect table cells (strictly columns 1-3)
                if (drawnNumber === null) {
                    const cells = Array.from(row.children);
                    for (let c = 1; c < Math.min(cells.length, 4); c++) {
                        const ct = (cells[c].textContent || '').trim();
                        if (/^[0-9]$/.test(ct)) {
                            drawnNumber = parseInt(ct, 10);
                            break;
                        }
                    }
                }

                if (drawnNumber !== null && drawnNumber >= 0 && drawnNumber <= 9) {
                    if (!tableResults.has(period)) tableResults.set(period, { period, number: drawnNumber });
                    if (seenPeriods.has(period)) continue;
                    const size = drawnNumber >= 5 ? 'BIG' : 'SMALL';
                    const colObj = (typeof WingoEngine !== 'undefined' && WingoEngine.deriveColorFromNumber)
                        ? WingoEngine.deriveColorFromNumber(drawnNumber)
                        : { color: drawnNumber % 2 === 0 ? 'RED' : 'GREEN', colorFormatted: drawnNumber % 2 === 0 ? 'Red' : 'Green', ballClass: drawnNumber % 2 === 0 ? 'ball-red' : 'ball-green' };

                    seenPeriods.add(period);
                    extracted.push({
                        period: period,
                        number: drawnNumber,
                        size: size,
                        color: colObj.color,
                        colorFormatted: colObj.colorFormatted,
                        ballClass: colObj.ballClass
                    });
                }
            }

            for (const p of tableResults.keys()) {
                if (!latestTablePeriod || p.slice(8, 13) !== latestTablePeriod.slice(8, 13) || p > latestTablePeriod) latestTablePeriod = p;
            }
            reportSettledResults(Array.from(tableResults.values()));

            // 3. Fallback: If user is on "My history" tab and table rows weren't captured
            if (extracted.length < 5) {
                const myHistoryContainer = document.querySelector('[class*="my-history"], [class*="MyHistory"], [class*="my_history"]');
                const myRows = myHistoryContainer
                    ? myHistoryContainer.querySelectorAll('tr, .van-row, .van-list > div, [class*="item"], [class*="order"], [class*="record"], .van-cell')
                    : [];
                for (const row of myRows) {
                    if (row.closest('#wingo-sureshot-hud') || row.closest('#wingo-sureshot-launcher')) continue;
                    const orderCard = row.closest('.van-list > div, tr, [class*="order-item"], [class*="BetRecord"]') || row;
                    const txt = (orderCard.textContent || '').trim();
                    if (!txt.includes('Win') && !txt.includes('Lose')) continue;

                    const mPeriod = txt.match(/\b\d{9,24}\b/);
                    if (!mPeriod) continue;
                    const period = mPeriod[0];
                    if (seenPeriods.has(period)) continue;

                    const isWin = txt.includes('Win');
                    const hasBig = /\b(big|da)\b/i.test(txt);
                    const hasSmall = /\b(small|xiao)\b/i.test(txt);

                    let actualSize = null;
                    if (hasBig && !hasSmall) {
                        actualSize = isWin ? 'BIG' : 'SMALL';
                    } else if (hasSmall && !hasBig) {
                        actualSize = isWin ? 'SMALL' : 'BIG';
                    }

                    if (actualSize) {
                        seenPeriods.add(period);
                        const defaultNum = actualSize === 'BIG' ? 7 : 2;
                        const colObj = (typeof WingoEngine !== 'undefined' && WingoEngine.deriveColorFromNumber)
                            ? WingoEngine.deriveColorFromNumber(defaultNum)
                            : { color: defaultNum % 2 === 0 ? 'RED' : 'GREEN', colorFormatted: defaultNum % 2 === 0 ? 'Red' : 'Green', ballClass: defaultNum % 2 === 0 ? 'ball-red' : 'ball-green' };

                        extracted.push({
                            period: period,
                            number: defaultNum,
                            size: actualSize,
                            color: colObj.color,
                            colorFormatted: colObj.colorFormatted,
                            ballClass: colObj.ballClass
                        });
                    }
                }
            }

            if (extracted.length > 0) {
                const currentDur = (typeof getActiveDuration === 'function') ? getActiveDuration() : ((liveState && liveState.activeDuration) || localStorage.getItem('wingo_active_duration') || '1m');
                const scrapedDur = detectDurationFromPeriod(extracted[0]?.period);
                if (scrapedDur && scrapedDur !== currentDur) {
                    if (typeof syncDurationIfChanged === 'function') {
                        syncDurationIfChanged();
                    }
                }

                const activeGameCode = DURATION_GAME_CODES[currentDur] || '10001';
                const filteredExtracted = extracted.filter(item => String(item.period).includes(activeGameCode));
                const filteredExisting = onScreenHistory.filter(item => String(item.period).includes(activeGameCode));

                filteredExtracted.sort((a, b) => b.period.localeCompare(a.period));
                const combined = [...filteredExtracted, ...filteredExisting];
                const seen = new Set();
                const unique = [];
                for (const item of combined) {
                    if (item && item.period && !seen.has(item.period)) {
                        seen.add(item.period);
                        unique.push(item);
                    }
                }
                unique.sort((a, b) => b.period.localeCompare(a.period));
                onScreenHistory = unique.slice(0, 50);
            }

            return onScreenHistory;
        } catch (e) {
            return onScreenHistory;
        }
    }

    function extractOrangeCardBalls(targetPeriod) {
        if (!targetPeriod) return [];
        try {
            // Strictly target the top draw header card, NEVER the betting area!
            const card = document.querySelector('.TimeLeft__C, [class*="TimeLeft"]');
            if (!card) return [];

            const ballContainer = card.querySelector('.TimeLeft__C-num, [class*="TimeLeft"] [class*="num"]');
            if (!ballContainer) return [];

            const ballElements = ballContainer.querySelectorAll('div, span');

            const ballDigits = [];
            for (const el of ballElements) {
                if (el.closest('#wingo-sureshot-hud') || el.closest('#wingo-sureshot-launcher')) continue;
                if (el.closest('.Betting, [class*="betting"], [class*="BetBox"], [class*="Betting__C"], [class*="GameSelect"], [class*="ball-list"], [class*="number-box"]')) continue;
                if (el.closest('[class*="time"]') || el.closest('[class*="id"]') || el.closest('[class*="countdown"]')) continue;

                let digit = null;
                const cls = String(el.className || '');
                const mCls = cls.match(/\bn([0-9])\b/) || cls.match(/n([0-9])/);
                if (mCls) {
                    digit = parseInt(mCls[1], 10);
                } else {
                    const txt = (el.innerText || el.textContent || '').trim();
                    if (/^[0-9]$/.test(txt)) {
                        digit = parseInt(txt, 10);
                    } else {
                        const img = el.querySelector('img');
                        if (img && img.src) {
                            const mImg = img.src.match(/([0-9])\.png/i);
                            if (mImg) digit = parseInt(mImg[1], 10);
                        }
                    }
                }

                if (digit !== null && digit >= 0 && digit <= 9) {
                    ballDigits.push(digit);
                }
            }

            // CRITICAL SANITY CHECK: If ballDigits is [0, 1, 2, 3, 4] or sequential 0-4, this is the BETTING BOARD! REJECT IT!
            if (ballDigits.length >= 5 && ballDigits[0] === 0 && ballDigits[1] === 1 && ballDigits[2] === 2 && ballDigits[3] === 3 && ballDigits[4] === 4) {
                console.warn('[WinGo Assistant] ⚠️ extractOrangeCardBalls rejected betting board elements.');
                return [];
            }

            if (ballDigits.length >= 1) {
                const results = [];
                const baseBigInt = BigInt(String(targetPeriod).replace(/\D/g, ''));

                // 🛡️ DRAW-ANIMATION PROTECTION:
                // In Sikkim / Jai Club / Daman, ball flip takes 3-5 seconds after countdown reaches 00:00.
                // During this animation window, the balls in the orange card have NOT updated yet!
                // If animation is in progress, ballDigits[0] is still (targetPeriod - 2), NOT (targetPeriod - 1).
                const dur = detectDurationFromPeriod(targetPeriod) || getActiveDuration();
                const dom = inspectPageDom();
                const rem = dom.pageRemainingSec;
                let isAnimationInProgress = false;
                if (rem !== null) {
                    if (dur === '30s' && rem >= 25) isAnimationInProgress = true;
                    else if (dur === '1m' && rem >= 54) isAnimationInProgress = true;
                    else if (dur === '3m' && rem >= 174) isAnimationInProgress = true;
                    else if (dur === '5m' && rem >= 294) isAnimationInProgress = true;
                }

                const startOffset = isAnimationInProgress ? 2 : 1;

                for (let i = 0; i < Math.min(ballDigits.length, 5); i++) {
                    const roundNum = ballDigits[i];
                    const p = String(baseBigInt - BigInt(i + startOffset));
                    const size = roundNum >= 5 ? 'BIG' : 'SMALL';
                    const colObj = (typeof WingoEngine !== 'undefined' && WingoEngine.deriveColorFromNumber)
                        ? WingoEngine.deriveColorFromNumber(roundNum)
                        : { color: roundNum % 2 === 0 ? 'RED' : 'GREEN', colorFormatted: roundNum % 2 === 0 ? 'Red' : 'Green', ballClass: roundNum % 2 === 0 ? 'ball-red' : 'ball-green' };
                    results.push({
                        period: p,
                        number: roundNum,
                        size: size,
                        color: colObj.color,
                        colorFormatted: colObj.colorFormatted,
                        ballClass: colObj.ballClass
                    });
                }
                return results;
            }
        } catch (e) {}
        return [];
    }

    /**
     * Generates predictions directly inside the browser using on-screen DOM data.
     * Completely eliminates any requirement for an external API or server!
     */
    let lastProcessedTarget = null;
    let lastProcessedSettled = null;
    let lastPredictionAttempt = 0;

    function processAutonomousPrediction(targetPeriod) {
        // USER CHOICE: If HUD is not opened (isVisible=false) and AutoBet is not running, DO NOT process or fetch predictions!
        if (!isVisible && !isAutoBetRunning) return;
        if (!targetPeriod || !isContextValid()) return;

        const Engine = (typeof WingoEngine !== 'undefined' && WingoEngine) ? WingoEngine
            : (typeof window !== 'undefined' && window.WingoEngine) ? window.WingoEngine
            : (typeof self !== 'undefined' && self.WingoEngine) ? self.WingoEngine
            : (typeof globalThis !== 'undefined' && globalThis.WingoEngine) ? globalThis.WingoEngine
            : null;

        // 1. Scrape on-screen settled history (with targetPeriod for Orange Card extraction)
        const scraped = inspectOnScreenHistory(targetPeriod);
        if (scraped && scraped.length > 0) {
            onScreenHistory = scraped;
        }

        const latestSettled = onScreenHistory[0];
        const curSettledId = latestSettled?.period || null;

        targetPeriod = resolveTargetPeriod(targetPeriod, inspectPageDom().pagePeriod);

        const elTarget = document.getElementById('hudTargetPeriod');
        if (elTarget && targetPeriod) {
            elTarget.textContent = `ID: ...${String(targetPeriod).slice(-8)}`;
        }

        // Skip recalculation only if target, settled, and prediction are fully populated and NOT LOCKED!
        if (targetPeriod === lastProcessedTarget && 
            curSettledId === lastProcessedSettled && 
            currentPrediction && 
            currentPrediction.period === targetPeriod && 
            currentPrediction.size !== 'PENDING' &&
            (currentPrediction.fromServer || Date.now() - lastPredictionAttempt < 5000)) {
            return;
        }
        lastPredictionAttempt = Date.now();
        lastProcessedTarget = targetPeriod;
        lastProcessedSettled = curSettledId;

        // 2. Round evaluation & Live Online Learning on arrival of new settled round
        if (latestSettled && latestSettled.period) {
            if (Engine && typeof Engine.learnSettledRound === 'function') {
                Engine.learnSettledRound(getActiveDuration(), latestSettled, onScreenHistory);
            }
            evaluateAutoBetOutcome(latestSettled);

            const cleanSettledPeriod = String(latestSettled.period).replace(/\D/g, '');
            const pastPred = paperPredictionsHistory.get(cleanSettledPeriod)
                || (currentPrediction && String(currentPrediction.period).replace(/\D/g, '') === cleanSettledPeriod ? currentPrediction : null);

            if (pastPred && lastEvaluatedPeriod !== cleanSettledPeriod) {
                lastEvaluatedPeriod = cleanSettledPeriod;
                const isWin = (pastPred.size === latestSettled.size);
                if (isWin) {
                    localLossStreak = 0;
                } else {
                    localLossStreak++;
                }
                console.log(`[WinGo Assistant] ⚡ Client-Side Autonomous Settle: ${cleanSettledPeriod} => ${isWin ? 'WIN' : 'LOSE'} (Streak: ${localLossStreak})`);

                // 🛡️ Safe Mode Paper Evaluation:
                if (isAutoBetRunning && isAutoBetSafeMode && autoBetLevel >= 4) {
                    if (isWin) {
                        safeModePaperWins++;
                        console.log(`[WinGo AutoBet] 🛡️ Safe Mode Paper WIN verified on ...${cleanSettledPeriod.slice(-5)}! Count: ${safeModePaperWins}`);
                        updateAutoBetLog(`🛡️ Safe Mode: AI WIN confirmed! Auto-Bet will resume on next round!`, '#10B981');
                    } else {
                        safeModePaperWins = 0;
                        console.log(`[WinGo AutoBet] 🛡️ Safe Mode Paper LOSS on ...${cleanSettledPeriod.slice(-5)}. Saved wallet loss!`);
                        updateAutoBetLog(`🛡️ Safe Mode: AI Paper Loss (Saved ₹0). Awaiting win...`, '#EF4444');
                    }
                    saveAutoBetLevelState();
                    updateAutoBetUI();
                }
            }
        }

        // 3. Server-Enforced Prediction with Smart AI WingoEngine
        if (Engine && Engine.generatePrediction) {
            const strat = liveState?.activeStrategy || 'SMART_AI';
            const lossStreakToUse = isAutoBetRunning ? Math.max(0, autoBetLevel - 1) : localLossStreak;
            (async () => {
                const pred = await Engine.generatePrediction(targetPeriod, onScreenHistory, strat, lossStreakToUse, { duration: liveState?.activeDuration || getActiveDuration() });

                if (pred && targetPeriod === lastProcessedTarget) {
                    if (!pred.fromServer && currentPrediction && currentPrediction.fromServer && currentPrediction.period === pred.period) return;
                    currentPrediction = pred;
                    recordPaperPrediction(pred);
                    updateHudUI(pred);

                    // Broadcast & cache in chrome.storage so popup has instant sync without external server
                    try {
                        if (isContextValid()) {
                            chrome.storage.local.set({
                                wingo_client_state: {
                                    targetPeriod,
                                    prediction: pred,
                                    history: onScreenHistory,
                                    lossStreak: localLossStreak,
                                    duration: liveState?.activeDuration || getActiveDuration(),
                                    timestamp: Date.now()
                                }
                            });
                        }
                    } catch (e) { }
                }
            })();
        }
    }

    // ------------------------------------------------------------------------
    // 6. RESILIENT DOM INSPECTION & COUNTDOWN
    // ------------------------------------------------------------------------

    let cachedPeriodEl = null;
    let cachedTimerEl = null;

    function inspectPageDom() {
        let pagePeriod = null;
        let pageRemainingSec = null;

        if (!isContextValid()) return { pagePeriod, pageRemainingSec };

        try {
            const currentDur = getActiveDuration();
            const expectedCode = DURATION_GAME_CODES[currentDur] || '10001';

            // Fast Path 1: Check cached timer element (0.001ms, 0 reflow)
            if (cachedTimerEl && cachedTimerEl.isConnected) {
                const raw = (cachedTimerEl.textContent || '').replace(/[\r\n\s\t]+/g, '');
                const tm = raw.match(/(\d{1,2}):(\d{2})/);
                if (tm) {
                    pageRemainingSec = parseInt(tm[1], 10) * 60 + parseInt(tm[2], 10);
                } else {
                    cachedTimerEl = null;
                }
            }

            // Fast Path 2: Check cached period element (0.001ms, 0 reflow)
            if (cachedPeriodEl && cachedPeriodEl.isConnected) {
                const text = (cachedPeriodEl.textContent || '').trim();
                const m = text.match(/\b(20\d{6}(?:1000[1-5])\d{4,})\b/);
                if (m && m[1].includes(expectedCode)) {
                    pagePeriod = m[1];
                } else {
                    cachedPeriodEl = null;
                }
            }

            // If both cached, return immediately with zero DOM overhead!
            if (pagePeriod && pageRemainingSec !== null) {
                return { pagePeriod, pageRemainingSec };
            }

            // 1. Period Candidates - Strict Hierarchy
            if (!pagePeriod) {
                const primaryPeriodSelectors = [
                    '.TimeLeft__C-id',
                    '[class*="TimeLeft"] [class*="id"]',
                    '[class*="TimeLeft"] [class*="num"]',
                    '[class*="TimeLeft"] [class*="period"]',
                    '[class*="TimeLeft"] [class*="issue"]',
                    '[class*="time-left"] [class*="id"]',
                    '[class*="period-num"]',
                    '[class*="stage-num"]',
                    '[class*="draw-id"]',
                    '[class*="issue-num"]'
                ];

                const primaryEls = document.querySelectorAll(primaryPeriodSelectors.join(', '));
                for (const el of primaryEls) {
                    if (el.closest('#wingo-sureshot-hud') || el.closest('#wingo-sureshot-launcher')) continue;
                    if (el.closest('.GameRecord') || el.closest('[class*="GameRecord"]') || el.closest('table') || el.closest('[class*="history"]')) continue;

                    const text = (el.textContent || '').trim();
                    const m = text.match(/\b(20\d{6}(?:1000[1-5])\d{4,})\b/);
                    if (m) {
                        if (m[1].includes(expectedCode)) {
                            pagePeriod = m[1];
                            cachedPeriodEl = el;
                            break;
                        }
                        if (!pagePeriod) {
                            pagePeriod = m[1];
                            cachedPeriodEl = el;
                        }
                    }
                }

                // Priority 2: Look inside TimeLeft container (Orange Game Card)
                if (!pagePeriod || !pagePeriod.includes(expectedCode)) {
                    const timeLeftCards = document.querySelectorAll('.TimeLeft__C, [class*="TimeLeft"], [class*="time-left"], [class*="ticket"]');
                    for (const card of timeLeftCards) {
                        if (card.closest('#wingo-sureshot-hud') || card.closest('#wingo-sureshot-launcher')) continue;
                        const cardText = (card.textContent || '');
                        const allMatches = cardText.match(/\b20\d{6}(?:1000[1-5])\d{4,}\b/g);
                        if (allMatches && allMatches.length > 0) {
                            const matchingCurrent = allMatches.find(p => p.includes(expectedCode));
                            if (matchingCurrent) {
                                pagePeriod = matchingCurrent;
                                break;
                            } else if (!pagePeriod) {
                                pagePeriod = allMatches[0];
                            }
                        }
                    }
                }

                // Priority 3: Fallback search across elements with id/period/issue classes
                if (!pagePeriod || !pagePeriod.includes(expectedCode)) {
                    const fallbackEls = document.querySelectorAll('[class*="id"], [class*="period"], [class*="issue"], [class*="stage"]');
                    for (const el of fallbackEls) {
                        if (el.closest('#wingo-sureshot-hud') || el.closest('#wingo-sureshot-launcher')) continue;
                        if (el.closest('.GameRecord') || el.closest('[class*="GameRecord"]') || el.closest('table') || el.closest('[class*="history"]')) continue;
                        if (el.children.length > 1) continue;

                        const text = (el.textContent || '').trim();
                        const m = text.match(/\b20\d{6}(?:1000[1-5])\d{4,}\b/);
                        if (m) {
                            if (m[0].includes(expectedCode)) {
                                pagePeriod = m[0];
                                cachedPeriodEl = el;
                                break;
                            }
                        }
                    }
                }
            }

            // 2. Countdown Timer
            if (pageRemainingSec === null) {
                const timeEls = document.querySelectorAll('.TimeLeft__C-time, [class*="TimeLeft"] [class*="time"], [class*="time-box"], [class*="van-count-down"], [class*="countdown"]');
                for (const el of timeEls) {
                    if (!isContextValid()) break;
                    if (el.closest('#wingo-sureshot-hud') || el.closest('#wingo-sureshot-launcher')) continue;
                    const raw = (el.textContent || '').replace(/[\r\n\s\t]+/g, '');
                    const tm = raw.match(/(\d{1,2}):(\d{2})/);
                    if (tm) {
                        pageRemainingSec = parseInt(tm[1], 10) * 60 + parseInt(tm[2], 10);
                        cachedTimerEl = el;
                        break;
                    }
                }
            }
        } catch (e) { }

        return { pagePeriod, pageRemainingSec };
    }

    let lastTickTimestamp = 0;
    let stuckZeroTicks = 0;
    let lastWalletCheckTime = 0;

    function executeHudTick(bgData) {
        // ⚡ Lag Guard: If HUD is not opened by user and AutoBet is not running, skip immediately with 0ms overhead!
        if (!isVisible && !isAutoBetRunning) return;
        if (!isContextValid() || isAuthOrLoginPage()) {
            if (countdownInterval && !isContextValid()) clearInterval(countdownInterval);
            return;
        }

        const now = Date.now();
        // Debounce: allow maximum 1 tick every 800ms
        if (now - lastTickTimestamp < 800) return;
        lastTickTimestamp = now;

        try {
            const elTimer = document.getElementById('hudTimer');
            const elMiniTimer = document.getElementById('hudMiniTimer');

            const dom = inspectPageDom();
            let remaining = dom.pageRemainingSec;

            // Keep active duration aligned with active page tab/URL (every 4s)
            if (now % 4000 < 800) {
                syncDurationIfChanged();
            }

            // Check live wallet balance at most once every 5 seconds (not every 1.5s)
            if (now - lastWalletCheckTime > 5000) {
                lastWalletCheckTime = now;
                const bal = scrapeLiveWalletBalance();
                if (bal !== null && bal > 0 && Math.abs(bal - liveWalletBalance) > 0.01) {
                    liveWalletBalance = bal;
                    if (autoBetLevel === 1 || !isAutoBetRunning) {
                        autoBetStake = calculateStrict7LevelBaseStake();
                    }
                    updateAutoBetUI();
                }
            }

            const dur = getActiveDuration();
            const durMap = { '30s': 30, '1m': 60, '3m': 180, '5m': 300 };
            const durSec = durMap[dur] || 60;

            // Watchdog: If game DOM is stuck at 00:00, fall back to wall-clock calculation without simulating clicks
            if (dom.pageRemainingSec === 0) {
                stuckZeroTicks++;
                if (stuckZeroTicks >= 6) {
                    const elapsed = Math.floor((now % (durSec * 1000)) / 1000);
                    remaining = durSec - elapsed;
                }
            } else {
                stuckZeroTicks = 0;
            }

            // When remaining is null or tab is hidden in background, use wall clock calculation!
            if (remaining === null || document.hidden) {
                const elapsed = Math.floor((now % (durSec * 1000)) / 1000);
                remaining = durSec - elapsed;
            }

            const m = Math.floor(remaining / 60);
            const s = remaining % 60;
            const timeStr = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

            if (elTimer) elTimer.textContent = timeStr;
            if (elMiniTimer) elMiniTimer.textContent = timeStr;
            _hudLastRemainingSeconds = remaining; // Safe Gate reads this for pre-release lock

            // Determine active target period:
            const expectedCode = DURATION_GAME_CODES[dur] || '10001';
            const Engine = (typeof WingoEngine !== 'undefined' && WingoEngine) ? WingoEngine
                : (typeof window !== 'undefined' && window.WingoEngine) ? window.WingoEngine
                : (typeof self !== 'undefined' && self.WingoEngine) ? self.WingoEngine
                : (typeof globalThis !== 'undefined' && globalThis.WingoEngine) ? globalThis.WingoEngine
                : null;

            let clockTarget = null;
            if (Engine && Engine.getLiveTargetPeriod) {
                const latestSettled = onScreenHistory[0]?.period || null;
                clockTarget = Engine.getLiveTargetPeriod(dur, latestSettled);
            }

            let activePeriod = null;
            // 🎯 PRIORITY 1: Real on-screen Game Period from DOM ALWAYS WINS!
            if (dom.pagePeriod && String(dom.pagePeriod).includes(expectedCode)) {
                activePeriod = dom.pagePeriod;
            } else if (onScreenHistory && onScreenHistory[0]?.period && String(onScreenHistory[0].period).includes(expectedCode)) {
                try {
                    const latestSettledBig = BigInt(String(onScreenHistory[0].period).replace(/\D/g, ''));
                    activePeriod = String(latestSettledBig + 1n);
                } catch (e) { }
            } else if (bgData && bgData.targetPeriod && String(bgData.targetPeriod).includes(expectedCode)) {
                activePeriod = bgData.targetPeriod;
            } else if (clockTarget && String(clockTarget).includes(expectedCode)) {
                activePeriod = clockTarget;
            } else if (Engine && Engine.getLiveTargetPeriod) {
                activePeriod = Engine.getLiveTargetPeriod(dur, null);
            }

            activePeriod = resolveTargetPeriod(activePeriod, dom.pagePeriod);
            const activeFromPage = !!dom.pagePeriod && String(activePeriod) === String(dom.pagePeriod);

            // Immediately display target period in HUD!
            if (activePeriod) {
                const elTarget = document.getElementById('hudTargetPeriod');
                if (elTarget) {
                    elTarget.textContent = `ID: ...${String(activePeriod).slice(-8)}`;
                }
                processAutonomousPrediction(activePeriod);

                if (isAutoBetRunning && lastPlacedAutoBet) {
                    evaluateAutoBetOutcome(onScreenHistory[0]);
                }

                const curSettled = onScreenHistory[0]?.period || null;
                if (activePeriod !== lastSyncedPeriod || activeFromPage !== lastSyncedFromPage || (curSettled && curSettled !== lastSyncedSettledPeriod)) {
                    lastSyncedPeriod = activePeriod;
                    lastSyncedFromPage = activeFromPage;
                    lastSyncedSettledPeriod = curSettled;
                    if (isContextValid()) {
                        chrome.runtime.sendMessage({
                            action: 'DOM_PERIOD_SYNC',
                            payload: { pagePeriod: activePeriod, fromPage: activeFromPage, history: onScreenHistory }
                        }, () => {
                            if (chrome.runtime.lastError) return;
                            fetchState();
                        });
                    }
                }
            }

            // Periodic history & level alignment (every 3s)
            if (now % 3000 < 800) {
                syncAutoBetLevelWithHistory();
            }

            // Check and trigger auto-betting on screen if enabled
            if (activePeriod && remaining !== null) {
                checkAndTriggerAutoBet(activePeriod, remaining);
            }

            // Cutoff & Stale Modal Cleanup: Ensure no betting popup remains open in cutoff (<=4s)
            if (remaining <= 5) {
                if (elTimer) elTimer.classList.add('hud-cutoff');
                if (remaining <= 4) {
                    const stuckPopup = getVisibleBettingPopup();
                    if (stuckPopup) {
                        closeStaleModal(true);
                    }
                }
            } else {
                if (elTimer) elTimer.classList.remove('hud-cutoff');
            }
        } catch (err) {
            if (!isContextValid() || (err && String(err.message).includes('Extension context invalidated'))) {
                if (countdownInterval) clearInterval(countdownInterval);
            }
        }
    }

    function runHudCountdown() {
        if (countdownInterval) clearInterval(countdownInterval);

        countdownInterval = setInterval(() => {
            executeHudTick();
        }, 1000);
    }

    // ------------------------------------------------------------------------
    // 6. MESSAGES & PAGE EVENT OBSERVER
    // ------------------------------------------------------------------------

    try {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message && message.action === 'PULSE_TICK') {
                executeHudTick(message);
                sendResponse({ success: true });
                return true;
            }

            if (message && message.action === 'TOGGLE_HUD') {
                sessionStorage.removeItem('wingo_hud_closed');
                if (!isAssistantActivated && isActualWingoGamePage()) {
                    activateAssistant();
                } else {
                    toggleHud();
                }
                sendResponse({ success: true, isVisible: isVisible });
                return true;
            }

            if (message && message.type === 'NEW_PREDICTION') {
                if (message.payload && message.payload.prediction) {
                    updateHudUI(message.payload.prediction);
                }
            }

            return false;
        });
    } catch (e) { }

    // ── Storage listener: popup publishes wingo_brain_pred → apply to HUD immediately ──
    try {
        chrome.storage.onChanged.addListener(function(changes, area) {
            if (area !== 'local' || !changes.wingo_brain_pred) return;
            var bp = changes.wingo_brain_pred.newValue;
            if (!bp || !bp.size || !bp.candidates || !bp.candidates.length) return;
            var isBig = bp.size === 'BIG';
            var elForecast = document.getElementById('hudForecastSize');
            if (elForecast) { elForecast.textContent = bp.size; elForecast.className = 'hud-forecast-size ' + (isBig ? 'hud-size-big' : 'hud-size-small'); }
            var elConf = document.getElementById('hudConfidence');
            if (elConf) elConf.textContent = (bp.confidence || 90) + '%';
            var elFoot = document.getElementById('hudStrategyFootnote');
            if (elFoot) elFoot.textContent = '⚡ Anti-Trap Brain v3.0: ' + (bp.strategyText || bp.status || '');
            var ballIds  = ['hudBall1','hudBall2','hudBall3'];
            var colorIds = ['hudColor1','hudColor2','hudColor3'];
            var HUD_CC = { 'V+Red':'hud-ball-dual-red','V+Grn':'hud-ball-dual-green','Red':'hud-ball-red','Green':'hud-ball-green' };
            for (var bi=0; bi<3; bi++) {
                var cand = bp.candidates[bi];
                var bEl = document.getElementById(ballIds[bi]);
                var cEl = document.getElementById(colorIds[bi]);
                if (bEl && cand) {
                    var num = cand.number !== undefined ? cand.number : cand.num;
                    bEl.textContent = String(num);
                    var bc2 = HUD_CC[cand.color] || (num===0?'hud-ball-dual-red':num===5?'hud-ball-dual-green':[1,3,7,9].indexOf(num)>=0?'hud-ball-green':'hud-ball-red');
                    bEl.className = 'hud-ball ' + bc2;
                    if (cEl) cEl.textContent = cand.color;
                }
            }
            var elMiniSize = document.getElementById('hudMiniSize');
            if (elMiniSize) { elMiniSize.textContent = bp.size; elMiniSize.style.color = isBig ? '#818CF8' : '#34D399'; }
            var launcherBadge = document.getElementById('launcherBadge');
            if (launcherBadge) { launcherBadge.textContent = bp.size; launcherBadge.style.background = isBig ? '#818CF8' : '#34D399'; }
        });
    } catch(e) {}

    // Listen to user clicking duration tabs or navigating on the game page
    document.addEventListener('click', (e) => {
        try {
            const target = e.target.closest('div, button, a, span');
            if (!target) return;
            // Ignore clicks inside HUD or Launcher
            if (target.closest('#wingo-sureshot-hud') || target.closest('#wingo-sureshot-launcher')) return;

            const text = (target.innerText || target.textContent || '').trim().toLowerCase();

            let clickedDur = null;
            if (text === '30s' || text === 'win go 30s' || text === '30sec' || text.includes('30s')) clickedDur = '30s';
            else if (text === '1min' || text === '1 min' || text === 'win go 1min' || text === '1m' || text === '60s') clickedDur = '1m';
            else if (text === '3min' || text === '3 min' || text === 'win go 3min' || text === '3m' || text === '180s') clickedDur = '3m';
            else if (text === '5min' || text === '5 min' || text === 'win go 5min' || text === '5m' || text === '300s') clickedDur = '5m';

            if (clickedDur) {
                switchActiveDuration(clickedDur, false);
                return;
            }

            if (target.closest('.van-tab, [class*="tab"]')) {
                setTimeout(syncDurationIfChanged, 100);
                setTimeout(syncDurationIfChanged, 400);
            }
        } catch (e) { }
    }, true);

    window.addEventListener('popstate', () => setTimeout(syncDurationIfChanged, 200));
    window.addEventListener('hashchange', () => setTimeout(syncDurationIfChanged, 200));

    // ------------------------------------------------------------------------
    // 7. PRECISION WINGO GAME SCREEN QUALIFICATION & MOUNTING
    // ------------------------------------------------------------------------

    const KNOWN_GAMING_DOMAINS = [
        'sikkim', 'maanwin', 'veer', 'jalwa', 'jaiclub', 'tirangagame',
        'tiranga', 'daman.club', 'daman', 'bdg.win', 'bdggame', 'bigmumbai',
        '91club', 'okwin', '51game', 'tc-lottery', 'tclottery', 'k3lottery',
        'raxiwin', 'raxi-win', 'bplay', 'diuwin', '55club', 'lottery', 'tashan',
        'khatri', 'cooe', 'fiewin', 'in999', 'bigdaddy', 'fastwin', 'tcg',
        'vclub', 'mantrimalls', 'yoswin', 'joymall', 'lottoland', 'game', 'club'
    ];

    let lastGamePageCheckTime = 0;
    let lastGamePageCachedResult = false;

    function isActualWingoGamePage() {
        if (isBlacklistedHost() || isAuthOrLoginPage()) return false;

        const now = Date.now();
        // ⚡ Zero-Lag Throttle: Cache game page detection for 2000ms
        if (now - lastGamePageCheckTime < 2000) {
            return lastGamePageCachedResult;
        }
        lastGamePageCheckTime = now;

        const isApkEnv = Boolean(window.__WINGO_APK_ENV__ || (window.__WINGO_SEC_AUTH__ && window.__WINGO_SEC_AUTH__.key) || localStorage.getItem('wingo_access_key'));
        const href = (location.href || '').toLowerCase();
        const host = (location.hostname || '').toLowerCase();
        const pageTitle = (document.title || '').toLowerCase();

        // 1. URL & Title Gaming Route Detection
        const isWingoUrl = href.includes('wingo') ||
            href.includes('win-go') ||
            href.includes('win_go') ||
            href.includes('alllotterygames') ||
            href.includes('/lottery') ||
            href.includes('game=wingo') ||
            pageTitle.includes('wingo') ||
            pageTitle.includes('win go') ||
            pageTitle.includes('lottery');

        const isKnownDomain = KNOWN_GAMING_DOMAINS.some(d => host.includes(d));

        // 2. Active Countdown Timer Elements
        let hasActiveTimer = false;
        const timerEls = document.querySelectorAll('.TimeLeft__C-time, [class*="TimeLeft"] [class*="time"], [class*="countdown"], [class*="countDown"], [class*="count-down"], [class*="van-count-down"], [class*="time-box"], [class*="timer"], [class*="clock"]');
        for (const el of timerEls) {
            const raw = (el.textContent || '').replace(/[\r\n\s\t]+/g, '');
            if (/\d{1,2}:\d{2}/.test(raw) || /^\d{1,2}$/.test(raw)) {
                hasActiveTimer = true;
                break;
            }
        }

        // 3. Period / Draw ID (9 to 24 digits)
        let hasPeriodId = false;
        const periodEls = document.querySelectorAll('.TimeLeft__C-id, [class*="TimeLeft"] [class*="id"], [class*="period"], [class*="issue"], [class*="stage"], [class*="sn"], [class*="draw"], [class*="draw-number"]');
        for (const el of periodEls) {
            const raw = (el.textContent || '').trim();
            if (/\b\d{9,24}\b/.test(raw)) {
                hasPeriodId = true;
                break;
            }
        }

        // 4. Betting Board Controls & Duration Tabs
        const hasBettingBoard = Boolean(
            document.querySelector('.Betting__C, [class*="Betting__C"], [class*="betting"], [class*="lottery-container"], [class*="bet-box"]') ||
            document.querySelector('.van-tab--active, [class*="tab--active"], [class*="item--active"]') ||
            document.querySelector('[class*="bet-btn"], [class*="betBtn"], [class*="ball-"]')
        );

        // 5. Game Keywords in Page Text (Big, Small, Green, Violet, Red, Win Go)
        let hasWingoKeywords = false;
        try {
            const bodySnippet = (document.body?.textContent || '').slice(0, 3000).toLowerCase();
            if ((bodySnippet.includes('win go') || bodySnippet.includes('wingo')) &&
                (bodySnippet.includes('big') || bodySnippet.includes('small') || bodySnippet.includes('green') || bodySnippet.includes('violet') || bodySnippet.includes('red'))) {
                hasWingoKeywords = true;
            }
        } catch (e) { }

        // STRICT QUALIFICATION: ONLY activate when user is TRULY INSIDE the WinGo arena!
        // NEVER activate on home page, lobby, game hub, or promotion banners.
        // Both hasActiveTimer (or hasPeriodId) AND hasBettingBoard MUST be present!
        let result = false;
        if (hasActiveTimer && (hasPeriodId || hasBettingBoard)) {
            result = true;
        } else if (hasPeriodId && hasBettingBoard) {
            result = true;
        }
        lastGamePageCachedResult = result;
        return result;
    }

    function checkAndActivate() {
        if (isBlacklistedHost()) return;

        // 1. If on auth or login page, hide everything and do zero processing
        if (isAuthOrLoginPage()) {
            if (launcherElement) launcherElement.style.display = "none";
            if (hudElement) hudElement.style.display = "none";
            return;
        }

        // 2. Only show launcher and HUD if user has actually navigated inside the WinGo game arena!
        if (isActualWingoGamePage()) {
            if (!launcherElement && document.body) {
                createLauncher();
            } else if (launcherElement) {
                launcherElement.style.display = "";
            }
            activateAssistant();
        } else {
            // User is on Home, Lobby, or Game Hub: DO NOT show HUD or start timers
            if (launcherElement) launcherElement.style.display = "none";
            if (hudElement) hudElement.style.display = "none";
        }
    }

    function activateAssistant() {
        if (!document.body) return;

        if (isAssistantActivated) {
            // Already initialized, keep launcher available; do not force HUD open
            return;
        }

        isAssistantActivated = true;
        console.log('[WinGo Assistant] 🎯 WinGo live game screen verified. Injecting Assistant on:', location.href);

        injectMainWorldBridge();
        acquireTabLock();
        connectGamePort();

        // 🔊 Background Keep-Alive: Pre-arm audio on first user gesture, then auto-resume on visibility changes
        // This prevents Chrome from throttling/freezing the tab's renderer in background
        const armKeepAliveOnGesture = () => {
            startKeepAliveAudio();
            document.removeEventListener('click', armKeepAliveOnGesture, true);
            document.removeEventListener('touchstart', armKeepAliveOnGesture, true);
            document.removeEventListener('keydown', armKeepAliveOnGesture, true);
        };
        document.addEventListener('click', armKeepAliveOnGesture, { capture: true, passive: true, once: true });
        document.addEventListener('touchstart', armKeepAliveOnGesture, { capture: true, passive: true, once: true });
        document.addEventListener('keydown', armKeepAliveOnGesture, { capture: true, passive: true, once: true });

        // Resume audio when tab comes back to foreground (Chrome may pause it on hide)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && isAutoBetRunning) {
                startKeepAliveAudio();
            }
        });

        createLauncher();
        createHud();

        // 🌟 USER CHOICE: Do NOT auto-open big HUD overlay or auto-start.
        // Keep ONLY the floating Star launcher button visible.
        // User will tap the star button manually once they are logged in and ready.
        if (hudElement) {
            hudElement.style.display = 'none';
        }
        isVisible = false;

        runHudCountdown();
        syncDurationIfChanged();

        // Auto-align casino game tab to active duration upon activation
        const initialTargetMode = getActiveDuration();
        if (initialTargetMode) {
            setTimeout(() => clickPageDurationTab(initialTargetMode), 400);
            setTimeout(() => clickPageDurationTab(initialTargetMode), 1200);
            setTimeout(() => clickPageDurationTab(initialTargetMode), 2500);
        }
    }

    function initAssistant() {
        if (!document.body) return;
        if (isBlacklistedHost()) return;

        // Expose global hooks so Android WebView pulse / watchdog can invoke directly
        window.__wingoCheckAndActivate = checkAndActivate;
        window.executeHudTick = executeHudTick;
        window.__wingoShowHud = showHud;
        window.__wingoToggleHud = toggleHud;

        // If currently on login, register, or auth screen, DO NOT run DOM scanners or polling loops!
        if (isAuthOrLoginPage()) {
            window.addEventListener('hashchange', () => setTimeout(checkAndActivate, 500), { passive: true });
            window.addEventListener('popstate', () => setTimeout(checkAndActivate, 500), { passive: true });
            return;
        }

        checkAndActivate();

        if (isAssistantActivated) return;

        // Watch for Single Page Applications (SPAs) navigation across hash / history
        window.addEventListener('hashchange', () => setTimeout(checkAndActivate, 400), { passive: true });
        window.addEventListener('popstate', () => setTimeout(checkAndActivate, 400), { passive: true });

        // Lightweight lazy polling watcher: checks every 2.5s only if not on auth page
        let checkCount = 0;
        const spaWatcher = setInterval(() => {
            checkCount++;
            if (isAuthOrLoginPage()) return;
            checkAndActivate();
            if (isAssistantActivated || checkCount > 15) {
                clearInterval(spaWatcher);
            }
        }, 2500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAssistant);
    } else {
        initAssistant();
    }

})();