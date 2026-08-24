(() => {
  const preference = localStorage.getItem('freebuff.theme.preference') || 'system';
  const dark = preference === 'dark' || (preference === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.themePref = preference;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
