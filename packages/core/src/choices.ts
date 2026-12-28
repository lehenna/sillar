/*
 * Los valores que admite cada opción. Van por nombre de propiedad, porque se
 * repiten entre componentes; el que difiera lo declara en su ejemplo.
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

/** Las opciones con lista cerrada de un componente, con sus valores. */
export function choicesOf<P extends object>(component: Component<P>): Record<string, readonly (string | number)[]> {
  return Object.fromEntries(
    Object.keys(component.defaults).flatMap((prop) => {
      const values = component.example.choices?.[prop] ?? shared[prop];
      // Una lista vacía dice que aquí el valor es libre.
      return values?.length ? [[prop, values]] : [];
    }),
  );
}
