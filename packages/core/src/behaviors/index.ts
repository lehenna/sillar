import { kebab } from '../component.js';
import type { Behavior, Cleanup } from './dom.js';
import * as effects from './effects.js';
import * as forms from './forms.js';
import * as navigation from './navigation.js';
import * as overlay from './overlay.js';

export type { Behavior, Cleanup } from './dom.js';
export { openDialog, toast, type ToastOptions } from './overlay.js';

const { openDialog: _open, toast: _toast, ...overlays } = overlay;

/** Por nombre de data-sl. Cada aplicación puede añadir los suyos con register(). */
const behaviors = new Map<string, Behavior>(Object.entries({ ...effects, ...forms, ...navigation, ...overlays }).map(([name, fn]) => [kebab(name), fn as Behavior]));

export const register = (name: string, behavior: Behavior) => void behaviors.set(name, behavior);
export const behaviorNames = () => [...behaviors.keys()];

const mounted = new WeakMap<Element, Cleanup>();

/** Activa los comportamientos de un elemento. Montarlo dos veces no hace nada. */
export function mount(element: HTMLElement): Cleanup {
  if (mounted.has(element)) return () => {};
  const cleanups = (element.dataset.sl ?? '').split(' ').map((name) => behaviors.get(name)?.(element));
  const cleanup = () => {
    mounted.delete(element);
    cleanups.forEach((fn) => fn?.());
  };
  mounted.set(element, cleanup);
  return cleanup;
}

/** Activa los de un árbol entero, incluida su raíz. */
export function mountAll(root: HTMLElement): Cleanup {
  const elements = [...(root.matches('[data-sl]') ? [root] : []), ...root.querySelectorAll<HTMLElement>('[data-sl]')];
  const cleanups = elements.map(mount);
  return () => cleanups.forEach((fn) => fn());
}

let started = false;

/** Para páginas sin framework: activa lo que hay y lo que llegue después. */
export function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  mountAll(document.body);
  new MutationObserver((records) => {
    for (const node of records.flatMap((r) => [...r.addedNodes])) if (node instanceof HTMLElement) mountAll(node);
    for (const node of records.flatMap((r) => [...r.removedNodes]))
      if (node instanceof HTMLElement && !node.isConnected) for (const el of [node, ...node.querySelectorAll('[data-sl]')]) mounted.get(el)?.();
  }).observe(document.body, { childList: true, subtree: true });
}
