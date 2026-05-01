import { useState, useMemo, useCallback, useRef } from 'react';
import { useWeatherShield } from './hooks/useWeatherShield';
import { analyzeWeather } from './utils/weatherLogic';
import Header from './components/Header';
import ActionBanner from './components/ActionBanner';
import WeatherCard from './components/WeatherCard';
import AlertPanel from './components/AlertPanel';
import ForecastStrip from './components/ForecastStrip';
import './App.css';

/**
 * KisanShield — Weather Protection Dashboard
 * Main application component with mock data testing support.
 */
export default function App() {
  // ── Reactive cursor glow (disabled on touch devices for performance) ──
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const rafRef = useRef(null);
  const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  const handleMouseMove = useCallback((e) => {
    if (isTouchDevice) return; // skip on mobile to prevent lag
    if (rafRef.current) return; // throttle via RAF
    rafRef.current = requestAnimationFrame(() => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      setMousePos({ x, y });
      rafRef.current = null;
    });
  }, [isTouchDevice]);

  // ── Mock data state for testing ──
  const [mockEnabled, setMockEnabled] = useState(false);
  const [mockValues, setMockValues] = useState({
    temperature: 2,
    humidity: 85,
    windSpeed: 3,
    precipProbability: 0.3,
  });

  // Build mock data shaped like Open-Meteo response when mock is enabled
  const mockOverrideData = useMemo(() => {
    if (!mockEnabled) return null;
    const now = new Date();
    const mockWindKmh = mockValues.windSpeed * 3.6; // convert m/s to km/h for Open-Meteo format
    const wmoCode = mockValues.temperature < 4 ? 71 : 0;

    const hourlyTimes = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getTime() + i * 3600000);
      return d.toISOString().slice(0, 16);
    });

    const dailyTimes = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() + i * 86400000);
      return d.toISOString().slice(0, 10);
    });

    return {
      current: {
        temperature_2m: mockValues.temperature,
        apparent_temperature: mockValues.temperature - 2,
        relative_humidity_2m: mockValues.humidity,
        wind_speed_10m: mockWindKmh,
        wind_direction_10m: 180,
        wind_gusts_10m: mockWindKmh * 1.5,
        pressure_msl: 1013,
        cloud_cover: 80,
        weather_code: wmoCode,
      },
      hourly: {
        time: hourlyTimes,
        temperature_2m: hourlyTimes.map((_, i) => mockValues.temperature + Math.sin(i / 3) * 3),
        relative_humidity_2m: hourlyTimes.map(() => mockValues.humidity),
        wind_speed_10m: hourlyTimes.map(() => mockWindKmh + Math.random() * 3),
        precipitation_probability: hourlyTimes.map(() => Math.round(mockValues.precipProbability * 100)),
        weather_code: hourlyTimes.map(() => wmoCode),
      },
      daily: {
        time: dailyTimes,
        temperature_2m_max: dailyTimes.map(() => mockValues.temperature + 5),
        temperature_2m_min: dailyTimes.map(() => mockValues.temperature - 3),
        precipitation_probability_max: dailyTimes.map(() => Math.round(mockValues.precipProbability * 100)),
        wind_speed_10m_max: dailyTimes.map(() => mockWindKmh),
        sunrise: dailyTimes.map((d) => `${d}T05:30`),
        sunset: dailyTimes.map((d) => `${d}T18:45`),
        weather_code: dailyTimes.map(() => wmoCode),
        uv_index_max: dailyTimes.map(() => 2),
      },
    };
  }, [mockEnabled, mockValues]);

  const { weatherData, analysis, loading, locating, error, locationError, lastUpdated, refetch, refreshLocation } =
    useWeatherShield(mockOverrideData);

  // If mock is enabled, re-analyze based on mock values directly
  const displayAnalysis = useMemo(() => {
    if (mockEnabled) {
      return analyzeWeather({
        temperature: mockValues.temperature,
        humidity: mockValues.humidity,
        windSpeed: mockValues.windSpeed,
        precipProbability: mockValues.precipProbability,
      });
    }
    return analysis;
  }, [mockEnabled, mockValues, analysis]);

  const handleMockChange = (field, value) => {
    setMockValues((prev) => ({ ...prev, [field]: parseFloat(value) || 0 }));
  };

  const applyPreset = (preset) => {
    setMockEnabled(true);
    if (preset === 'frost') {
      setMockValues({ temperature: 2, humidity: 90, windSpeed: 2, precipProbability: 0.3 });
    } else if (preset === 'heat') {
      setMockValues({ temperature: 44, humidity: 25, windSpeed: 5, precipProbability: 0.05 });
    } else if (preset === 'storm') {
      setMockValues({ temperature: 22, humidity: 95, windSpeed: 14, precipProbability: 0.95 });
    }
  };

  // ── Loading State ──
  if ((loading || locating) && !weatherData) {
    return (
      <div
        className="main-viewport"
        onMouseMove={handleMouseMove}
        style={{ '--x': `${mousePos.x}%`, '--y': `${mousePos.y}%` }}
      >
        <div className="app">
          <div className="loading-screen">
            <span className="loading-screen__icon">🛡️</span>
            <span className="loading-screen__text">
              {locating ? '📡 Locating you…' : 'Loading KisanShield…'}
            </span>
            <div className="loading-screen__bar" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="main-viewport"
      onMouseMove={handleMouseMove}
      style={{ '--x': `${mousePos.x}%`, '--y': `${mousePos.y}%` }}
    >
    <div className="app" id="kisan-shield-app">
      <Header
        location={weatherData?.location}
        lastUpdated={lastUpdated}
        onRefresh={refetch}
        onRefreshLocation={refreshLocation}
        loading={loading}
        locating={locating}
        locationError={locationError}
      />

      {error && (
        <div className="error-notice" id="error-notice">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Action Banner — changes color by severity */}
      {displayAnalysis && (
        <ActionBanner
          severity={displayAnalysis.overallSeverity}
          message={displayAnalysis.bannerMessage}
          alertCount={displayAnalysis.alerts.length}
        />
      )}

      {/* ── Dashboard Grid: single-col mobile → multi-col desktop ── */}
      <div className="dashboard-grid">
        <section className="dashboard-grid__weather">
          {/* Weather Stats */}
          <WeatherCard weatherData={weatherData} />
        </section>

        <section className="dashboard-grid__alerts">
          {/* Active Alerts */}
          {displayAnalysis && <AlertPanel alerts={displayAnalysis.alerts} />}
        </section>
      </div>

      {/* 12-Hour Forecast — full width */}
      <ForecastStrip hourlyForecast={weatherData?.hourlyForecast} />

      {/* ── Mock Data Testing Panel ── */}
      <div className="mock-panel" id="mock-panel">
        <div className="mock-panel__title">
          🧪 Weather Simulation Panel
          <span style={{ fontSize: '0.7rem', opacity: 0.6, fontWeight: 400 }}>
            (Test alert triggers)
          </span>
        </div>

        <div className="mock-panel__grid">
          <div className="mock-panel__field">
            <label htmlFor="mock-temp">Temperature (°C)</label>
            <input
              id="mock-temp"
              type="number"
              step="0.5"
              value={mockValues.temperature}
              onChange={(e) => handleMockChange('temperature', e.target.value)}
            />
          </div>
          <div className="mock-panel__field">
            <label htmlFor="mock-humidity">Humidity (%)</label>
            <input
              id="mock-humidity"
              type="number"
              step="1"
              value={mockValues.humidity}
              onChange={(e) => handleMockChange('humidity', e.target.value)}
            />
          </div>
          <div className="mock-panel__field">
            <label htmlFor="mock-wind">Wind Speed (m/s)</label>
            <input
              id="mock-wind"
              type="number"
              step="0.5"
              value={mockValues.windSpeed}
              onChange={(e) => handleMockChange('windSpeed', e.target.value)}
            />
          </div>
          <div className="mock-panel__field">
            <label htmlFor="mock-precip">Precip. Prob. (0–1)</label>
            <input
              id="mock-precip"
              type="number"
              step="0.05"
              min="0"
              max="1"
              value={mockValues.precipProbability}
              onChange={(e) => handleMockChange('precipProbability', e.target.value)}
            />
          </div>
        </div>

        <div className="mock-panel__actions">
          <button
            className="mock-panel__btn mock-panel__btn--frost"
            onClick={() => applyPreset('frost')}
            id="preset-frost"
          >
            ❄️ Frost (2°C)
          </button>
          <button
            className="mock-panel__btn mock-panel__btn--heat"
            onClick={() => applyPreset('heat')}
            id="preset-heat"
          >
            🔥 Heatwave (44°C)
          </button>
          <button
            className="mock-panel__btn mock-panel__btn--apply"
            onClick={() => setMockEnabled(true)}
            id="btn-apply-mock"
          >
            ▶ Apply Mock
          </button>
          <button
            className="mock-panel__btn mock-panel__btn--reset"
            onClick={() => setMockEnabled(false)}
            id="btn-reset-live"
          >
            ↩ Live Data
          </button>
        </div>
      </div>

      <footer className="footer">
        <p>
          KisanShield v1.0 • Powered by{' '}
          <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">
            Open-Meteo API
          </a>
          {' '}(Free, no API key required)
        </p>
        <p>Built for Indian farmers • Live data for Gurgaon • Refreshes every 10 minutes</p>
      </footer>
    </div>
    </div>
  );
}
