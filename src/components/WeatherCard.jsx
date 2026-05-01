import './WeatherCard.css';
import { msToKmh } from '../utils/weatherLogic';

/**
 * Main weather stats card — large, readable metrics for outdoor use.
 */
export default function WeatherCard({ weatherData }) {
  if (!weatherData) return null;

  const {
    temperature,
    feelsLike,
    humidity,
    windSpeed,
    windDeg,
    pressure,
    uvi,
    visibility,
    clouds,
    weatherMain,
    weatherDescription,
    weatherIcon,
    sunrise,
    sunset,
    precipProbability,
  } = weatherData;

  const windKmh = msToKmh(windSpeed);

  const windDirection = getWindDirection(windDeg);
  const iconUrl = `https://openweathermap.org/img/wn/${weatherIcon}@2x.png`;

  return (
    <div className="weather-card" id="weather-card">
      <div className="weather-card__header">
        <div className="weather-card__icon-block">
          <img src={iconUrl} alt={weatherDescription} className="weather-card__icon" />
          <span className="weather-card__condition">{weatherMain}</span>
          <span className="weather-card__desc">{weatherDescription}</span>
        </div>
        <div className="weather-card__temp-block">
          <span className="weather-card__temp">{temperature.toFixed(1)}°</span>
          <span className="weather-card__feels">Feels like {feelsLike.toFixed(1)}°C</span>
        </div>
      </div>

      <div className="weather-card__grid">
        <div className="weather-card__stat" id="stat-humidity">
          <span className="weather-card__stat-icon">💧</span>
          <span className="weather-card__stat-value">{humidity}%</span>
          <span className="weather-card__stat-label">Humidity</span>
        </div>
        <div className="weather-card__stat" id="stat-wind">
          <span className="weather-card__stat-icon">💨</span>
          <span className="weather-card__stat-value">{windKmh.toFixed(1)}</span>
          <span className="weather-card__stat-label">Wind (km/h) {windDirection}</span>
        </div>
        <div className="weather-card__stat" id="stat-precipitation">
          <span className="weather-card__stat-icon">🌧️</span>
          <span className="weather-card__stat-value">{Math.round(precipProbability * 100)}%</span>
          <span className="weather-card__stat-label">Precip. Prob.</span>
        </div>
        <div className="weather-card__stat" id="stat-pressure">
          <span className="weather-card__stat-icon">🔵</span>
          <span className="weather-card__stat-value">{pressure}</span>
          <span className="weather-card__stat-label">Pressure (hPa)</span>
        </div>
        <div className="weather-card__stat" id="stat-uv">
          <span className="weather-card__stat-icon">☀️</span>
          <span className="weather-card__stat-value">{uvi.toFixed(1)}</span>
          <span className="weather-card__stat-label">UV Index</span>
        </div>
        <div className="weather-card__stat" id="stat-clouds">
          <span className="weather-card__stat-icon">☁️</span>
          <span className="weather-card__stat-value">{clouds}%</span>
          <span className="weather-card__stat-label">Cloud Cover</span>
        </div>
      </div>

      <div className="weather-card__sun-times">
        <span>🌅 Sunrise: {sunrise ? sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
        <span>🌇 Sunset: {sunset ? sunset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</span>
      </div>
    </div>
  );
}

function getWindDirection(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}
