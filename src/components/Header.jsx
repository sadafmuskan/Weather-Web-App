import SearchBar from './SearchBar';
import { useTheme } from '../context/ThemeContext';

const Header = ({ onSearch, onLocationRequest }) => {
  const { isDark, toggle } = useTheme();

  return (
    <header className="header">
      <div className="header-inner">
        <div className="logo">
          <span className="logo-icon">🌤️</span>
          <span className="logo-text">WeatherNow</span>
        </div>
        <SearchBar onSearch={onSearch} onLocationRequest={onLocationRequest} />
        <button className="icon-btn theme-toggle" onClick={toggle} aria-label="Toggle theme" title={isDark ? 'Light mode' : 'Dark mode'}>
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
};

export default Header;
