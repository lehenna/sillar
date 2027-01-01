import { kebab } from '../component.js';
import { $, $$, emit, reducedMotion, scope, type Behavior, type Cleanup } from './dom.js';
import { catalog } from './catalog.js';

export { emit, scope, type Behavior, type Cleanup } from './dom.js';
export { openDialog, toast, type ToastOptions } from './overlay.js';

/** The ones already loaded or registered, by data-sl name. */
const behaviors = new Map<string, Behavior>();
const loading = new Map<() => Promise<object>, Promise<void>>();

/** Brings in the module of one of the library's own behaviors. */
function load(name: string): Promise<void> | undefined {
  const entry = catalog[name];
  if (!entry || behaviors.has(name)) return undefined;
  const [source] = entry;
  const pending =
    loading.get(source) ??
    source().then((module) => {
      for (const [other, [from, key]] of Object.entries(catalog)) {
        // What the application registered under the same name wins.
        if (from === source && !behaviors.has(other)) behaviors.set(other, (module as Record<string, Behavior>)[key]!);
      }
    });
  loading.set(source, pending);
  return pending;
}

/** Loads ahead of time: for tests, or to avoid waiting on first use. */
export const loadBehaviors = async (names: string[] = behaviorNames()) => void (await Promise.all(names.map(load)));

let started = false;

export function register(name: string, behavior: Behavior) {
  behaviors.set(name, behavior);
  // The page has already started: whatever was waiting for this name activates now.
  if (started) mountAll(document.body);
}
export const behaviorNames = () => [...new Set([...Object.keys(catalog), ...behaviors.keys()])];

export interface BehaviorContext {
  root: HTMLElement;
  /** Listens on the root, or another target, and releases by itself. */
  on: (type: string, listener: (event: any) => void, target?: EventTarget) => void;
  add: (cleanup: Cleanup) => void;
  /** Returns how to cancel it. */
  timeout: (run: () => void, ms: number) => Cleanup;
  emit: (name: string, detail?: unknown) => void;
  find: (selector: string) => HTMLElement | null;
  findAll: (selector: string) => HTMLElement[];
  reducedMotion: () => boolean;
}

/** register() with cleanup handled: everything requested here is undone by itself. */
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

/** Per element, what undoes each behavior already active. */
const mounted = new WeakMap<Element, Map<string, Cleanup | void>>();
/** The ones still loading: releasing the element cancels them. */
const waiting = new WeakMap<Element, Set<string>>();

/** Activates an element's behaviors. Mounting it twice does nothing. */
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
  // They activate together and in order, once all have arrived.
  if (loads.length) {
    wanted.forEach((name) => queued.add(name));
    Promise.all(loads).then(
      () => wanted.filter((name) => queued.delete(name)).forEach(activate),
      // Without network the markup still works; it is retried next time.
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

/** Activates those of a whole tree, root included. */
export function mountAll(root: HTMLElement): Cleanup {
  const elements = [...(root.matches('[data-sl]') ? [root] : []), ...root.querySelectorAll<HTMLElement>('[data-sl]')];
  const cleanups = elements.map(mount);
  return () => cleanups.forEach((fn) => fn());
}

const within = (node: Node) => (node instanceof HTMLElement ? [node, ...node.querySelectorAll<HTMLElement>('[data-sl]')] : []);

/**
 * Activates a tree and whatever appears in it later (a table after loading), and
 * releases what disappears. Returns how to undo it all.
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

/** For pages without a framework: activates what is there and what arrives later. */
export function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  mountLive(document.body);
}
