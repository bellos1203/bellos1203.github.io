(() => {
  const key = 'jaeyoo-profile-appearance';
  const system = matchMedia('(prefers-color-scheme: dark)');
  function apply(value) {
    const theme = ['light', 'dark'].includes(value) ? value : (system.matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('.theme').forEach(button => {
      button.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      button.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    });
  }
  function read() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  apply(read());
  document.addEventListener('DOMContentLoaded', () => {
    apply(read());
    document.querySelectorAll('.theme').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(key, next); } catch {}
        apply(next);
      });
    });
  });
  system.addEventListener('change', () => apply(read()));
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) apply(read()); });
})();
