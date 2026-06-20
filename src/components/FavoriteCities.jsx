import { useFavorites } from '../context/FavoritesContext';

const FavoriteCities = ({ onSelect }) => {
  const { favorites, removeFavorite } = useFavorites();

  return (
    <div className="card favorites-card">
      <h3 className="card-title">⭐ Favorites</h3>
      {favorites.length === 0 ? (
        <p className="empty-hint">Search for a city, then tap ☆ to save it here.</p>
      ) : (
        <ul className="fav-list">
          {favorites.map(city => (
            <li key={city.id} className="fav-item">
              <button
                className="fav-city-btn"
                onClick={() => onSelect({ lat: city.lat, lon: city.lon })}
              >
                <span className="fav-name">{city.name}</span>
                <span className="fav-country">{city.country}</span>
              </button>
              <button
                className="fav-remove"
                onClick={() => removeFavorite(city.id)}
                title="Remove"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FavoriteCities;
