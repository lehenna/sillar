import { kebab } from '../component.js';
import { $, $$, emit, reducedMotion, scope, type Behavior, type Cleanup } from './dom.js';
import { catalog } from './catalog.js';

export { emit, scope, type Behavior, type Cleanup } from './dom.js';
export { openDialog, toast, type ToastOptions } from './overlay.js';

/** Los ya cargados o registrados, por nombre de data-sl. */
const behaviors = new Map<string, Behavior>();
const loading = new Map<() => Promise<object>, Promise<void>>();

/** Trae el módulo de un comportamiento propio de la librería. */
function load(name: string): Promise<void> | undefined {
  const entry = catalog[name];
  if (!entry || behaviors.has(name)) return undefined;
  const [source] = entry;
  const pending =
    loading.get(source) ??
    source().then((module) => {
      for (const [other, [from, key]] of Object.entries(catalog)) {
        // Lo que la aplicación registró con el mismo nombre manda.
        if (from === source && !behaviors.has(other)) behaviors.set(other, (module as Record<string, Behavior>)[key]!);
      }
    });
  loading.set(source, pending);
  return pending;
}

/** Carga por adelantado: para pruebas, o para no esperar al primer uso. */
export const loadBehaviors = async (names: string[] = behaviorNames()) => void (await Promise.all(names.map(load)));

let started = false;

export function register(name: string, behavior: Behavior) {
  behaviors.set(name, behavior);
  // La página ya arrancó: lo que esperaba este nombre se activa ahora.
  if (started) mountAll(document.body);
}
export const behaviorNames = () => [...new Set([...Object.keys(catalog), ...behaviors.keys()])];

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
/** Los que aún se están cargando: soltar el elemento los cancela. */
const waiting = new WeakMap<Element, Set<string>>();

/** Activa los comportamientos de un elemento. Montarlo dos veces no hace nada. */
export function mount(element: HTMLElement): Cleanup {
  const active = mounted.get(element) ?? new Map<string, Cleanup | void>();
  mounted.set(element, active);
  const queued = waiting.get(element) ?? new Set<string>();
  waiting.set(element, queued);
  const wanted = (element.dataset.sl ?? '').split(' ').filter((name) => !active.has(name) && !queued.has(name) && (behaviors.has(name) || name in catalog));
  const activate = (name: string) => {
    const run = behaviors.get(name);
    if (run && !active.has(name)) active.set(name, run(element));
  };
  const loads = wanted.map(load).filter(Boolean);
  if (!loads.length) wanted.forEach(activate);
  // Se activan juntos y en su orden, cuando todos hayan llegado.
  if (loads.length) {
    wanted.forEach((name) => queued.add(name));
    Promise.all(loads).then(
      () => wanted.filter((name) => queued.delete(name)).forEach(activate),
      // Sin red el marcado sigue sirviendo; la próxima vez se vuelve a intentar.
      (error) => {
        loading.clear();
        wanted.forEach((name) => queued.delete(name));
        console.error(error);
      },
    );
  }
  return () => unmount(element, wanted);
}

function unmount(element: Element, names?: string[]) {
  const active = mounted.get(element);
  const queued = waiting.get(element);
  for (const name of names ?? [...(active?.keys() ?? []), ...(queued ?? [])]) {
    queued?.delete(name);
    active?.get(name)?.();
    active?.delete(name);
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
