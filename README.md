# 🧭 Ceylon Compass — AI-Powered Sri Lanka Travel Planner

![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=flat-square&logo=leaflet&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?style=flat-square&logo=framer&logoColor=white)
![Ceylon AI](https://img.shields.io/badge/Ceylon_AI-Gemini_3.5_Flash_Lite-4285F4?style=flat-square&logo=google&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=flat-square)

> **Live Demo:** https://rkaddiwanjana04-ops.github.io/ceylon-compass/
>
> **Two monsoons, one extraordinary island.** Discover the right side of Sri Lanka for your exact travel dates — featuring **Ceylon AI** (Google Gemini proxy + smart fallback), **65+ real Sri Lankan destinations & hidden gems**, interactive OpenStreetMap routing, and dynamic budget planning.

---

## ✨ Key Features

- **🤖 Live Google Gemini AI Concierge** (`server.js`)
  - Answers only what visitors ask in **English, Sinhala, or Singlish** with clear, warm, practical travel tips.
  - Renders **real photo place cards** directly inside the chat with in-season status, fees, hours, and hidden gem alternatives.
  - Builds one-click itineraries straight from natural-language prompts (e.g., *"Plan a 5 day wildlife trip in July"*).
  - Gracefully falls back to a built-in smart local engine if no API key is configured.
  - **Security-first:** API keys live strictly in `.env` on the Node proxy server — never exposed in client-side Vite bundles.

- **🗺️ Dual-Monsoon Season Explorer**
  - Interactive 12-month selector showing which coast & region is in peak sunshine (Yala / Maha / Inter-monsoon).
  - Powered by **free OpenStreetMap tiles** (zero API key required!) with dark-mode styling and smooth `flyTo` animations.

- **🧭 65 Iconic Destinations + 65 Hidden Gems (All 9 Provinces)**
  - Real verified Wikimedia Commons photography across Colombo, Jaffna, Mannar, Trincomalee, Pasikudah, Batticaloa, Cultural Triangle, Yala, Wilpattu, Sinharaja, Kandy, Ella, **15+ Nuwara Eliya spots**, and the South Coast.
  - Live search bar, vibe filters (`Beaches`, `Culture`, `Wildlife`, `Adventure`, `Hill Country`), wishlist bookmarks (`localStorage`), and 12-month season strip.
  - **Automatic Nearby Sub-Places:** Click any destination (e.g., *Nuwara Eliya*) to explore all surrounding attractions sorted by real GPS distance (`km` / `m`).

- **📅 Smart Route Architect & Dynamic Cost Estimator**
  - Builds season-optimized multi-day itineraries with an interactive Leaflet route map and pulsing day pins.
  - **One-click Iconic ↔ Hidden Gem swap** on every stop.
  - **Travelers stepper (`1–8`)** with real-time shared room & transport cost splitting across **Stay, Food & Cafes, Transport (actual km), and Entry Fees**, plus **USD / LKR** currency toggle.
  - **Copy, Print, & Save trips** locally (`localStorage`).

- **🎒 Smart Packing Assistant**
  - Auto-adapts essential items to your travel month and vibe with an animated completion ring.

- **🎨 Modern Tropical UI**
  - Emerald, Lagoon Teal, and Saffron Gold design system with **Playfair Display** + **Plus Jakarta Sans**.
  - Ken Burns hero slideshow, floating glass navbar, scroll progress bar, toast notifications, and Dark / Light mode.

---

## 🏗️ Project Structure

```text
ceylonai/
├── server.js                    # Secure Node.js Gemini AI proxy (/api/chat, /api/health)
├── .env.example                 # Environment template (copy to .env — never commit .env!)
├── vite.config.js               # Vite config with /api proxy to localhost:8787
├── tailwind.config.js           # Custom CeylonAI theme palette & animations
└── src/
    ├── App.jsx                  # Hero slideshow, navbar, planner, stats & layout
    ├── index.css                # Glassmorphism, animations & dark-mode map styling
    ├── data/
    │   └── places.json          # 65 Sri Lanka destinations + hidden gems + real photos
    ├── components/
    │   ├── Explore.jsx          # Searchable gallery, detail modal & nearby sub-places
    │   ├── Season.jsx           # 12-month dual-monsoon explorer & region progress bars
    │   ├── Itinerary.jsx        # Route map, timeline, gem swaps & dynamic cost breakdown
    │   ├── Map.jsx              # OpenStreetMap + Leaflet markers, polylines & flyTo
    │   ├── PackingChecklist.jsx # Month & vibe-aware packing checklist
    │   └── Chat.jsx             # Gemini AI chat drawer with real photo place cards
    └── utils/
        ├── recommender.js       # Season logic, monsoon info, trip builder & drive math
        └── concierge.js         # API client + local smart fallback engine
```

---

## 🚀 Getting Started

### 1. Clone & install dependencies
```bash
git clone https://github.com/rkaddiwanjana04-ops/ceylon-compass.git
cd ceylon-compass
npm install
```

### 2. Configure Gemini AI (Optional — required for Live AI mode)
Copy `.env.example` to `.env` and add your free key from [Google AI Studio](https://aistudio.google.com/apikey):

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=8787
```

### 3. Run the app (two terminals)
```bash
# Terminal 1 — Vite frontend (http://localhost:5173)
npm run dev

# Terminal 2 — Gemini AI proxy server (http://localhost:8787)
npm run server
```

### 4. Production build
```bash
npm run build
```

---

## 🔒 Security Note
- `.env` is listed in `.gitignore` so your `GEMINI_API_KEY` is never committed to version control.
- All Gemini requests go through `server.js` — never place API keys directly inside `src/` files.

---

## 🎯 Engineering Highlights
- **Secure Backend-for-Frontend (BFF) Proxy:** Zero API keys leaked to client bundles; Node.js proxy handles structured JSON output, markdown fence stripping, and conversation history sanitization.
- **Graceful Degradation:** Works 100% offline/static on GitHub Pages via the built-in Sri Lanka smart engine when `VITE_AI_API_URL` is not configured.
- **CI/CD Automation:** Automated build & deploy pipeline via GitHub Actions (`.github/workflows/deploy.yml`).
- **Performance & UX:** Preloaded `1920px` hero imagery, Haversine GPS distance sorting for nearby sub-places, `localStorage` persistence, dark mode, and print-ready itineraries.

## 📸 Credits & License
- Released under the [MIT License](LICENSE).
- Destination photography sourced from Wikimedia Commons / Wikipedia contributors.
- Maps provided by © OpenStreetMap contributors.
- Entry fees, drive times, and travel budgets are approximate estimates for planning purposes.

---
Built with ❤️ by **[rkaddiwanjana04-ops](https://github.com/rkaddiwanjana04-ops)**
