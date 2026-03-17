import { useEffect, useState } from 'react';
import { applyTheme, getTheme } from '../utils/theme';

const ThemeToggle = () => {
  const [theme, setTheme] = useState(getTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <button
      type="button"
      className="btn-secondary"
      onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
    >
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  );
};

export default ThemeToggle;
