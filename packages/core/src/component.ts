import { cx } from './cx.js';
import { defaultLocale, translate } from './messages.js';
import { isSlot, type Child, type Element } from './node.js';

export interface Example {
  props?: Record<string, unknown>;
  /** Texto del hueco principal. */
  children?: string;
  slots?: Record<string, string>;
  /** Valores de una opción, cuando difieren de los habituales. */
  choices?: Record<string, readonly (string | number)[]>;
  /** Pieza de otro componente, su nombre: solo tiene sentido dentro de él. */
  part?: string;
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

/** Una pieza de otro componente: se usa dentro de él y no es una entrada del catálogo. */
export const part = <P extends object>(whole: string, name: string, defaults: P, render: (props: P, id: string) => Element, example: Example = {}) =>
  define(name, defaults, render, { children: name, ...example, part: whole });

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

/** Idioma de lo que se está pintando: lo heredan los componentes anidados. */
let rendering: string | undefined;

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
  const outer = rendering;
  rendering = locale;
  let root: Element;
  try {
    root = component.render(own as P, id);
  } finally {
    rendering = outer;
  }
  // Una pieza puede llevar ya la clase del conjunto: no se repite.
  root.attrs.class = [...new Set(cx(className(component as unknown as Component<never>), root.attrs.class as string, extraClass).split(' '))].join(' ');
  const style = [styleText(root.attrs.style), styleText(extraStyle)].filter(Boolean).join(';');
  if (style) root.attrs.style = style;
  Object.assign(root.attrs, events);
  const target = findTarget(root) ?? root;
  Object.assign(target.attrs, rest);
  tidy(root);
  return root;
}

/** Contenido para un componente anidado: el hueco principal, o uno por nombre. */
export type Content = Child | Record<string, Child>;

const isByName = (content: Content): content is Record<string, Child> => typeof content === 'object' && content !== null && !Array.isArray(content) && !('tag' in content) && !('slot' in content);
const isEmpty = (child: Child) => child === undefined || child === null || child === false || child === '';

/** Cierra los huecos de un árbol anidado: si no, se llenarían con lo del de fuera. */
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
  // Un hueco reenviado conserva la regla de su envoltorio: sin contenido, nada.
  if (given && typeof given === 'object' && !Array.isArray(given) && isSlot(given) && !given.fallback.length) return { ...given, wrap: node.wrap };
  return { ...node.wrap, children: [given] };
}

/**
 * Un componente dentro de otro, con su clase, sus atributos y su comportamiento.
 * El contenido puede traer huecos propios: así se reenvían a quien usa el de fuera.
 */
export function use<P extends object>(component: Component<P>, props: Partial<P> & Record<string, unknown> = {}, content: Content = {}): Element {
  const given = props as Record<string, unknown>;
  const root = resolve(component, { locale: rendering, ...given }, String(given.id ?? `sl-${kebab(component.name)}`));
  return fill(root, isByName(content) ? content : { default: content }) as Element;
}

/** Suma un comportamiento sin quitar los que ya tenga el elemento. */
export function enhance(element: Element, name: string): Element {
  element.attrs['data-sl'] = cx(element.attrs['data-sl'] as string | undefined, name);
  return element;
}

export type Parent<P> = (change?: Partial<P>) => Element;

/**
 * Un componente a partir de otro: hereda sus opciones, su clase y su marcado.
 * "render" recibe al padre ya listo para retocarlo.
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

/** Nombres de los huecos que tiene un árbol ya resuelto. */
export function slotNames(node: Child): string[] {
  if (Array.isArray(node)) return node.flatMap(slotNames);
  if (!node || typeof node !== 'object') return [];
  if (isSlot(node)) return [node.slot, ...slotNames(node.fallback)];
  return slotNames(node.children);
}
