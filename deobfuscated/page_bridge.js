/**
 * WinGo Sureshot Pro - Main World Page Bridge (Ultra-Clean, Zero-Interference)
 * Only runs on verified gaming domains.
 * Provides passive visibility maintenance and zero request interception.
 */

(function () {
    'use strict';

    const host = (location.hostname || '').toLowerCase();
    const href = (location.href || '').toLowerCase();
    if (
        !host ||
        host === 'wingoaibot.com' || host.endsWith('.wingoaibot.com') ||
        host === 'localhost' || host === '127.0.0.1' ||
        host.includes('google.') || host.includes('youtube.') || host.includes('github.')
    ) {
        return;
    }

    if (window.__WINGO_PAGE_BRIDGE_ACTIVE__) return;
    try {
        Object.defineProperty(window, '__WINGO_PAGE_BRIDGE_ACTIVE__', {
            value: true,
            writable: false,
            configurable: false,
            enumerable: false
        });
    } catch (e) {
        window.__WINGO_PAGE_BRIDGE_ACTIVE__ = true;
    }

    // Do NOT override window.fetch or XMLHttpRequest!
    // Native network operations remain 100% untouched for flawless login, token storage, and session persistence.

    // =========================================================================
    // 🔒 BACKGROUND TAB VISIBILITY SPOOF — MAIN WORLD
    // Forces game's Vue.js to always treat this tab as visible & active.
    // Without this, Chrome sets document.hidden=true when tab goes to background,
    // causing Vue to pause all animations & click handlers → bets fail silently.
    // =========================================================================
    try {
        const _nativeHidden = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden')
            || Object.getOwnPropertyDescriptor(document, 'hidden');
        const _nativeVisState = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState')
            || Object.getOwnPropertyDescriptor(document, 'visibilityState');

        Object.defineProperty(document, 'hidden', {
            get: () => false,
            configurable: true,
            enumerable: true
        });
        Object.defineProperty(document, 'visibilityState', {
            get: () => 'visible',
            configurable: true,
            enumerable: true
        });

        // Suppress visibilitychange events so Vue doesn't react to background switch
        const _origAddListener = document.addEventListener.bind(document);
        document.addEventListener = function(type, listener, opts) {
            if (type === 'visibilitychange') return; // drop game's visibility listeners
            return _origAddListener(type, listener, opts);
        };

        // Dispatch a fake "visible" event in case Vue already attached before us
        setTimeout(() => {
            try { document.dispatchEvent(new Event('visibilitychange')); } catch (e) {}
        }, 500);

        console.log('[WinGo Assistant] 👁️ Visibility spoof active — tab always VISIBLE to game engine.');
    } catch (e) {
        console.warn('[WinGo Assistant] Visibility spoof failed:', e.message);
    }

    // =========================================================================
    // 🔒 PAGE VISIBILITY API — Prevent background tab renderer freeze
    // navigator.locks (WebLock) keeps Chromium from suspending this renderer
    // =========================================================================
    try {
        if (navigator.locks && navigator.locks.request) {
            navigator.locks.request('wingo_page_bridge_lock', { mode: 'shared' }, () => {
                return new Promise(() => {}); // Never resolves — keeps lock forever
            }).catch(() => {});
        }
    } catch (e) {}

    console.log('[WinGo Assistant] ⚡ Page Bridge loaded: Native performance mode active.');
})();
