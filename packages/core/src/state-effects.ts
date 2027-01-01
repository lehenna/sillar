/*
 * The effects a theme can choose for hover, press and focus. Each one
 * is values for the variables the pieces read: no browser code needed
 * and no markup touched.
 */
type Vars = Record<string, string>;

const mix = (percent: number) => `color-mix(in srgb, var(--sl-color-accent) ${percent}%, transparent)`;
const still = (names: string[]) => Object.fromEntries(names.map((name) => [name, 'none']));

export const stateEffects = {
  hover: {
    none: {},
    lift: { 'hover-translate': '0 calc(var(--sl-lift, 4px) * -1)', 'hover-shadow': 'var(--sl-shadow)' },
    grow: { 'hover-scale': 'var(--sl-scale, 1.05)' },
    shrink: { 'hover-scale': 'var(--sl-scale, 0.96)' },
    tilt: { 'hover-rotate': 'var(--sl-tilt, -2deg)' },
    glow: { 'hover-shadow': `0 0 var(--sl-glow, 2rem) -0.25rem ${mix(70)}` },
    bright: { 'hover-filter': 'brightness(1.12)' },
    border: { 'hover-border': 'var(--sl-color-accent)' },
    tint: { 'hover-background': mix(18) },
    wiggle: { 'hover-animation': 'sl-do-wiggle 0.6s ease-in-out' },
    jelly: { 'hover-animation': 'sl-do-jelly 0.7s ease-in-out' },
    bounce: { 'hover-animation': 'sl-do-bounce 0.7s ease-in-out' },
  },
  press: {
    none: {},
    squish: { 'press-scale': '1.06 0.9' },
    sink: { 'press-translate': '0 3px' },
    shrink: { 'press-scale': '0.92' },
    grow: { 'press-scale': '1.08' },
  },
  focus: {
    ring: { 'focus-width': '2px', 'focus-style': 'solid', 'focus-offset': '2px' },
    thick: { 'focus-width': '4px', 'focus-style': 'solid', 'focus-offset': '2px' },
    dashed: { 'focus-width': '2px', 'focus-style': 'dashed', 'focus-offset': '3px' },
    halo: { 'focus-shadow': `0 0 0 4px ${mix(35)}` },
  },
  // What is always on. Empty turns on the spinning border (see motion.css).
  always: {
    none: { ring: 'initial' },
    neon: { ring: ' ' },
    beam: { ring: ' ', 'ring-glow': '0px' },
  },
} satisfies Record<string, Record<string, Vars>>;

export type StateName = keyof typeof stateEffects;

/** Which effect each state wants; on hover they can be combined: "lift glow". */
export type Effects = Partial<Record<StateName, string>>;

// Choosing an effect replaces the one the piece ships with, it does not add to it.
const base: Record<StateName, Vars> = {
  hover: {
    ...still(['hover-translate', 'hover-scale', 'hover-rotate', 'hover-transform', 'hover-filter', 'hover-animation']),
    'state-transition': 'color 0.2s, background-color 0.2s, border-color 0.2s, box-shadow 0.3s, filter 0.3s, transform 0.3s var(--sl-ease), translate 0.3s var(--sl-ease), scale 0.3s var(--sl-ease), rotate 0.3s var(--sl-ease)',
  },
  press: { 'press-transform': 'none' },
  focus: {},
  always: {},
};

const choices = (state: StateName, value: string) => (state === 'hover' ? value.trim().split(/\s+/) : [value]);
const table = (state: StateName) => stateEffects[state] as Record<string, Vars>;

/** What is wrong in a choice of effects. */
export function checkEffects(where: string, effects: unknown): string[] {
  if (effects === undefined) return [];
  if (typeof effects !== 'object' || effects === null || Array.isArray(effects)) return [`${where}: must be an object`];
  return Object.entries(effects).flatMap(([state, value]) => {
    if (!Object.hasOwn(stateEffects, state)) return [`${where}.${state}: unknown state`];
    const known = typeof value === 'string' && choices(state as StateName, value).every((name) => Object.hasOwn(table(state as StateName), name));
    return known ? [] : [`${where}.${state}: unknown effect`];
  });
}

/** The variables (without "--sl-") of an already checked choice. */
export function effectVars(effects: Effects = {}): Vars {
  return Object.assign(
    {},
    ...Object.entries(effects).flatMap(([state, value]) => [base[state as StateName], ...choices(state as StateName, value).map((name) => table(state as StateName)[name])]),
  );
}
