const clamp = (x: number) => Math.min(1, Math.max(0, x));

function spring() {
  const stiffness = 220;
  const damping = 30;
  const delta = Math.sqrt(damping ** 2 - 4 * stiffness);
  const slow = (-damping + delta) / 2;
  const fast = (-damping - delta) / 2;
  let value = 0;
  let velocity = 0;

  return (target: number, seconds: number) => {
    if (seconds > 0) {
      const offset = value - target;
      const a = (velocity - fast * offset) / delta;
      const x = a * Math.exp(slow * seconds);
      const y = (offset - a) * Math.exp(fast * seconds);
      value = target + x + y;
      velocity = slow * x + fast * y;
      if (Math.abs(value - target) > 0.0001 || Math.abs(velocity) > 0.001) return value;
    }
    value = target;
    velocity = 0;
    return value;
  };
}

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
  const pitch = document.querySelector<HTMLElement>('#pitch')!;
  const position = spring();
  const size = spring();
  let lastTime = 0;
  let pinned = !!document.querySelector('#pitch:target, .section:target, #android:target');
  let frame = 0;
  let dock = 0;
  let height = 0;
  let width = 0;
  let slim = 0;

  function paint(time: number) {
    frame = 0;
    const dt = lastTime ? Math.max(0.001, Math.min(0.05, (time - lastTime) / 1000)) : 0;
    const targetCenter = pinned ? 0 : clamp(1 - scrollY / 420);
    const targetSize = pinned ? 1 : clamp((scrollY - 420) / 300);
    const a = position(targetCenter, dt);
    const b = size(targetSize, dt);
    if (a !== targetCenter || b !== targetSize) {
      lastTime = time;
      frame = requestAnimationFrame(paint);
    } else {
      lastTime = 0;
    }
    const center = clamp(a);
    const shrink = clamp(b);
    const w = width * (1 - 0.12 * center);
    const h = Math.min(w * 0.3023, height * 0.4) * (1 - shrink) + slim * shrink;
    const band = h / Math.max(w / 2752, h / 832);
    const ball = clamp(0.85 * band / 470);
    const scale = Math.min(band / 240, 0.78 + 0.22 * ball);
    banner.style.width = `${w}px`;
    banner.style.height = `${h}px`;
    banner.style.top = `${dock}px`;
    banner.style.transform = `translate(-50%, ${center * ((height - h) / 2 - dock - 24)}px)`;
    banner.style.borderRadius = `${center * 30}px`;
    banner.style.boxShadow = `0 ${30 * center + 6 * shrink}px ${90 * center + 18 * shrink}px rgba(8,6,24,${0.55 * center + 0.35 * shrink})`;
    planet.setAttribute('transform', `translate(640 416) scale(${ball}) translate(-640 -416)`);
    title.setAttribute('transform', `translate(1905 ${400 + 16 * (1 - band / 832)}) scale(${scale}) translate(-1905 -400)`);
    subtitle.setAttribute('opacity', String(clamp((band - 500) / 150)));
    shade.style.opacity = String(center * 0.6);
    stars.style.zIndex = center > 0.04 ? '21' : '-1';
    cue.hidden = center === 0;
    cue.style.pointerEvents = center > 0.15 ? 'auto' : 'none';
    cue.style.opacity = String(center);
  }

  function animate() {
    if (frame || reduced.matches) return;
    lastTime = performance.now() - 1000 / 60;
    frame = requestAnimationFrame(paint);
  }

  function layout() {
    intro.classList.toggle('active', !reduced.matches);
    if (reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      root.style.removeProperty('--bar');
      banner.removeAttribute('style');
      stars.style.removeProperty('z-index');
      planet.removeAttribute('transform');
      title.removeAttribute('transform');
      subtitle.removeAttribute('opacity');
      return;
    }
    dock = header.offsetHeight - 1;
    width = innerWidth;
    height = innerHeight;
    slim = Math.min(100, Math.round(width * 0.16));
    root.style.setProperty('--bar', `${slim}px`);
    if (scrollY >= 720) pinned = true;
    if (!frame) paint(performance.now());
  }

  function skipIntro(behavior: ScrollBehavior) {
    pinned = true;
    animate();
    window.scrollTo({ top: pitch.getBoundingClientRect().top + scrollY - dock - slim - 16, behavior });
  }

  layout();
  reduced.addEventListener('change', layout);
  window.addEventListener('resize', layout);
  cue.addEventListener('click', event => {
    event.preventDefault();
    skipIntro('smooth');
    pitch.focus({ preventScroll: true });
  });
  let previousY = scrollY;
  window.addEventListener('scroll', () => {
    if (scrollY >= 720) pinned = true;
    else if (scrollY <= 16 && scrollY < previousY) pinned = false;
    previousY = scrollY;
    animate();
  });
  document.addEventListener('focusin', ({ target }) => {
    if (reduced.matches || pinned || !(target instanceof Element) || !target.matches(':focus-visible')) return;
    if (pitch.contains(target)) skipIntro('instant');
  });
}
