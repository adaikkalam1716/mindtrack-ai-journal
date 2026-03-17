const THEME_KEY = 'theme';

export const getTheme = () => localStorage.getItem(THEME_KEY) || 'light';

export const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');
  localStorage.setItem(THEME_KEY, theme);
};
