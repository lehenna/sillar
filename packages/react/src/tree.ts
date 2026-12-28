/* Del árbol neutro a React. Sin hooks: vale en el servidor. */
import { flatten, isSlot, type Child, type Element } from '@sillarui/core';
import { createElement, Fragment, type AnchorHTMLAttributes, type ChangeEventHandler, type FormEventHandler, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

type Native = Omit<HTMLAttributes<HTMLElement> & InputHTMLAttributes<HTMLElement>, 'onChange' | 'onSubmit'> &
  Pick<AnchorHTMLAttributes<HTMLElement>, 'download' | 'target' | 'rel' | 'hrefLang'> & {
    /** Los cambios vienen de un campo y los envíos de un formulario. */
    onChange?: ChangeEventHandler<HTMLInputElement>;
    onSubmit?: FormEventHandler<HTMLFormElement>;
  };

export type SillarProps<P> = Partial<P> &
  Omit<Native, keyof P> & {
    /** Contenido de los huecos con nombre. */
    slots?: Record<string, ReactNode>;
    [event: `onSl${string}`]: ((event: CustomEvent) => void) | undefined;
  };

const NAMES: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  inputmode: 'inputMode',
  autocomplete: 'autoComplete',
  datetime: 'dateTime',
  popovertarget: 'popoverTarget',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'vector-effect': 'vectorEffect',
  autocapitalize: 'autoCapitalize',
  colspan: 'colSpan',
  spellcheck: 'spellCheck',
};

const camel = (name: string) => (name.startsWith('--') ? name : name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()));

const styleObject = (style: string) =>
  Object.fromEntries(
    style.split(';').filter(Boolean).map((rule) => {
      const at = rule.indexOf(':');
      return [camel(rule.slice(0, at).trim()), rule.slice(at + 1).trim()];
    }),
  );

export type Context = { slots: Record<string, ReactNode>; controlled: Set<string>; bound?: Record<string, unknown> };

/** Lo que quien usa el componente quiere controlar. */
export const bindings = (props: Record<string, unknown>) => Object.fromEntries(['value', 'checked'].filter((key) => props[key] !== undefined).map((key) => [key, props[key]]));

const selected = (node: Element) => flatten(node.children).find((c): c is Element => typeof c === 'object' && !isSlot(c) && Boolean(c.attrs.selected))?.attrs.value;

function attributes(node: Element, { controlled, bound = {} }: Context) {
  const out: Record<string, unknown> = {};
  const form = ['input', 'textarea', 'select'].includes(node.tag);
  for (const [key, value] of Object.entries(node.attrs)) {
    if (value === undefined || key === 'selected') continue;
    // Lo que no controla quien usa el componente es solo el valor inicial.
    const initial = form && (key === 'value' || key === 'checked') && !controlled.has(key);
    const name = initial ? (key === 'value' ? 'defaultValue' : 'defaultChecked') : (NAMES[key] ?? key);
    out[name] = key === 'style' && typeof value === 'string' ? styleObject(value) : value;
  }
  // Con onChange manda la aplicación: el control pasa a ser controlado.
  if (form && node.attrs.onChange) {
    for (const [key, initial] of [['checked', 'defaultChecked'], ['value', 'defaultValue']] as const) {
      if (!(key in bound)) continue;
      out[key] = key === 'checked' ? Boolean(bound[key]) : (bound[key] ?? '');
      delete out[initial];
    }
  }
  if (node.tag === 'select' && !controlled.has('value')) out.defaultValue = selected(node) as string | undefined;
  return out;
}

function children(list: Child[], context: Context): ReactNode[] {
  return flatten(list).map((child, key) => {
    if (typeof child === 'string') return child;
    if (!isSlot(child)) return element(child, context, key);
    const content = context.slots[child.slot];
    if (content === undefined || content === null || content === false) return createElement(Fragment, { key }, ...children(child.fallback, context));
    if (!child.wrap) return content;
    return createElement(child.wrap.tag, { ...attributes(child.wrap, context), key }, content);
  });
}

export function element(node: Element, context: Context, key?: number, ref?: unknown): ReactNode {
  const props: Record<string, unknown> = { ...attributes(node, context), key, ref };
  return createElement(node.tag, props, ...children(node.children, context));
}

