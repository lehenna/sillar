import { cx } from './cx.js';
import { defaultLocale, translate } from './messages.js';
import { isSlot, type Child, type Element } from './node.js';

export interface Example {
  props?: Record<string, unknown>;
  /** Text of the main slot. */
  children?: string;
  slots?: Record<string, string>;
  /** Values of an option, when they differ from the usual ones. */
  choices?: Record<string, readonly (string | number)[]>;
  /** Piece of another component, its name: it only makes sense inside it. */
  part?: string;
}

export interface Component<P extends object = object> {
  name: string;
  defaults: P;
  render: (props: P, id: string) => Element;
  example: Example;
  /** The component uses "id" to link its pieces. */
  usesId: boolean;
}

/** A default value for every own property: that is how they are known. */
export function define<P extends object>(name: string, defaults: P, render: (props: P, id: string) => Element, example: Example = {}): Component<P> {
  return { name, defaults, render, example, usesId: render.length > 1 };
}

/** A piece of another component: used inside it and not a catalog entry. */
export const part = <P extends object>(whole: string, name: string, defaults: P, render: (props: P, id: string) => Element, example: Example = {}) =>
  define(name, defaults, render, { children: name, ...example, part: whole });

export const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const className = (component: Component<never>) => `sl-${kebab(component.name)}`;

/** The element marked with "$rest" receives the loose attributes (name, onClick…). */
function findTarget(node: Child): Element | undefined {
  if (Array.isArray(node)) return node.map(findTarget).find(Boolean);
  if (!node || typeof node !== 'object') return undefined;
  if (isSlot(node)) return findTarget(node.fallback);
  if (node.attrs.$rest) return node;
  return findTarget(node.children);
}

const styleText = (style: unknown) =>
  typeof style === 'object' && style ? Object.entries(style).map(([k, v]) => `${k}:${v}`).join(';') : String(style ?? '');

/** Leaves each element ready to paint: no internal marks or empties. */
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

/** Language of what is being painted: nested components inherit it. */
let rendering: string | undefined;

/** Of the properties that reach the final tree. Used by all frameworks. */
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
    else if (/^onSl[A-Z]/.test(key)) events[key] = value; // emitted on the root
    else if (key in own) own[key] = value;
    else rest[key] = value;
  }
  const outer = rendering;
  rendering = locale;
  let root: Element;
  try {
    root = component.render(own as P, id);
  } finally {
    rendering = outer;
  }
  // A piece may already carry the set's class: it is not repeated.
  root.attrs.class = [...new Set(cx(className(component as unknown as Component<never>), root.attrs.class as string, extraClass).split(' '))].join(' ');
  const style = [styleText(root.attrs.style), styleText(extraStyle)].filter(Boolean).join(';');
  if (style) root.attrs.style = style;
  Object.assign(root.attrs, events);
  const target = findTarget(root) ?? root;
  Object.assign(target.attrs, rest);
  tidy(root);
  return root;
}

/** Content for a nested component: the main slot, or one per name. */
export type Content = Child | Record<string, Child>;

const isByName = (content: Content): content is Record<string, Child> => typeof content === 'object' && content !== null && !Array.isArray(content) && !('tag' in content) && !('slot' in content);
const isEmpty = (child: Child) => child === undefined || child === null || child === false || child === '';

/** Closes the slots of a nested tree: otherwise they would be filled with the outer one's. */
function fill(node: Child, content: Record<string, Child>): Child {
  if (Array.isArray(node)) return node.map((child) => fill(child, content));
  if (!node || typeof node !== 'object') return node;
  if (!isSlot(node)) {
    node.children = node.children.map((child) => fill(child, content));
    return node;
  }
  const given = content[node.slot];
  if (isEmpty(given)) return fill(node.fallback, content);
  if (!node.wrap) return given;
  // A forwarded slot keeps its wrapper's rule: no content, nothing.
  if (given && typeof given === 'object' && !Array.isArray(given) && isSlot(given) && !given.fallback.length) return { ...given, wrap: node.wrap };
  return { ...node.wrap, children: [given] };
}

/**
 * A component inside another, with its class, attributes and behavior.
 * The content may bring its own slots: that is how they are forwarded to the user of the outer one.
 */
export function use<P extends object>(component: Component<P>, props: Partial<P> & Record<string, unknown> = {}, content: Content = {}): Element {
  const given = props as Record<string, unknown>;
  const root = resolve(component, { locale: rendering, ...given }, String(given.id ?? `sl-${kebab(component.name)}`));
  return fill(root, isByName(content) ? content : { default: content }) as Element;
}

/** Adds a behavior without removing the ones the element already has. */
export function enhance(element: Element, name: string): Element {
  element.attrs['data-sl'] = cx(element.attrs['data-sl'] as string | undefined, name);
  return element;
}

export type Parent<P> = (change?: Partial<P>) => Element;

/**
 * A component made from another: inherits its options, class and markup.
 * "render" receives the parent ready to be adjusted.
 */
export function extend<P extends object, D extends object = object>(
  base: Component<P>,
  name: string,
  defaults: D,
  render: (props: Omit<P, keyof D> & D, parent: Parent<P>, id: string) => Element = (_, parent) => parent(),
  example: Example = base.example,
): Component<Omit<P, keyof D> & D> {
  const merged = { ...base.defaults, ...defaults } as Omit<P, keyof D> & D;
  const component = define(
    name,
    merged,
    (props, id) => {
      const parent: Parent<P> = (change) => {
        const element = base.render({ ...(props as unknown as P), ...change }, id);
        element.attrs.class = cx(className(base as unknown as Component<never>), element.attrs.class as string | undefined);
        return element;
      };
      return render(props, parent, id);
    },
    example,
  );
  return { ...component, usesId: base.usesId || render.length > 2 };
}

/** Names of the slots an already resolved tree has. */
export function slotNames(node: Child): string[] {
  if (Array.isArray(node)) return node.flatMap(slotNames);
  if (!node || typeof node !== 'object') return [];
  if (isSlot(node)) return [node.slot, ...slotNames(node.fallback)];
  return slotNames(node.children);
}
