import { getWeatherIcon, getWindDirection, formatTime } from '../utils/weatherUtils';
import { useFavorites } from '../context/FavoritesContext';

const CurrentWeather = ({ current, timezone }) => {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const isDay = current.dt > current.sys.sunrise && current.dt < current.sys.sunset;
  const icon = getWeatherIcon(current.weather[0].id, isDay);
  const favorited = isFavorite(current.id);

  const toggleFav = () => {
    if (favorited) {
      removeFavorite(current.id);
    } else {
      addFavorite({
        id: current.id,
        name: current.name,
        country: current.sys.country,
        lat: current.coord.lat,
        lon: current.coord.lon,
      });
    }
  };

  const temp = Math.round(current.main.temp);
  const feelsLike = Math.round(current.main.feels_like);
  const windKmh = (current.wind.speed * 3.6).toFixed(1);
  const windDir = getWindDirection(current.wind.deg || 0);
  const visibilityKm = (current.visibility / 1000).toFixed(1);
  const sunrise = formatTime(current.sys.sunrise, timezone);
  const sunset = formatTime(current.sys.sunset, timezone);

  return (
    <div className={`current-weather card ${isDay ? 'card-day' : 'card-night'}`}>
      <div className="cw-header">
        <div>
          <h2 className="cw-city">{current.name}</h2>
          <span className="cw-country">{current.sys.country}</span>
        </div>
        <button
          className={`fav-toggle ${favorited ? 'active' : ''}`}
          onClick={toggleFav}
          title={favorited ? 'Remove from favorites' : 'Save to favorites'}
        >
          {favorited ? '★' : '☆'}
        </button>
      </div>

      <div className="cw-main">
        <div className="cw-icon">{icon}</div>
        <div className="cw-temps">
          <div className="cw-temp">{temp}°C</div>
          <div className="cw-feels">Feels like {feelsLike}°C</div>
          <div className="cw-desc">{current.weather[0].description}</div>
        </div>
      </div>

      <div className="cw-details">
        <div className="cw-detail">
          <span className="cwd-icon">💧</span>
          <span className="cwd-label">Humidity</span>
          <span className="cwd-val">{current.main.humidity}%</span>
        </div>
        <div className="cw-detail">
          <span className="cwd-icon">💨</span>
          <span className="cwd-label">Wind</span>
          <span className="cwd-val">{windKmh} km/h {windDir}</span>
        </div>
        <div className="cw-detail">
          <span className="cwd-icon">👁️</span>
          <span className="cwd-label">Visibility</span>
          <span className="cwd-val">{visibilityKm} km</span>
        </div>
        <div className="cw-detail">
          <span className="cwd-icon">🌡️</span>
          <span className="cwd-label">Pressure</span>
          <span className="cwd-val">{current.main.pressure} hPa</span>
        </div>
        <div className="cw-detail">
          <span className="cwd-icon">🌅</span>
          <span className="cwd-label">Sunrise</span>
          <span className="cwd-val">{sunrise}</span>
        </div>
        <div className="cw-detail">
          <span className="cwd-icon">🌇</span>
          <span className="cwd-label">Sunset</span>
          <span className="cwd-val">{sunset}</span>
        </div>
      </div>
    </div>
  );
};

export default CurrentWeather;
