(function () {
  function syncTheme() {
    try {
      var isLight = localStorage.getItem('ai-atlas-theme') === 'light';
      document.documentElement.classList.toggle('light', isLight);
    } catch (_) {
      // Ignore storage access restrictions
    }
  }

  syncTheme();
  window.addEventListener('pageshow', syncTheme);
})();
