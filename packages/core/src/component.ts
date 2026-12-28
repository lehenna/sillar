import { cx } from './cx.js';
import { defaultLocale, translate } from './messages.js';
import { isSlot, type Child, type Element } from './node.js';

export interface Example {
  props?: Record<string, unknown>;
  /** Texto del hueco principal. */
  children?: string;
  slots?: Record<string, string>;
}

export interface Component<P extends object = object> {
  name: string;
  defaults: P;
  render: (props: P, id: string) => Element;
  example: Example;
  /** El componente usa "id" para enlazar sus piezas. */
  usesId: boolean;
}

/** Un valor por omisión por cada propiedad propia: así se sabe cuáles son. */
export function define<P extends object>(name: string, defaults: P, render: (props: P, id: string) => Element, example: Example = {}): Component<P> {
  return { name, defaults, render, example, usesId: render.length > 1 };
}

export const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const className = (component: Component<never>) => `sl-${kebab(component.name)}`;

/** El elemento marcado con "$rest" recibe los atributos sueltos (name, onClick…). */
function findTarget(node: Child): Element | undefined {
  if (Array.isArray(node)) return node.map(findTarget).find(Boolean);
  if (!node || typeof node !== 'object') return undefined;
  if (isSlot(node)) return findTarget(node.fallback);
  if (node.attrs.$rest) return node;
  return findTarget(node.children);
}

const styleText = (style: unknown) =>
  typeof style === 'object' && style ? Object.entries(style).map(([k, v]) => `${k}:${v}`).join(';') : String(style ?? '');

/** Deja cada elemento listo para pintar: sin marcas internas ni vacíos. */
function tidy(node: Child): void {
  if (Array.isArray(node)) return node.forEach(tidy);
  if (!node || typeof node !== 'object') return;
  if (isSlot(node)) {
    tidy(node.fallback);
    return tidy(node.wrap);
  }
  if (typeof node.attrs.style === 'object') node.attrs.style = styleText(node.attrs.style);
  const internal = ([key, value]: [string, unknown]) => key.startsWith('$') || value === undefined;
  node.attrs = Object.fromEntries(Object.entries(node.attrs).filter((entry) => !internal(entry)));
  tidy(node.children);
}

/** De las propiedades que llegan al árbol final. Lo usan todos los frameworks. */
export function resolve<P extends object>(component: Component<P>, input: Record<string, unknown>, generatedId: string): Element {
  const own: Record<string, unknown> = { ...(component.defaults as Record<string, unknown>) };
  const rest: Record<string, unknown> = {};
  let extraClass: string | undefined;
  let extraStyle: unknown;
  let id = generatedId;
  const events: Record<string, unknown> = {};
  const locale = (input.locale as string | undefined) ?? defaultLocale();
  if (locale) {
    for (const [key, value] of Object.entries(own)) if (typeof value === 'string') own[key] = translate(value, locale);
  }
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    if (key === 'locale' && !(key in own)) continue;
    if (key === 'class' || key === 'className') extraClass = cx(extraClass, value as string);
    else if (key === 'style') extraStyle = value;
    else if (key === 'id' && component.usesId) id = String(value);
    else if (/^onSl[A-Z]/.test(key)) events[key] = value; // se emiten en la raíz
    else if (key in own) own[key] = value;
    else rest[key] = value;
  }
  const root = component.render(own as P, id);
  root.attrs.class = cx(className(component as unknown as Component<never>), root.attrs.class as string, extraClass);
  const style = [styleText(root.attrs.style), styleText(extraStyle)].filter(Boolean).join(';');
  if (style) root.attrs.style = style;
  Object.assign(root.attrs, events);
  const target = findTarget(root) ?? root;
  Object.assign(target.attrs, rest);
  tidy(root);
  return root;
}

/** Nombres de los huecos que tiene un árbol ya resuelto. */
export function slotNames(node: Child): string[] {
  if (Array.isArray(node)) return node.flatMap(slotNames);
  if (!node || typeof node !== 'object') return [];
  if (isSlot(node)) return [node.slot, ...slotNames(node.fallback)];
  return slotNames(node.children);
}
