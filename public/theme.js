// Runs before the page paints, so saved colours never flash in late.
(function () {
  var root = document.documentElement;
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  var mode = read('polo-theme');
  if (mode !== 'light' && mode !== 'dark') {
    mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.dataset.theme = mode;
  root.dataset.accent = read('polo-accent') || 'orange';
  root.dataset.oled = read('polo-oled') || 'off';
})();
