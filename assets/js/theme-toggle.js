/* Day/night theme toggle.
   The initial theme is applied by the inline script in _includes/head.html
   (before CSS loads, so there is no flash); this file wires up the button,
   persists the choice, and keeps open tabs in sync. Light is the default. */
(function () {
  'use strict';

  var STORAGE_KEY = 'jachin-theme';
  var THEME_COLORS = { dark: '#05070d', light: '#f4f7fb' };

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark';
  }

  function applyTheme(theme, save) {
    document.documentElement.setAttribute('data-theme', theme);

    var meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', THEME_COLORS[theme]);

    var button = document.getElementById('theme-toggle');
    if (button) {
      var label = theme === 'light'
        ? button.getAttribute('data-label-dark')
        : button.getAttribute('data-label-light');
      if (label) {
        button.setAttribute('aria-label', label);
        button.setAttribute('title', label);
      }
      button.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    }

    if (save) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) { /* storage unavailable: theme still applies to this page */ }
    }
  }

  function init() {
    var button = document.getElementById('theme-toggle');
    if (!button) return;

    applyTheme(currentTheme(), false);

    button.addEventListener('click', function () {
      applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true);
    });

    /* Follow theme changes made in another tab. */
    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY &&
          (event.newValue === 'light' || event.newValue === 'dark')) {
        applyTheme(event.newValue, false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
