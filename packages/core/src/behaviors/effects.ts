import { detectSeason } from '../season.js';
import { closest, emit, finePointer, reducedMotion, scope, type Behavior } from './dom.js';

/** Runs fn on every frame until cleaned up. */
function loop(fn: (time: number) => void) {
  let frame = requestAnimationFrame(function tick(time) {
    fn(time);
    frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

/** Calls fn the first time the element is seen. */
function onceVisible(root: HTMLElement, fn: () => void) {
  if (typeof IntersectionObserver !== 'function') return void fn();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry!.isIntersecting) return;
    observer.disconnect();
    fn();
  });
  observer.observe(root);
  return () => observer.disconnect();
}

export const reveal: Behavior = (root) => {
  // With reduced motion it is not hidden: appearing is already the final state.
  if (reducedMotion()) return;
  // Hidden only if there is JavaScript to show it later.
  root.setAttribute('data-hidden', '');
  return onceVisible(root, () => root.removeAttribute('data-hidden'));
};

export const countUp: Behavior = (root) => {
  if (reducedMotion()) return;
  const { to = '0', suffix = '' } = root.dataset;
  let stop = () => {};
  const unwatch = onceVisible(root, () => {
    const start = performance.now();
    stop = loop((time) => {
      const t = Math.min((time - start) / 1200, 1);
      root.textContent = `${Math.round(Number(to) * (1 - (1 - t) ** 3))}${suffix}`;
      if (t === 1) stop();
    });
  });
  return () => {
    unwatch?.();
    stop();
  };
};

export const typewriter: Behavior = (root) => {
  if (reducedMotion()) return;
  const words: string[] = JSON.parse(root.dataset.words ?? '[]');
  if (words.length === 0) return;
  let word = 0;
  let length = words[0]!.length;
  let step = -1;
  let timer: ReturnType<typeof setTimeout>;
  // A finished word rests; typing is slower than erasing.
  const delay = () => {
    if (length === words[word]!.length) return 1600;
    return step > 0 ? 90 : 45;
  };
  const tick = () => {
    length += step;
    if (length === 0) {
      step = 1;
      word = (word + 1) % words.length;
    }
    if (length === words[word]!.length) step = -1;
    root.textContent = words[word]!.slice(0, length) || '\u200b';
    timer = setTimeout(tick, delay());
  };
  timer = setTimeout(tick, 1600);
  return () => clearTimeout(timer);
};

