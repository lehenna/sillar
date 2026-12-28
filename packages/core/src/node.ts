/*
 * Árbol neutro que describe un componente. Cada framework solo sabe convertirlo
 * a lo suyo, así que el marcado se escribe una vez.
 */
export type Attrs = Record<string, unknown>;

export interface Element {
  tag: string;
  attrs: Attrs;
  children: Child[];
}

/** Hueco para contenido de quien usa el componente. */
export interface Slot {
  slot: string;
  fallback: Child[];
  /** Envoltorio que solo existe si el hueco se llena. */
  wrap?: Element;
}

export type Child = Element | Slot | string | number | false | null | undefined | Child[];

export const h = (tag: string, attrs: Attrs = {}, ...children: Child[]): Element => ({ tag, attrs, children });

export const slot = (name = 'default', ...fallback: Child[]): Slot => ({ slot: name, fallback });

/** Hueco envuelto: sin contenido no deja ni la etiqueta. */
export const region = (name: string, tag: string, attrs: Attrs = {}): Slot => ({ slot: name, fallback: [], wrap: h(tag, attrs) });

export const isSlot = (child: object): child is Slot => 'slot' in child;

export const flatten = (children: Child[]): (Element | Slot | string)[] =>
  children.flatMap((child) => {
    if (Array.isArray(child)) return flatten(child);
    if (child === false || child === null || child === undefined || child === '') return [];
    return [typeof child === 'number' ? String(child) : child];
  });
