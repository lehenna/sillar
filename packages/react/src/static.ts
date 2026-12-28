import { resolve, type Component } from '@sillarui/core';
import { forwardRef, useId, type ReactNode } from 'react';
import { bindings, element, type SillarProps } from './tree.js';

/** Componentes que son solo marcado: se pintan en el servidor y no envían JavaScript. */
export function create<P extends object>(component: Component<P>) {
  const Sillar = forwardRef<HTMLElement, SillarProps<P>>((input, ref) => {
    const { children, slots, ...rest } = input as Record<string, unknown> & { slots?: Record<string, ReactNode> };
    const id = useId();
    const tree = resolve(component, rest, id);
    return element(tree, { slots: { default: children as ReactNode, ...slots }, controlled: new Set(['value', 'checked'].filter((key) => 'onChange' in rest && key in rest && !(key in (component.defaults as object)))), bound: bindings(rest) }, undefined, ref);
  });
  Sillar.displayName = component.name;
  return Sillar;
}
