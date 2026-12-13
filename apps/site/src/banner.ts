export function animateBanner() {
  const root = document.documentElement;
  const intro = document.querySelector<HTMLElement>('#intro')!;
  const banner = document.querySelector<HTMLElement>('#banner')!;
  const shade = document.querySelector<HTMLElement>('#shade')!;
  const cue = document.querySelector<HTMLAnchorElement>('#cue')!;
  const stars = document.querySelector<HTMLCanvasElement>('#stars')!;
  const planet = banner.querySelector('#planet')!;
  const title = banner.querySelector('#wordmark')!;
  const subtitle = banner.querySelector('#subtitle')!;
  const header = document.querySelector('header')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  let pinned = !!location.hash && location.hash !== '#main';
  let frame = 0;
  let dock = 0;
  let height = 0;
  let width = 0;
  let slim = 0;

  function paint() {
    frame = 0;
    if (reduced.matches) return;
    if (scrollY >= 720) pinned = true;
    if (scrollY <= 1) pinned = false;
    const center = pinned ? 0 : clamp(1 - scrollY / 420);
    const shrink = pinned ? 1 : clamp((scrollY - 420) / 300);
    const w = width * (1 - 0.12 * center);
    const h = Math.min(w * 832 / 2752, height * 0.4) * (1 - shrink) + slim * shrink;
    const band = h / Math.max(w / 2752, h / 832);
    const scale = Math.min(band / 240, 0.78 + 0.22 * clamp(band / 832));
    banner.style.width = `${w}px`;
    banner.style.height = `${h}px`;
    banner.style.top = `${dock + center * ((height - h) / 2 - dock)}px`;
    banner.style.borderRadius = `${center * 30}px`;
    banner.style.boxShadow = `0 6px ${24 + center * 30}px #08061866`;
    planet.setAttribute('transform', `translate(640 416) scale(${clamp(0.85 * band / 470)}) translate(-640 -416)`);
    title.setAttribute('transform', `translate(1905 ${400 + 16 * (1 - band / 832)}) scale(${scale}) translate(-1905 -400)`);
    subtitle.setAttribute('opacity', String(clamp((band - 500) / 150)));
    shade.style.opacity = String(center * 0.6);
    stars.style.zIndex = center > 0.04 ? '21' : '-1';
    cue.hidden = center < 0.15;
    cue.style.opacity = String(center);
  }

  function layout() {
    cancelAnimationFrame(frame);
    frame = 0;
    intro.classList.toggle('active', !reduced.matches);
    if (reduced.matches) {
      root.style.removeProperty('--bar');
      banner.removeAttribute('style');
      stars.style.removeProperty('z-index');
      planet.removeAttribute('transform');
      title.removeAttribute('transform');
      subtitle.removeAttribute('opacity');
      return;
    }
    dock = header.offsetHeight;
    width = root.clientWidth;
    height = innerHeight;
    slim = Math.min(100, width * 0.16);
    root.style.setProperty('--bar', `${slim}px`);
    paint();
  }

  layout();
  reduced.addEventListener('change', layout);
  window.addEventListener('resize', layout);
  window.addEventListener('scroll', () => {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(paint);
  });
  document.addEventListener('focusin', (event) => {
    if (event.target instanceof Element && event.target.matches(':focus-visible') && event.target.closest('main') && event.target.id !== 'pitch' && !intro.contains(event.target) && !reduced.matches && scrollY < 720) {
      window.scrollTo({ top: 720, behavior: 'instant' });
    }
  });
}
