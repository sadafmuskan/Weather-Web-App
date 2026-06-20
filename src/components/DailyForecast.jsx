import { getWeatherIcon, getDayName, groupForecastByDay } from '../utils/weatherUtils';

const DailyForecast = ({ forecastList, timezone }) => {
  const days = groupForecastByDay(forecastList, timezone);
  const allMaxes = days.map(d => d.maxTemp);
  const allMins = days.map(d => d.minTemp);
  const globalMax = Math.max(...allMaxes);
  const globalMin = Math.min(...allMins);
  const range = globalMax - globalMin || 1;

  return (
    <div className="card">
      <h3 className="card-title">📅 7-Day Forecast</h3>
      <div className="daily-list">
        {days.map((day, i) => {
          const barLeft = ((day.minTemp - globalMin) / range) * 100;
          const barWidth = ((day.maxTemp - day.minTemp) / range) * 100;
          return (
            <div key={day.dt} className="daily-item">
              <span className="d-day">{i === 0 ? 'Today' : getDayName(day.dt, timezone, true)}</span>
              <span className="d-icon">{getWeatherIcon(day.weather.id)}</span>
              <span className="d-desc">{day.weather.description}</span>
              {day.pop > 0.05 && <span className="d-pop">💧{Math.round(day.pop * 100)}%</span>}
              <div className="d-temps">
                <span className="d-min">{Math.round(day.minTemp)}°</span>
                <div className="d-bar-track">
                  <div
                    className="d-bar-fill"
                    style={{ left: `${barLeft}%`, width: `${Math.max(barWidth, 10)}%` }}
                  />
                </div>
                <span className="d-max">{Math.round(day.maxTemp)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DailyForecast;
