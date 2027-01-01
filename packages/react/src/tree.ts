/* From the neutral tree to React. No hooks: works on the server. */
import { flatten, isSlot, type Child, type Element } from '@sillarui/core';
import { createElement, Fragment, type AnchorHTMLAttributes, type ChangeEventHandler, type FormEventHandler, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

type Native = Omit<HTMLAttributes<HTMLElement> & InputHTMLAttributes<HTMLElement>, 'onChange' | 'onSubmit'> &
  Pick<AnchorHTMLAttributes<HTMLElement>, 'download' | 'target' | 'rel' | 'hrefLang'> & {
    /** Changes come from a field and submissions from a form. */
    onChange?: ChangeEventHandler<HTMLInputElement>;
    onSubmit?: FormEventHandler<HTMLFormElement>;
  };

export type SillarProps<P> = Partial<P> &
  Omit<Native, keyof P> & {
    /** Content of the named slots. */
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

/** What whoever uses the component wants to control. */
export const bindings = (props: Record<string, unknown>) => Object.fromEntries(['value', 'checked'].filter((key) => props[key] !== undefined).map((key) => [key, props[key]]));

const selected = (node: Element) => flatten(node.children).find((c): c is Element => typeof c === 'object' && !isSlot(c) && Boolean(c.attrs.selected))?.attrs.value;

const INITIAL_NAMES: Record<string, string> = { value: 'defaultValue', checked: 'defaultChecked' };

function attributes(node: Element, { controlled, bound = {} }: Context) {
  const out: Record<string, unknown> = {};
  const form = ['input', 'textarea', 'select'].includes(node.tag);
  for (const [key, value] of Object.entries(node.attrs)) {
    if (value === undefined || key === 'selected') continue;
    // What the user of the component does not control is only the initial value.
    const initial = form && !controlled.has(key) ? INITIAL_NAMES[key] : undefined;
    const name = initial ?? NAMES[key] ?? key;
    out[name] = key === 'style' && typeof value === 'string' ? styleObject(value) : value;
  }
  // With onChange the application decides: the control becomes controlled.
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

