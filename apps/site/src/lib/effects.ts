import type { Effects, StateName } from '@sillarui/core';

/** La elección con un estado cambiado; sin ninguno, nada que guardar. "" es lo que trae la pieza. */
export function withEffect(effects: Effects | undefined, state: StateName, name: string): Effects | undefined {
  const next: Effects = { ...effects, [state]: name };
  if (!name) delete next[state];
  return Object.keys(next).length ? next : undefined;
}
