import './Header.css';

/**
 * Dashboard header with location, last-updated time, refresh buttons,
 * and "Locating..." state indicator.
 */
export default function Header({ location, lastUpdated, onRefresh, onRefreshLocation, loading, locating, locationError }) {
  return (
    <header className="header" id="header">
      <div className="header__brand">
        <span className="header__logo">🛡️</span>
        <div>
          <h1 className="header__title">KisanShield</h1>
          <p className="header__subtitle">Weather Protection Dashboard</p>
        </div>
      </div>
      <div className="header__info">
        <div className="header__location-block">
          <div className="header__location">
            <span className="header__location-pin">📍</span>
            {locating ? (
              <span className="header__locating">
                <span className="header__locating-dot" />
                Locating…
              </span>
            ) : (
              <span>{location?.name || 'Gurgaon (Default)'}</span>
            )}
          </div>
          {locationError && (
            <span className="header__location-error">⚠️ {locationError}</span>
          )}
        </div>
        <div className="header__meta">
          {lastUpdated && (
            <span className="header__updated">
              Updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            className={`header__refresh-location ${locating ? 'header__refresh--spinning' : ''}`}
            onClick={onRefreshLocation}
            disabled={locating || loading}
            aria-label="Refresh location and weather"
            id="refresh-location-btn"
            title="Refresh Location & Weather"
          >
            📡
          </button>
          <button
            className={`header__refresh ${loading ? 'header__refresh--spinning' : ''}`}
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh weather data"
            id="refresh-btn"
            title="Refresh Weather"
          >
            🔄
          </button>
        </div>
      </div>
    </header>
  );
}
