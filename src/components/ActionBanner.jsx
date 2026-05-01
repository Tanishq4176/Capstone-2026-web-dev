import './ActionBanner.css';

/**
 * Prominent Action Banner — changes color based on alert severity.
 * Designed for high visibility in outdoor/field conditions.
 */
export default function ActionBanner({ severity, message, alertCount }) {
  return (
    <div
      className={`action-banner action-banner--${severity}`}
      role="alert"
      aria-live="assertive"
      id="action-banner"
    >
      <div className="action-banner__pulse" />
      <div className="action-banner__content">
        <span className="action-banner__message">{message}</span>
        {alertCount > 0 && (
          <span className="action-banner__badge">{alertCount} Active Alert{alertCount > 1 ? 's' : ''}</span>
        )}
      </div>
    </div>
  );
}
