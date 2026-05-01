import './ForecastStrip.css';

/**
 * Horizontal scrolling hourly forecast strip for quick at-a-glance view.
 */
export default function ForecastStrip({ hourlyForecast }) {
  if (!hourlyForecast || hourlyForecast.length === 0) return null;

  return (
    <div className="forecast-strip" id="forecast-strip">
      <h2 className="forecast-strip__title">📊 12-Hour Forecast</h2>
      <div className="forecast-strip__scroll">
        {hourlyForecast.map((hour, i) => {
          const iconUrl = `https://openweathermap.org/img/wn/${hour.icon}@2x.png`;
          return (
            <div key={i} className="forecast-strip__item">
              <span className="forecast-strip__time">
                {hour.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <img src={iconUrl} alt={hour.description} className="forecast-strip__icon" />
              <span className="forecast-strip__temp">{hour.temp.toFixed(0)}°</span>
              <span className="forecast-strip__detail">💧 {Math.round(hour.pop * 100)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
