import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';

const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = 'tracker_is_dark_mode';

function getInitialDarkMode() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
  } catch {
    // Ignore storage read errors
  }
  return true;
}

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkModeState] = useState(getInitialDarkMode);

  const setDarkMode = useCallback((value) => {
    setIsDarkModeState((prev) =>
      typeof value === 'function' ? Boolean(value(prev)) : Boolean(value)
    );
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkModeState((prev) => !prev);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, String(isDarkMode));
    } catch {
      // Ignore storage write errors
    }

    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light';
      document.body.style.backgroundColor = isDarkMode ? '#0f172a' : '#f8fafc';
    }
  }, [isDarkMode]);

  const value = useMemo(
    () => ({ isDarkMode, setDarkMode, toggleTheme }),
    [isDarkMode, setDarkMode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};