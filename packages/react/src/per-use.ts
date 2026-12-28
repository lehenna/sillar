/* Sin "use client": corre en el servidor, donde se puede mirar qué salió antes de pedir JavaScript. */
import { isSlot, resolve, type Child, type Component } from '@sillarui/core';
import { createElement, forwardRef, type ComponentType } from 'react';
import { create } from './static.js';
import type { SillarProps } from './tree.js';

/** Si alguna parte de este árbol pide un comportamiento. */
function behaves(node: Child): boolean {
  if (Array.isArray(node)) return node.some(behaves);
  if (!node || typeof node !== 'object') return false;
  if (isSlot(node)) return behaves(node.fallback) || behaves(node.wrap);
  return Boolean(node.attrs['data-sl']) || behaves(node.children);
}

/** Solo HTML si este uso no necesita navegador; si no, la versión de cliente. */
export function perUse<P extends object>(component: Component<P>, Client: ComponentType<any>) {
  const Static = create(component) as ComponentType<any>;
  const Sillar = forwardRef<HTMLElement, SillarProps<P>>((input, ref) => {
    const { children: _, slots: __, ...rest } = input as Record<string, unknown>;
    // Un "onSl…" espera sucesos, y solo los oye la versión de cliente.
    const listens = Object.keys(rest).some((key) => /^onSl[A-Z]/.test(key));
    const needed = listens || behaves(resolve(component, rest, 'sl'));
    return createElement(needed ? Client : Static, { ...(input as object), ref });
  });
  Sillar.displayName = component.name;
  return Sillar;
}
