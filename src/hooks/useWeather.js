import { useState, useCallback } from 'react';
import { fetchWeatherByCoords, fetchWeatherByCity } from '../api/weatherApi';

export const useWeather = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchByCoords = useCallback(async (lat, lon, cityName = null, countryCode = '') => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherByCoords(lat, lon, cityName, countryCode);
      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByCity = useCallback(async (cityName, country) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherByCity(cityName, country);
      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by your browser');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => fetchByCoords(coords.latitude, coords.longitude),
      () => {
        setLoading(false);
        setError('Location access denied — search for a city manually');
      }
    );
  }, [fetchByCoords]);

  return { weather, loading, error, fetchByCoords, fetchByCity, fetchByLocation };
};
