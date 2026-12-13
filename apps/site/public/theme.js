const root = document.documentElement;
const system = window.matchMedia('(prefers-color-scheme: dark)');
let preference = 'system';
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || saved === 'light') preference = saved;
} catch {}

function applyTheme() {
  const dark = preference === 'system' ? system.matches : preference === 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  const button = document.querySelector('#theme');
  if (button) {
    button.hidden = false;
    button.title = dark ? button.dataset.light : button.dataset.dark;
    button.setAttribute('aria-label', button.title);
    button.querySelector('i').className = dark ? 'pi pi-sun' : 'pi pi-moon';
  }
  document.querySelectorAll('source[data-dark]').forEach((source) => {
    source.media = dark ? 'all' : 'not all';
  });
}

applyTheme();
system.addEventListener('change', applyTheme);
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  document.querySelector('#theme').addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    preference = dark === system.matches ? 'system' : dark ? 'dark' : 'light';
    applyTheme();
    try {
      if (preference === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', preference);
    } catch {}
  });

  const languages = document.querySelector('.languages');
  if (!languages) return;
  document.addEventListener('click', event => {
    if (!languages.contains(event.target)) languages.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && languages.open) {
      languages.open = false;
      languages.querySelector('summary').focus();
    }
  });
});
