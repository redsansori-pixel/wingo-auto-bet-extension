/**
 * Wallet guard, stake sizing and paper-trading stats for auto-bet.
 * Pure logic: no DOM, no storage. content.js owns when these are called.
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.WingoRisk = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const SIZE_PAYOUT = 1.96;   // total returned per 1 staked on a winning Big/Small
    const NUMBER_PAYOUT = 8.82; // total returned per 1 staked on a winning number
    const PROFIT_TO_RISK = 5;
    const PAPER_DEFAULT_BALANCE = 10000;

    const clamp = (v, min, max, fallback) =>
        Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : fallback;

    function createSession(o) {
        const balance = o.balance > 0 ? o.balance : (o.paper ? PAPER_DEFAULT_BALANCE : 0);
        const stopLoss = Math.floor(balance * clamp(o.stopLossPct, 1, 20, 5) / 100);
        return {
            paper: Boolean(o.paper),
            startBalance: balance,
            baseStake: Math.max(1, Math.floor(balance * clamp(o.stakePct, 1, 2, 1) / 100)),
            reserve: Math.floor(balance * clamp(o.reservePct, 0, 95, 50) / 100),
            stopLoss,
            takeProfit: stopLoss * PROFIT_TO_RISK,
            dailyCap: Math.floor(clamp(o.dailyCap, 1, 5000, 100)),
            day: o.day,
            betsToday: o.betsToday || 0,
            pnl: 0,
            period: null,
            halted: null
        };
    }

    function check(s, bet) {
        const no = (reason) => ({ ok: false, reason });
        if (!s) return no('No active session');
        if (s.halted) return no(s.halted);
        if (bet.day !== s.day) { s.day = bet.day; s.betsToday = 0; }
        if (!(bet.cost > 0) || !Number.isFinite(bet.cost)) return no('Invalid bet amount');
        if (s.pnl >= s.takeProfit && s.takeProfit > 0) return no(`Take-profit reached (+₹${Math.floor(s.pnl)})`);
        if (s.pnl - bet.cost < -s.stopLoss) return no(`Stop-loss: a ₹${bet.cost} bet could take the session past -₹${s.stopLoss}`);
        const sameRound = bet.period && bet.period === s.period;
        if (!sameRound && s.betsToday >= s.dailyCap) return no(`Daily cap reached (${s.dailyCap} bets)`);
        if (!s.paper) {
            if (!(bet.balance > 0)) return no('Wallet balance cannot be read');
            if (bet.balance - bet.cost < s.reserve) return no(`Locked reserve: balance would drop below ₹${s.reserve}`);
        }
        return { ok: true };
    }

    function commit(s, cost, period) {
        s.pnl -= cost;
        if (!period || period !== s.period) s.betsToday++;
        s.period = period || null;
    }

    function halt(s, reason) {
        if (s && !s.halted) s.halted = reason;
    }

    function payout(bet, draw) {
        const u = bet.unitStake;
        const n = draw.number === null || draw.number === undefined || draw.number === '' ? null : Number(draw.number);
        const hit = (list) => n !== null && Array.isArray(list) && list.map(Number).includes(n);
        let total = 0;
        if (bet.type === 'SIZE') total = draw.size === bet.value ? u * SIZE_PAYOUT : 0;
        else if (bet.type === '3_NUMBERS') total = hit(bet.value) ? u * NUMBER_PAYOUT : 0;
        else if (bet.type === 'COMBO') {
            total = (draw.size === bet.value.size ? u * SIZE_PAYOUT : 0) + (hit(bet.value.numbers) ? u * NUMBER_PAYOUT : 0);
        }
        return Math.round(total * 100) / 100;
    }

    function emptyStats() {
        return { rounds: 0, wins: 0, net: 0, unresolved: 0 };
    }

    function recordPaper(stats, cost, returned) {
        stats.rounds++;
        if (returned > 0) stats.wins++;
        stats.net += returned - cost;
    }

    function report(stats) {
        if (!stats.rounds) return 'Paper report: no settled rounds yet';
        const rate = stats.wins / stats.rounds;
        const margin = 196 * Math.sqrt(0.25 / stats.rounds);
        const net = Math.round(stats.net);
        let text = `Paper report: ${stats.rounds} rounds, ${(rate * 100).toFixed(1)}% won (±${margin.toFixed(0)}), net ${net < 0 ? '-' : '+'}₹${Math.abs(net)}`;
        if (stats.unresolved) text += `, ${stats.unresolved} unread`;
        if (stats.rounds < 500) text += ' — too few rounds to tell skill from luck';
        return text;
    }

    return { createSession, check, commit, halt, payout, emptyStats, recordPaper, report };
}));
