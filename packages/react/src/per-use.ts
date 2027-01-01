/* No "use client": runs on the server, where one can look at what came out before asking for JavaScript. */
import { isSlot, resolve, type Child, type Component } from '@sillarui/core';
import { createElement, forwardRef, type ComponentType } from 'react';
import { create } from './static.js';
import type { SillarProps } from './tree.js';

/** Whether some part of this tree asks for a behavior. */
function behaves(node: Child): boolean {
  if (Array.isArray(node)) return node.some(behaves);
  if (!node || typeof node !== 'object') return false;
  if (isSlot(node)) return behaves(node.fallback) || behaves(node.wrap);
  return Boolean(node.attrs['data-sl']) || behaves(node.children);
}

/** HTML only if this use needs no browser; otherwise the client version. */
export function perUse<P extends object>(component: Component<P>, Client: ComponentType<any>) {
  const Static = create(component) as ComponentType<any>;
  const Sillar = forwardRef<HTMLElement, SillarProps<P>>((input, ref) => {
    const { children: _, slots: __, ...rest } = input as Record<string, unknown>;
    // An "onSl…" expects events, and only the client version hears them.
    const listens = Object.keys(rest).some((key) => /^onSl[A-Z]/.test(key));
    const needed = listens || behaves(resolve(component, rest, 'sl'));
    return createElement(needed ? Client : Static, { ...(input as object), ref });
  });
  Sillar.displayName = component.name;
  return Sillar;
}
