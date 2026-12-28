'use client';

import { mountLive, resolve, type Component } from '@sillarui/core';
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type ReactNode } from 'react';
import { bindings, element, type SillarProps } from './tree.js';

export type { SillarProps } from './tree.js';

/** Componentes con comportamiento: se pintan en el servidor y despiertan en el navegador. */
export function create<P extends object>(component: Component<P>) {
  const Sillar = forwardRef<HTMLElement, SillarProps<P>>((input, ref) => {
    const { children: content, slots, ...rest } = input as Record<string, unknown> & { slots?: Record<string, ReactNode> };
    const events = Object.entries(rest).filter(([key]) => /^onSl[A-Z]/.test(key));
    const own = Object.fromEntries(Object.entries(rest).filter(([key]) => !/^onSl[A-Z]/.test(key)));
    const local = useRef<HTMLElement>(null);
    useImperativeHandle(ref, () => local.current!, []);
    useEffect(() => mountLive(local.current!), []);
    useEffect(() => {
      const root = local.current!;
      const listeners = events.map(([key, fn]) => [key.slice(2).replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase(), fn as EventListener] as const);
      listeners.forEach(([type, fn]) => root.addEventListener(type, fn));
      return () => listeners.forEach(([type, fn]) => root.removeEventListener(type, fn));
    });
    const id = useId();
    const tree = resolve(component, own, id);
    const controlled = new Set(['value', 'checked'].filter((key) => key in own && !(key in (component.defaults as object))));
    return element(tree, { slots: { default: content as ReactNode, ...slots }, controlled, bound: bindings(own) }, undefined, local);
  });
  Sillar.displayName = component.name;
  return Sillar;
}
