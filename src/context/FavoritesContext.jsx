import { createContext, useContext, useState, useEffect } from 'react';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('weatherFavorites')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('weatherFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const addFavorite = (city) => {
    setFavorites(prev => {
      if (prev.some(f => f.id === city.id)) return prev;
      return [...prev, city];
    });
  };

  const removeFavorite = (cityId) => {
    setFavorites(prev => prev.filter(f => f.id !== cityId));
  };

  const isFavorite = (cityId) => favorites.some(f => f.id === cityId);

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
