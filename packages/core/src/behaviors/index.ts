import { kebab } from '../component.js';
import { $, $$, emit, reducedMotion, scope, type Behavior, type Cleanup } from './dom.js';
import * as actions from './actions.js';
import * as effects from './effects.js';
import * as forms from './forms.js';
import * as navigation from './navigation.js';
import * as overlay from './overlay.js';

export { emit, scope, type Behavior, type Cleanup } from './dom.js';
export { openDialog, toast, type ToastOptions } from './overlay.js';

const { openDialog: _open, toast: _toast, ...overlays } = overlay;

/** Por nombre de data-sl. Cada aplicación puede añadir los suyos con register(). */
const behaviors = new Map<string, Behavior>(Object.entries({ ...actions, ...effects, ...forms, ...navigation, ...overlays }).map(([name, fn]) => [kebab(name), fn as Behavior]));

let started = false;

export function register(name: string, behavior: Behavior) {
  behaviors.set(name, behavior);
  // La página ya arrancó: lo que esperaba este nombre se activa ahora.
  if (started) mountAll(document.body);
}
export const behaviorNames = () => [...behaviors.keys()];

export interface BehaviorContext {
  root: HTMLElement;
  /** Escucha en la raíz, o en otro destino, y suelta solo. */
  on: (type: string, listener: (event: any) => void, target?: EventTarget) => void;
  add: (cleanup: Cleanup) => void;
  /** Devuelve cómo cancelarlo. */
  timeout: (run: () => void, ms: number) => Cleanup;
  emit: (name: string, detail?: unknown) => void;
  find: (selector: string) => HTMLElement | null;
  findAll: (selector: string) => HTMLElement[];
  reducedMotion: () => boolean;
}

/** register() con la limpieza resuelta: todo lo pedido aquí se deshace solo. */
export function behavior(name: string, setup: (context: BehaviorContext) => void) {
  register(name, (root) => {
    const s = scope();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    s.add(() => timers.forEach(clearTimeout));
    setup({
      root,
      on: (type, listener, target = root) => s.on(target, type, listener),
      add: s.add,
      timeout: (run, ms) => {
        const timer = setTimeout(run, ms);
        timers.add(timer);
        return () => clearTimeout(timer);
      },
      emit: (event, detail) => void emit(root, event, detail),
      find: (selector) => $(root, selector),
      findAll: (selector) => $$(root, selector),
      reducedMotion,
    });
    return s.done();
  });
}

/** Por elemento, lo que deshace cada comportamiento ya activo. */
const mounted = new WeakMap<Element, Map<string, Cleanup | void>>();

/** Activa los comportamientos de un elemento. Montarlo dos veces no hace nada. */
export function mount(element: HTMLElement): Cleanup {
  const active = mounted.get(element) ?? new Map<string, Cleanup | void>();
  mounted.set(element, active);
  const added: string[] = [];
  for (const name of (element.dataset.sl ?? '').split(' ')) {
    const behavior = behaviors.get(name);
    // Uno sin registrar no se marca: puede llegar después.
    if (!behavior || active.has(name)) continue;
    active.set(name, behavior(element));
    added.push(name);
  }
  return () => unmount(element, added);
}

function unmount(element: Element, names?: string[]) {
  const active = mounted.get(element);
  if (!active) return;
  for (const name of names ?? [...active.keys()]) {
    active.get(name)?.();
    active.delete(name);
  }
}

/** Activa los de un árbol entero, incluida su raíz. */
export function mountAll(root: HTMLElement): Cleanup {
  const elements = [...(root.matches('[data-sl]') ? [root] : []), ...root.querySelectorAll<HTMLElement>('[data-sl]')];
  const cleanups = elements.map(mount);
  return () => cleanups.forEach((fn) => fn());
}

const within = (node: Node) => (node instanceof HTMLElement ? [node, ...node.querySelectorAll<HTMLElement>('[data-sl]')] : []);

/**
 * Activa un árbol y lo que aparezca después en él (una tabla tras cargar), y
 * suelta lo que desaparezca. Devuelve cómo deshacerlo todo.
 */
export function mountLive(root: HTMLElement): Cleanup {
  mountAll(root);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') mount(record.target as HTMLElement);
      for (const node of record.addedNodes) if (node instanceof HTMLElement) mountAll(node);
      for (const node of record.removedNodes) if (!node.isConnected) within(node).forEach((el) => unmount(el));
    }
  });
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sl'] });
  return () => {
    observer.disconnect();
    within(root).forEach((el) => unmount(el));
  };
}

/** Para páginas sin framework: activa lo que hay y lo que llegue después. */
export function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  mountLive(document.body);
}
