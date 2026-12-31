// Runs before the page paints, so there is no light flash in dark mode.
(function () {
  var theme;
  try { theme = localStorage.getItem('polo-theme'); } catch (e) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
