/** Lo que comparten los comportamientos: escuchar y soltar sin olvidos. */
export type Cleanup = () => void;
export type Behavior = (root: HTMLElement) => Cleanup | void;

export function scope() {
  const undo: Cleanup[] = [];
  return {
    on(target: EventTarget, type: string, listener: (event: any) => void, options?: AddEventListenerOptions) {
      target.addEventListener(type, listener, options);
      undo.push(() => target.removeEventListener(type, listener, options));
    },
    add: (cleanup: Cleanup) => void undo.push(cleanup),
    done: () => () => undo.splice(0).forEach((fn) => fn()),
  };
}

export const $ = <T extends Element = HTMLElement>(root: ParentNode, selector: string) => root.querySelector<T & HTMLElement>(selector);
export const $$ = <T extends Element = HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<T & HTMLElement>(selector)];
export const closest = <T extends Element = HTMLElement>(event: Event, selector: string) => (event.target as Element).closest<T & HTMLElement>(selector);
export const emit = (element: Element, name: string, detail?: unknown) => element.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
/** La preferencia ya viene resuelta en <html>; sin ella, lo que diga el sistema. */
export const reducedMotion = () => document.documentElement.dataset.motion === 'minimal' || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
export const finePointer = () => typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
