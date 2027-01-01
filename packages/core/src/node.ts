/*
 * Neutral tree that describes a component. Each framework only knows how to convert it
 * into its own, so the markup is written once.
 */
export type Attrs = Record<string, unknown>;

export interface Element {
  tag: string;
  attrs: Attrs;
  children: Child[];
}

/** Slot for content from whoever uses the component. */
export interface Slot {
  slot: string;
  fallback: Child[];
  /** Wrapper that only exists if the slot is filled. */
  wrap?: Element;
}

export type Child = Element | Slot | string | number | false | null | undefined | Child[];

export const h = (tag: string, attrs: Attrs = {}, ...children: Child[]): Element => ({ tag, attrs, children });

export const slot = (name = 'default', ...fallback: Child[]): Slot => ({ slot: name, fallback });

/** Wrapped slot: with no content it leaves not even the tag. */
export const region = (name: string, tag: string, attrs: Attrs = {}): Slot => ({ slot: name, fallback: [], wrap: h(tag, attrs) });

export const isSlot = (child: object): child is Slot => 'slot' in child;

export const flatten = (children: Child[]): (Element | Slot | string)[] =>
  children.flatMap((child) => {
    if (Array.isArray(child)) return flatten(child);
    if (child === false || child === null || child === undefined || child === '') return [];
    return [typeof child === 'number' ? String(child) : child];
  });
