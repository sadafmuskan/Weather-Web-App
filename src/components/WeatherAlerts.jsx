const ALERT_STYLE = {
  error: { border: 'var(--color-error)', bg: 'rgba(239,68,68,0.08)', icon: '🚨' },
  warning: { border: 'var(--color-warning)', bg: 'rgba(245,158,11,0.08)', icon: '⚠️' },
  info: { border: 'var(--color-secondary)', bg: 'rgba(96,165,250,0.08)', icon: 'ℹ️' },
};

const WeatherAlerts = ({ alerts }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="alerts-container">
      {alerts.map((alert, i) => {
        const s = ALERT_STYLE[alert.type] || ALERT_STYLE.info;
        return (
          <div
            key={i}
            className="alert-item"
            style={{ borderLeftColor: `var(--color-${alert.type === 'info' ? 'secondary' : alert.type})`, background: s.bg }}
          >
            <span className="alert-icon">{s.icon}</span>
            <div>
              <strong className="alert-title">{alert.title}</strong>
              <p className="alert-msg">{alert.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default WeatherAlerts;