/** Pointer position within the element, from 0 to 1. */
function pointer(root: HTMLElement, move: (x: number, y: number, e: PointerEvent) => void, leave: () => void = () => {}) {
  const s = scope();
  s.on(root, 'pointermove', (e: PointerEvent) => {
    const box = root.getBoundingClientRect();
    move((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height, e);
  });
  s.on(root, 'pointerleave', leave);
  return s.done();
}

export const tilt: Behavior = (root) => {
  if (reducedMotion() || !finePointer()) return;
  return pointer(
    root,
    (x, y) => (root.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`),
    () => (root.style.transform = ''),
  );
};

export const spotlight: Behavior = (root) =>
  pointer(root, (x, y) => {
    root.style.setProperty('--sl-mx', `${x * 100}%`);
    root.style.setProperty('--sl-my', `${y * 100}%`);
  });

export const magnetic: Behavior = (root) => {
  if (reducedMotion() || !finePointer()) return;
  return pointer(
    root,
    (x, y) => (root.style.transform = `translate(${(x - 0.5) * 12}px, ${(y - 0.5) * 12}px)`),
    () => (root.style.transform = ''),
  );
};

/** A spot born where pressed that removes itself. */
function burst(parent: HTMLElement, className: string, style: Record<string, string>) {
  const dot = document.createElement('i');
  dot.className = className;
  for (const [key, value] of Object.entries(style)) dot.style.setProperty(key, value);
  dot.addEventListener('animationend', () => dot.remove());
  parent.append(dot);
}

export const ripple: Behavior = (root) => {
  const s = scope();
  s.on(root, 'pointerdown', (e: PointerEvent) => {
    const box = root.getBoundingClientRect();
    burst(root, 'sl-ripple-dot', { left: `${e.clientX - box.left}px`, top: `${e.clientY - box.top}px` });
  });
  return s.done();
};

export const confetti: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', () => {
    if (reducedMotion()) return;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const far = 50 + (i % 4) * 18;
      burst(root, 'sl-confetti-bit', { '--sl-dx': `${Math.cos(angle) * far}px`, '--sl-dy': `${Math.sin(angle) * far}px`, '--sl-hue': `${(i * 47) % 360}` });
    }
    emit(root, 'sl-celebrate');
  });
  return s.done();
};

export const parallax: Behavior = (root) => {
  if (reducedMotion()) return;
  const speed = Number(root.dataset.speed ?? 0.2);
  const s = scope();
  s.on(window, 'scroll', () => (root.style.translate = `0 ${scrollY * speed}px`), { passive: true });
  return s.done();
};

export const cursor: Behavior = (root) => {
  if (reducedMotion() || !finePointer()) return;
  const [dot, ring] = [root.querySelector('b')!, root.querySelector('i')!];
  const s = scope();
  const at = { x: -100, y: -100 };
  const lag = { x: -100, y: -100 };
  const move = (el: HTMLElement, x: number, y: number) => (el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(var(--sl-cursor-scale, 1))`);
  // Inside a box with "contain" or "transform", fixed is measured from it and gets clipped:
  // so the cursor only rules over that box and outside it the system one remains.
  let host: Element | undefined;
  const leave = () => {
    host?.classList.remove('sl-has-cursor');
    root.removeAttribute('data-visible');
  };
  s.on(window, 'pointermove', (e: PointerEvent) => {
    const origin = root.getBoundingClientRect();
    const boxed = origin.left !== 0 || origin.top !== 0 || origin.width < document.documentElement.clientWidth;
    host = boxed ? (root.parentElement ?? root) : document.documentElement;
    if (boxed && !host.contains(e.target as Node)) return leave();
    Object.assign(at, { x: e.clientX - origin.left, y: e.clientY - origin.top });
    move(dot, at.x, at.y);
    host.classList.add('sl-has-cursor');
    root.setAttribute('data-visible', '');
    root.toggleAttribute('data-active', Boolean(closest(e, 'a, button, label, summary, [role=button]')));
  });
  s.on(document.documentElement, 'pointerleave', leave);
  // The style decides the scale; it goes inside the transform so the point does not shift.
  const press = (on: boolean) => root.toggleAttribute('data-pressed', on);
  s.on(window, 'pointerdown', () => press(true));
  s.on(window, 'pointerup', () => press(false));
  s.on(window, 'pointercancel', () => press(false));
  s.add(
    loop(() => {
      lag.x += (at.x - lag.x) * 0.22;
      lag.y += (at.y - lag.y) * 0.22;
      move(ring, lag.x, lag.y);
    }),
  );
  s.add(leave);
  return s.done();
};

export const season: Behavior = (root) => {
  const current = detectSeason();
  if (current) root.dataset.season = current;
};

function every(ms: number, fn: () => void) {
  fn();
  const timer = setInterval(fn, ms);
  return () => clearInterval(timer);
}

export const countdown: Behavior = (root) =>
  every(1000, () => {
    const left = Math.max(new Date((root as HTMLTimeElement).dateTime).getTime() - Date.now(), 0) / 1000;
    const two = (n: number) => String(Math.floor(n)).padStart(2, '0');
    root.textContent = `${Math.floor(left / 86400)}d ${two((left / 3600) % 24)}:${two((left / 60) % 60)}:${two(left % 60)}`;
  });

export const clock: Behavior = (root) =>
  every(1000, () => (root.textContent = new Intl.DateTimeFormat(undefined, { timeStyle: 'short', timeZone: root.dataset.zone }).format()));
