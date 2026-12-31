(() => {
  const theme = document.querySelector('.theme-switch');
  const menu = document.querySelector('.menu-switch');
  const nav = document.getElementById('navigation');
  const html = document.documentElement;

  function updateThemeLabel() {
    const next = html.dataset.dark === 'true' ? 'light' : 'dark';
    theme.title = 'Switch to ' + next + ' mode';
    theme.setAttribute('aria-label', theme.title);
  }

  theme.hidden = menu.hidden = false;
  updateThemeLabel();
  theme.addEventListener('click', () => {
    html.dataset.dark = String(html.dataset.dark !== 'true');
    updateThemeLabel();
    try {
      localStorage.setItem('dark-mode', html.dataset.dark);
    } catch {}
  });

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open) nav.querySelector('a').focus();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.site-header')) setMenu(false);
  });
  matchMedia('(max-width: 820px)').addEventListener('change', () => setMenu(false));
})();
