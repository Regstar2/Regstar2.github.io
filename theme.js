try {
  if (localStorage.getItem('regstar-theme') === 'light') {
    document.documentElement.dataset.rsTheme = 'light';
    document.querySelector('meta[name="theme-color"]').content = '#F5F7F7';
  }
} catch { /* Storage is optional. */ }
