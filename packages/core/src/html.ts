import { resolve, type Component } from './component.js';
import { flatten, isSlot, type Child, type Element } from './node.js';

const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'source', 'track', 'wbr']);
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Contenido ya en HTML de cada hueco. */
export type Slots = Record<string, string | undefined>;

function attributes(attrs: Element['attrs']) {
  return Object.entries(attrs)
    .filter(([key, value]) => !key.startsWith('$') && value !== undefined && value !== null && value !== false && typeof value !== 'function')
    .map(([key, value]) => (value === true ? ` ${key}=""` : ` ${key}="${escape(String(value))}"`))
    .join('');
}

function children(list: Child[], slots: Slots): string {
  return flatten(list)
    .map((child) => {
      if (typeof child === 'string') return escape(child);
      if (!isSlot(child)) return renderToString(child, slots);
      const content = slots[child.slot];
      if (!content) return children(child.fallback, slots);
      if (!child.wrap) return content;
      return `<${child.wrap.tag}${attributes(child.wrap.attrs)}>${content}</${child.wrap.tag}>`;
    })
    .join('');
}

export function renderToString(node: Element, slots: Slots = {}): string {
  const open = `<${node.tag}${attributes(node.attrs)}>`;
  if (VOID.has(node.tag)) return open;
  return `${open}${children(node.children, slots)}</${node.tag}>`;
}

/** Necesita navegador si con alguna combinación de sus opciones pide un comportamiento. */
export function needsClient<P extends object>(component: Component<P>) {
  const flags = Object.fromEntries(Object.entries(component.defaults).filter(([, value]) => typeof value === 'boolean').map(([key]) => [key, true]));
  const { props = {}, slots } = component.example;
  return [{}, props, { ...props, ...flags }, { ...props, ...flags, loading: false }].some((input) => html(component, input, slots).includes('data-sl='));
}

/** HTML de un componente sin framework alguno. */
export const html = <P extends object>(component: Component<P>, props: Record<string, unknown> = {}, slots: Slots = {}, id = 'sl') =>
  renderToString(resolve(component, props, id), slots);
