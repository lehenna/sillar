/*
 * The values each option accepts. They are keyed by property name, because they
 * repeat across components; one that differs declares it in its example.
 */
import type { Component } from './component.js';

const shared: Record<string, readonly (string | number)[]> = {
  variant: ['solid', 'accent', 'outline', 'ghost', 'danger'],
  size: ['sm', 'md', 'lg'],
  tone: ['neutral', 'accent', 'success', 'warning', 'danger'],
  gap: ['none', 'xs', 'sm', 'md', 'lg', 'xl'],
  justify: ['start', 'center', 'between', 'end'],
  align: ['start', 'center'],
  side: ['left', 'right'],
  position: ['top', 'bottom'],
  placement: ['top', 'bottom', 'left', 'right'],
  collapse: ['sm', 'md', 'lg'],
  level: [1, 2, 3, 4, 5, 6],
  type: ['button', 'submit', 'reset'],
};

/** The closed-list options of a component, with their values. */
export function choicesOf<P extends object>(component: Component<P>): Record<string, readonly (string | number)[]> {
  return Object.fromEntries(
    Object.keys(component.defaults).flatMap((prop) => {
      const values = component.example.choices?.[prop] ?? shared[prop];
      // An empty list says the value is free here.
      return values?.length ? [[prop, values]] : [];
    }),
  );
}
