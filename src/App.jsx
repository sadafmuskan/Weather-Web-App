import { useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { useWeather } from './hooks/useWeather';
import { generateAlerts } from './utils/weatherUtils';
import Header from './components/Header';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import AQICard from './components/AQICard';
import WeatherCharts from './components/WeatherCharts';
import WeatherAlerts from './components/WeatherAlerts';
import FavoriteCities from './components/FavoriteCities';
import './App.css';

const AppContent = () => {
  const { weather, loading, error, fetchByCoords, fetchByCity, fetchByLocation } = useWeather();

  useEffect(() => {
    fetchByLocation();
  }, []);

  const handleSearch = (city) => {
    if (city.lat !== undefined && city.lon !== undefined) {
      fetchByCoords(city.lat, city.lon, city.name, city.country);
    } else {
      fetchByCity(city.name, city.country);
    }
  };

  const timezone = weather?.current?.timezone ?? 0;
  const alerts = weather ? generateAlerts(weather.current) : [];

  return (
    <div className="app">
      <Header onSearch={handleSearch} onLocationRequest={fetchByLocation} />
      <main className="main-content">
        {loading && (
          <div className="loading-state">
            <div className="spinner" />
            <p>Fetching weather data…</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-banner">
            <span>⚠️ </span>
            {error}
          </div>
        )}

        {weather && !loading && (
          <>
            <WeatherAlerts alerts={alerts} />
            <div className="content-grid">
              <div className="col-main">
                <CurrentWeather current={weather.current} timezone={timezone} />
                <HourlyForecast forecastList={weather.forecast.list} timezone={timezone} />
                <DailyForecast forecastList={weather.forecast.list} timezone={timezone} />
                <WeatherCharts forecastList={weather.forecast.list} timezone={timezone} />
              </div>
              <div className="col-side">
                <FavoriteCities onSelect={handleSearch} />
                <AQICard aqiData={weather.aqi} />
              </div>
            </div>
          </>
        )}

        {!weather && !loading && !error && (
          <div className="welcome">
            <div className="welcome-inner">
              <div className="welcome-emoji">🌤️</div>
              <h1>Welcome to WeatherNow</h1>
              <p>Search for a city or share your location to see real-time weather.</p>
              <button className="btn-primary" onClick={fetchByLocation}>
                📍 Use My Location
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const App = () => (
  <ThemeProvider>
    <FavoritesProvider>
      <AppContent />
    </FavoritesProvider>
  </ThemeProvider>
);

export default App;
