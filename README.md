# 🛡️ KisanShield — Weather Protection Dashboard

A real-time, mobile-first weather protection dashboard built for Indian farmers. Features dynamic geolocation, agricultural threat alerts, and a reactive Red/Black glass UI with cursor-tracking glow effects.

---

## ✨ Features

- **Real-Time Weather** — Powered by [Open-Meteo API](https://open-meteo.com) (free, no API key required)
- **Dynamic Geolocation** — Uses Browser Geolocation API to detect the user's location automatically, with reverse geocoding via Nominatim (OpenStreetMap)
- **Agricultural Alerts** — Threshold-based logic engine for:
  - ❄️ Frost Warning (< 4°C)
  - 🔥 Heatwave Alert (> 40°C)
  - 💨 High Wind Advisory (> 15 km/h)
  - 🌧️ Heavy Precipitation (> 70% probability)
  - 💧 High Humidity Watch (> 85%)
- **Actionable Recommendations** — Each alert includes farmer-specific actions (e.g., "Cover crops with frost cloth")
- **Reactive UI** — Cursor-tracking radial gradient glow (Red & Blue on pitch-black), glassmorphism cards with `backdrop-filter: blur(20px)`
- **Mobile-First CSS Grid** — Single column on phones (< 600px), multi-column dashboard on tablets/desktops (≥ 768px)
- **Weather Simulation Panel** — Mock data presets (Frost 2°C, Heatwave 44°C) for testing alert triggers without waiting for real weather conditions
- **Auto-Refresh** — Weather data refreshes every 10 minutes

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite |
| Styling | Vanilla CSS (CSS Grid, CSS Variables, Glassmorphism) |
| API | Open-Meteo Forecast API (free, no key) |
| Geolocation | Browser Geolocation API + Nominatim Reverse Geocoding |
| Font | Inter (Google Fonts) |

---

## 📁 Project Structure

```
kisan-shield/
├── index.html
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx                     # Entry point
│   ├── App.jsx                      # Main app — cursor glow + mock panel
│   ├── App.css
│   ├── index.css                    # Global design system (Red/Black glass)
│   ├── hooks/
│   │   └── useWeatherShield.js      # Open-Meteo + Geolocation hook
│   ├── utils/
│   │   └── weatherLogic.js          # Alert threshold engine
│   └── components/
│       ├── Header.jsx / .css        # Branding + location + refresh
│       ├── ActionBanner.jsx / .css   # Severity-colored alert banner
│       ├── WeatherCard.jsx / .css    # Current conditions card
│       ├── AlertPanel.jsx / .css     # Alert cards with recommendations
│       └── ForecastStrip.jsx / .css  # 12-hour scrolling forecast
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
git clone https://github.com/Tanishq4176/Capstone-2026-web-dev.git

# Navigate to project
cd kisan-shield

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:5173/`

### Production Build

```bash
npm run build
```

---

## 📱 Responsive Design

| Breakpoint | Layout |
|---|---|
| < 600px (phones) | Single column (`1fr`), full-width stacking |
| ≥ 600px (large phones) | 2-column grids for inputs/stats |
| ≥ 768px (tablets/desktop) | Multi-column dashboard (`1.2fr 1fr`) |
| ≥ 1024px (large screens) | Scaled font (18px base) for outdoor readability |

---

## 🧪 Testing Alerts

Use the **Weather Simulation Panel** at the bottom of the dashboard:

1. Click **❄️ Frost (2°C)** → Triggers Frost Warning + High Humidity Advisory
2. Click **🔥 Heatwave (44°C)** → Triggers Heatwave Critical Alert
3. Click **↩ Live Data** → Returns to real-time Open-Meteo data

---

## 🎨 Design Philosophy

- **Pitch Black Background** (`#050505`) with reactive cursor-tracking Red/Blue radial gradient
- **Glassmorphism** — `rgba(20, 20, 20, 0.6)` cards with `backdrop-filter: blur(20px)` and thin red borders
- **Neon Red** (`#ff4d4d`) for alerts and warnings
- **Neon Blue** (`#00d4ff`) for weather info and data values
- **Mouse tracking disabled on touch devices** for mobile performance optimization

---

## 📄 License

This project was built as part of a Capstone 2026 Web Development assignment.

---

Built with ❤️ for Indian farmers
