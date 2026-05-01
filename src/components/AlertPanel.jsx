import './AlertPanel.css';

/**
 * Alert Panel — displays all active alerts with actionable steps.
 */
export default function AlertPanel({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="alert-panel alert-panel--empty" id="alert-panel">
        <div className="alert-panel__empty-icon">🌾</div>
        <h3>No Active Alerts</h3>
        <p>Weather conditions are favorable for farming operations. Stay vigilant!</p>
      </div>
    );
  }

  return (
    <div className="alert-panel" id="alert-panel">
      <h2 className="alert-panel__title">⚡ Action Alerts</h2>
      <div className="alert-panel__list">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`alert-card alert-card--${alert.severity}`}
            id={`alert-${alert.id}`}
          >
            <div className="alert-card__header">
              <span className="alert-card__icon">{alert.icon}</span>
              <div className="alert-card__title-block">
                <h3 className="alert-card__title">{alert.title}</h3>
                <span className={`alert-card__severity alert-card__severity--${alert.severity}`}>
                  {alert.severity.toUpperCase()}
                </span>
              </div>
            </div>
            <p className="alert-card__message">{alert.message}</p>
            <div className="alert-card__actions">
              <h4>Recommended Actions:</h4>
              <ul>
                {alert.actions.map((action, i) => (
                  <li key={i}>{action}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
