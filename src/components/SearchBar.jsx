import { useState, useRef, useEffect } from 'react';
import { searchCities } from '../api/weatherApi';

const SearchBar = ({ onSearch, onLocationRequest }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const timerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timerRef.current);
    if (val.length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    timerRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchCities(val);
        setSuggestions(results);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 350);
  };

  const handleSelect = (city) => {
    setQuery(`${city.name}${city.state ? `, ${city.state}` : ''}, ${city.country}`);
    setShowSuggestions(false);
    onSearch(city);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setShowSuggestions(false);
      onSearch({ name: query.trim() });
    }
  };

  return (
    <div className="search-container" ref={containerRef}>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-input-wrap">
          <span className="search-icon-left">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search city..."
            value={query}
            onChange={handleChange}
            autoComplete="off"
          />
          {searching && <span className="search-spinner"></span>}
        </div>
        <button
          type="button"
          className="icon-btn location-btn"
          onClick={onLocationRequest}
          title="Use my location"
        >
          📍
        </button>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((city, i) => (
            <li key={i} className="suggestion-item" onMouseDown={() => handleSelect(city)}>
              <span className="suggestion-flag">📍</span>
              <span className="suggestion-name">{city.name}</span>
              <span className="suggestion-region">
                {city.state ? `${city.state}, ` : ''}{city.country}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;
