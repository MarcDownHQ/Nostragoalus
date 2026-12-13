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
  document.querySelectorAll('source[data-dark]').forEach((source) => {
    source.media = dark ? 'all' : 'not all';
  });
}

applyTheme();
system.addEventListener('change', applyTheme);
document.addEventListener('DOMContentLoaded', () => {
  const picker = document.querySelector('#theme');
  picker.value = preference;
  picker.hidden = false;
  applyTheme();
  picker.addEventListener('change', () => {
    preference = picker.value;
    applyTheme();
    try {
      if (preference === 'system') localStorage.removeItem('theme');
      else localStorage.setItem('theme', preference);
    } catch {}
  });
});
