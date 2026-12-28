import { $, closest, emit, scope, type Behavior } from './dom.js';

/*
 * Mover, redimensionar y maximizar un diálogo, con puntero o teclado. Se mueve
 * con "translate" y se pinta una vez por fotograma: arrastrar no recalcula la
 * página.
 */
interface Box {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

const MIN_WIDTH = 240;
const MIN_HEIGHT = 160;
const STEPS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const between = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
/** En pantallas estrechas el diálogo ya ocupa todo: no hay a dónde moverlo. */
const roomy = () => typeof matchMedia !== 'function' || !matchMedia('(max-width: 640px)').matches;

export const movable: Behavior = (root) => {
  const s = scope();
  const el = root as HTMLDialogElement;
  const side = el.dataset.side;
  const key = el.dataset.remember ? `sl-window:${el.dataset.remember}` : '';
  let box: Box = { x: 0, y: 0 };
  let frame = 0;

  const paint = () => {
    frame = 0;
    el.style.translate = box.x || box.y ? `${box.x}px ${box.y}px` : '';
    el.style.width = box.width ? `${box.width}px` : '';
    el.style.maxWidth = box.width ? 'none' : '';
    el.style.height = box.height ? `${box.height}px` : '';
    el.style.maxHeight = box.height ? 'none' : '';
  };
  const set = (change: Partial<Box>) => {
    box = { ...box, ...change };
    frame ||= requestAnimationFrame(paint);
  };
  const store = () => {
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(box));
    } catch {
      // Almacenamiento lleno o bloqueado: solo no se recuerda.
    }
  };

  /** Desplaza sin que el diálogo salga de la pantalla: sus botones siempre a mano. */
  const moveTo = (x: number, y: number) => {
    const rect = el.getBoundingClientRect();
    const left = rect.left - box.x;
    const top = rect.top - box.y;
    set({ x: between(x, -left, innerWidth - rect.width - left), y: between(y, -top, innerHeight - rect.height - top) });
  };

  const resize = (from: Box & { width: number; height: number }, dx: number, dy: number) => {
    // Anclado a un borde solo crece hacia el otro lado.
    const aside = side === 'left' || side === 'right';
    const stacked = side === 'top' || side === 'bottom';
    const width = stacked ? from.width : between(from.width + (side === 'right' ? -dx : dx), MIN_WIDTH, innerWidth);
    const height = aside ? from.height : between(from.height + (side === 'bottom' ? -dy : dy), MIN_HEIGHT, innerHeight);
    if (side) return set(aside ? { width } : { height });
    // Centrado, crece hacia los dos lados: se compensa para que la esquina siga al puntero.
    set({ width, height, x: from.x + (width - from.width) / 2, y: from.y + (height - from.height) / 2 });
  };

  const size = () => {
    const rect = el.getBoundingClientRect();
    return { x: box.x, y: box.y, width: rect.width, height: rect.height };
  };

  const drag = (start: PointerEvent, handle: HTMLElement, move: (dx: number, dy: number) => void) => {
    start.preventDefault();
    handle.setPointerCapture?.(start.pointerId);
    el.setAttribute('data-dragging', '');
    emit(el, 'sl-grab');
    const follow = (e: PointerEvent) => move(e.clientX - start.clientX, e.clientY - start.clientY);
    const end = () => {
      for (const type of ['pointerup', 'pointercancel']) handle.removeEventListener(type, end);
      handle.removeEventListener('pointermove', follow);
      el.removeAttribute('data-dragging');
      store();
      emit(el, 'sl-release');
      emit(el, 'sl-move', box);
    };
    handle.addEventListener('pointermove', follow);
    for (const type of ['pointerup', 'pointercancel']) handle.addEventListener(type, end);
  };

  s.on(el, 'pointerdown', (e: PointerEvent) => {
    if (e.button !== 0 || !roomy() || el.hasAttribute('data-maximized')) return;
    const grip = closest(e, '[data-resize]');
    if (grip) {
      const from = size();
      return drag(e, grip, (dx, dy) => resize(from, dx, dy));
    }
    const bar = closest(e, '[data-drag]');
    if (!bar || (closest(e, 'button, a, input') && !closest(e, '[data-move]'))) return;
    const from = { ...box };
    drag(e, bar, (dx, dy) => moveTo(from.x + dx, from.y + dy));
  });

  s.on(el, 'keydown', (e: KeyboardEvent) => {
    const handle = closest(e, '[data-move], [data-resize]');
    if (!handle) return;
    if (e.key === 'Home') {
      e.preventDefault();
      set({ x: 0, y: 0, width: undefined, height: undefined });
      return store();
    }
    const step = STEPS[e.key];
    if (!step) return;
    e.preventDefault();
    const far = e.shiftKey ? 64 : 16;
    const [dx, dy] = [step[0] * far, step[1] * far];
    if (handle.hasAttribute('data-resize')) resize(size(), dx, dy);
    else moveTo(box.x + dx, box.y + dy);
    store();
  });

  s.on(el, 'click', (e) => {
    const button = closest(e, '[data-maximize]');
    if (!button) return;
    const on = !el.hasAttribute('data-maximized');
    el.toggleAttribute('data-maximized', on);
    button.setAttribute('aria-pressed', String(on));
    emit(el, on ? 'sl-maximize' : 'sl-restore');
  });
  s.on(el, 'dblclick', (e) => {
    if (closest(e, 'header') && !closest(e, 'button')) $(el, '[data-maximize]')?.click();
  });

  s.on(el, 'sl-open', () => {
    // El primer foco no debe caer en las herramientas de la ventana.
    if ((document.activeElement as Element | null)?.matches('[data-move], [data-maximize]')) $(el, '.sl-close')?.focus();
    if (!key) return;
    try {
      box = { x: 0, y: 0, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
    } catch {
      return;
    }
    paint();
    moveTo(box.x, box.y);
  });
  s.add(() => cancelAnimationFrame(frame));
  return s.done();
};
