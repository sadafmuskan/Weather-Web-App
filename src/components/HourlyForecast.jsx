import { getWeatherIcon, formatHour } from '../utils/weatherUtils';

const HourlyForecast = ({ forecastList, timezone }) => {
  const hourly = forecastList.slice(0, 8);

  return (
    <div className="card">
      <h3 className="card-title">⏱️ Hourly Forecast</h3>
      <div className="hourly-scroll">
        {hourly.map((item, i) => (
          <div key={item.dt} className="hourly-item">
            <div className="h-time">{i === 0 ? 'Now' : formatHour(item.dt, timezone)}</div>
            <div className="h-icon">{getWeatherIcon(item.weather[0].id)}</div>
            <div className="h-temp">{Math.round(item.main.temp)}°</div>
            <div className="h-humid">💧{item.main.humidity}%</div>
            {item.pop > 0.05 && (
              <div className="h-rain">🌧️{Math.round(item.pop * 100)}%</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HourlyForecast;
