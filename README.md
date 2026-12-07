# WinGo Sureshot Pro — AI Predictor & Assistant

> **Smart AI Adaptive Brain v2.0** — Real-time WinGo sequence analyzer with live countdown, probability matrix, and floating in-page HUD.

---

## What It Does

WinGo Sureshot Pro is a Chrome extension that monitors live WinGo draw feeds on platforms like **dmplay20.com** and applies a statistical ensemble engine to surface the highest-probability candidates for each upcoming cycle. It is a **mathematical sequence analyzer and educational probability modeling tool** — it does not place bets or interact with any real-money gambling systems.

---

## Features

| Feature | Description |
|---|---|
| 🧠 **Smart AI Engine v2.0** | Ensemble of Dragon, KK N-9, Zigzag, and Confluence algorithms |
| 🎯 **Probability Matrix** | Ranks top 3 number candidates with color and confidence score |
| ⏱️ **Live Countdown** | Real-time cycle countdown with 5-second lockdown alert |
| 📊 **Floating In-Page HUD** | Overlay panel on the game page — no need to open the popup |
| 🕒 **Cycle Speed Tabs** | 30s Turbo, 1 Min Classic, 3 Min Pro, 5 Min Deep |
| 📈 **Performance Ledger** | Tracks accuracy rate, hit/miss count, current streak, simulated score |
| 🔄 **Recent Cycle History** | Table of last evaluated draws with number, color, class, and result |
| ⚙️ **Settings Page** | Full options UI for configuration |
| 🔔 **Background Service Worker** | Continuously syncs live round data even when popup is closed |

---

## Supported Platforms

The extension injects on **all URLs** and is designed for WinGo-style lottery platforms, specifically tested on **dmplay20.com**.

---

## Installation (Developer / Unpacked Mode)

1. **Clone or download** this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select this folder (`wingo-extension-pro-v1.1/`).
5. The extension icon will appear in your toolbar.

> **Requirements:** Chrome (MV3), or any Chromium-based browser that supports Manifest V3.

---

## Usage

1. Navigate to your WinGo platform (e.g., dmplay20.com) and log in.
2. Click the **WinGo Sureshot Pro** icon in the Chrome toolbar.
3. Select your **cycle speed** (30s / 1m / 3m / 5m) using the tabs at the top.
4. Watch the **Probability Matrix** update with:
   - **Top 3 Sequence Candidates** ranked by statistical weight
   - **Candidate Color** (Red / Green / Violet)
   - **Consensus Confidence Index** (0–100%)
   - **Strategy logic** explanation
5. Click **📊 Float In-Page HUD** to pin the overlay directly onto the game page.
6. Use **Refresh Feed** to manually trigger a data sync.
7. Open **Settings** (⚙️) to configure behavior.

---

## Algorithm Engine

The prediction engine (`engine.js`) runs five complementary strategies:

- **Dragon Pattern** — detects sustained directional streaks
- **KK N-9** — reference-period correlation analysis
- **Zigzag** — alternation / reversal detection
- **Confluence** — multi-strategy vote consensus
- **Autonomous Smart AI Fallback** — digital-root and color-frequency heuristics when live data is thin

Results are combined into a single ranked output with a confidence score. The engine also **learns** from settled rounds via `learnSettledRound`, updating internal weights over time.

---

## Project Structure

```
wingo-extension-pro-v1.1/
├── manifest.json        # MV3 manifest
├── background.js        # Service worker — round sync, alarms, storage
├── engine.js            # Prediction engine (all algorithms)
├── popup.html           # Extension popup UI
├── popup.js             # Popup logic and rendering
├── popup_init.js        # Popup initialization
├── popup.css            # Popup styles
├── content.js           # Content script — in-page HUD logic
├── content.css          # In-page HUD styles
├── page_bridge.js       # MAIN-world bridge for page data extraction
├── options.html         # Settings page
├── options.js           # Settings logic
├── options.css          # Settings styles
├── icons/               # Extension icons (16, 32, 48, 128 px)
├── silent.wav           # Silent audio for background keep-alive
└── deobfuscated/        # Human-readable source (fully annotated)
```

---

## Deobfuscated Source

The `deobfuscated/` directory contains fully readable, annotated versions of all JavaScript files. All obfuscator.io string-array encoding has been removed and every variable has been renamed to reflect its actual purpose:

- `deobfuscated/background.js` — service worker with named variables
- `deobfuscated/engine.js` — prediction engine with all 14 functions named
- `deobfuscated/popup.js` — popup rendering logic
- `deobfuscated/options.js` — settings handler

---

## Disclaimer

> ⚖️ This tool is **purely a mathematical sequence analyzer and educational probability modeling tool**. It does not place bets, interact with payment systems, or provide financial advice. Use responsibly and in accordance with the terms of service of any platform you visit.

---

## License

This project is provided as-is for educational and research purposes.
