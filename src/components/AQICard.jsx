import { getAQILabel, getAQIColor } from '../utils/weatherUtils';

const AQI_TIPS = {
  1: 'Air quality is excellent. Perfect for outdoor activities.',
  2: 'Air quality is acceptable. Sensitive individuals should moderate activity.',
  3: 'Moderate — some pollutants may be a concern for sensitive groups.',
  4: 'Unhealthy — limit prolonged outdoor exertion.',
  5: 'Very Poor — avoid outdoor activities.',
};

const AQICard = ({ aqiData }) => {
  const item = aqiData.list[0];
  const level = item.main.aqi;
  const label = getAQILabel(level);
  const color = getAQIColor(level);
  const c = item.components;

  const pollutants = [
    { name: 'PM2.5', value: c.pm2_5?.toFixed(1), unit: 'μg/m³' },
    { name: 'PM10', value: c.pm10?.toFixed(1), unit: 'μg/m³' },
    { name: 'O₃', value: c.o3?.toFixed(1), unit: 'μg/m³' },
    { name: 'NO₂', value: c.no2?.toFixed(1), unit: 'μg/m³' },
    { name: 'SO₂', value: c.so2?.toFixed(1), unit: 'μg/m³' },
    { name: 'CO', value: (c.co / 1000)?.toFixed(2), unit: 'mg/m³' },
  ];

  return (
    <div className="card aqi-card">
      <h3 className="card-title">🍃 Air Quality</h3>

      <div className="aqi-top">
        <div className="aqi-circle" style={{ borderColor: color, color }}>
          <div className="aqi-num">{level}</div>
          <div className="aqi-lbl">{label}</div>
        </div>
        <div className="aqi-scale">
          <div className="aqi-bars">
            {[1, 2, 3, 4, 5].map(i => (
              <div
                key={i}
                className="aqi-seg"
                style={{ background: i <= level ? getAQIColor(i) : 'var(--color-border)' }}
              />
            ))}
          </div>
          <div className="aqi-scale-ends">
            <span>Good</span>
            <span>Very Poor</span>
          </div>
          <p className="aqi-tip">{AQI_TIPS[level]}</p>
        </div>
      </div>

      <div className="pollutants">
        {pollutants.map(p => (
          <div key={p.name} className="pollutant">
            <span className="poll-name">{p.name}</span>
            <span className="poll-val">{p.value}</span>
            <span className="poll-unit">{p.unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AQICard;
