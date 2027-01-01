import type { Effects, StateName } from '@sillarui/core';

/** The choice with one state changed; with none, nothing to save. "" is what the piece ships with. */
export function withEffect(effects: Effects | undefined, state: StateName, name: string): Effects | undefined {
  const next: Effects = { ...effects, [state]: name };
  if (!name) delete next[state];
  return Object.keys(next).length ? next : undefined;
}
