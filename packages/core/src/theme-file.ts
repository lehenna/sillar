/*
 * The theme file (sillarui.theme.json) and its compilation to CSS. Pure: used
 * alike by the site in the browser and by the command line.
 */
import { extend, kebab, type Component } from './component.js';
import { registry } from './registry.js';
import { checkEffects, effectVars, type Effects } from './state-effects.js';

export const colorTokens = ['bg', 'surface', 'surface-2', 'text', 'muted', 'border', 'accent', 'on-accent', 'primary', 'primary-hover', 'on-primary', 'success', 'warning', 'danger', 'on-danger', 'code-bg', 'code-text'].map((name) => `color-${name}`);
export const shapeTokens = ['font', 'font-display', 'font-mono', 'font-signature', 'radius', 'radius-sm', 'radius-control', 'space', 'ease', 'fast', 'slow', 'shadow'];

export type Tokens = Record<string, string>;

export interface ThemeFile {
  tokens?: { light?: Tokens; dark?: Tokens; shape?: Tokens };
  /** Hover, press and focus of all pieces. */
  effects?: Effects;
  components?: Record<string, { vars?: Tokens; effects?: Effects; defaults?: Record<string, string | number | boolean> }>;
  options?: { sounds?: boolean; ripple?: boolean; soundPack?: string };
}

const NAME = /^[a-z0-9-]+$/;
// A theme may come from a foreign address: nothing that closes the rule or loads something from outside.
const UNSAFE = /[;{}<>\\@]|\/\*|url\s*\(|image-set|expression\s*\(/i;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

function checkValues(where: string, values: unknown, allowed?: string[]): string[] {
  if (values === undefined) return [];
  if (!isRecord(values)) return [`${where}: must be an object`];
  return Object.entries(values).flatMap(([name, value]) => {
    if (!NAME.test(name) || (allowed && !allowed.includes(name))) return [`${where}.${name}: unknown name`];
    if (typeof value !== 'string' || value === '' || value.length > 200 || UNSAFE.test(value)) return [`${where}.${name}: invalid value`];
    return [];
  });
}

const componentNamed = (name: string) => registry.find((component) => kebab(component.name) === name);

/** Defaults are only valid for components and options that exist. */
function checkDefaults(name: string, values: unknown): string[] {
  if (values === undefined) return [];
  const component = componentNamed(name);
  if (!component || !isRecord(values)) return [`components.${name}.defaults: unknown component`];
  return Object.entries(values).flatMap(([prop, value]) => {
    if (!Object.hasOwn(component.defaults as object, prop)) return [`components.${name}.defaults.${prop}: unknown option`];
    return ['string', 'number', 'boolean'].includes(typeof value) ? [] : [`components.${name}.defaults.${prop}: invalid value`];
  });
}

/** What is wrong in a theme; empty if it can be compiled. */
export function checkTheme(theme: unknown): string[] {
  if (!isRecord(theme)) return ['the theme must be an object'];
  const { tokens = {}, components = {}, options = {}, effects, ...unknown } = theme as ThemeFile & Record<string, unknown>;
  if (!isRecord(tokens) || !isRecord(components) || !isRecord(options)) return ['tokens, components and options must be objects'];
  return [
    ...Object.keys(unknown).map((key) => `${key}: unknown section`),
    ...checkEffects('effects', effects),
    ...Object.keys(tokens).filter((key) => !['light', 'dark', 'shape'].includes(key)).map((key) => `tokens.${key}: unknown section`),
    ...checkValues('tokens.light', tokens.light, colorTokens),
    ...checkValues('tokens.dark', tokens.dark, colorTokens),
    ...checkValues('tokens.shape', tokens.shape, shapeTokens),
    ...Object.entries(components).flatMap(([name, entry]) => {
      if (!NAME.test(name) || !isRecord(entry)) return [`components.${name}: invalid component`];
      return [...checkValues(`components.${name}.vars`, entry.vars), ...checkEffects(`components.${name}.effects`, entry.effects), ...checkDefaults(name, entry.defaults)];
    }),
    ...Object.entries(options).flatMap(([name, value]) => {
      if (name === 'soundPack') return typeof value === 'string' && NAME.test(value) ? [] : ['options.soundPack: invalid value'];
      if (name === 'sounds' || name === 'ripple') return typeof value === 'boolean' ? [] : [`options.${name}: must be true or false`];
      return [`options.${name}: unknown option`];
    }),
  ];
}

function assertValid(theme: ThemeFile) {
  const problems = checkTheme(theme);
  if (problems.length) throw new Error(`Invalid theme:\n${problems.join('\n')}`);
}

const rule = (selector: string, values: Tokens | undefined, prefix: string) => {
  const lines = Object.entries(values ?? {}).map(([name, value]) => `  ${prefix}${name}: ${value};`);
  return lines.length ? `${selector} {\n${lines.join('\n')}\n}\n` : '';
};

/** Unlayered CSS: beats the library. Import it after its styles. */
export function compileTheme(theme: ThemeFile): string {
  assertValid(theme);
  const { tokens = {}, components = {}, effects } = theme;
  return [
    rule(':root', tokens.shape, '--sl-'),
    // Light values must not override dark ones that were not changed.
    rule(":root:not([data-theme='dark'])", tokens.light, '--sl-'),
    rule(":root[data-theme='dark']", tokens.dark, '--sl-'),
    // Global values go on each piece, so colors follow its "data-accent".
    rule("[class*='sl-']", effectVars(effects), '--sl-all-'),
    // Hand-written variables override those of the chosen effect.
    ...Object.entries(components).map(([name, entry]) => rule(`.sl-${name}`, { ...effectVars(entry.effects), ...entry.vars }, '--sl-')),
  ].join('');
}

/** The code that sets the options; empty if the theme changes none. */
export function themeSetup(theme: ThemeFile): string {
  assertValid(theme);
  const { sounds, ripple, soundPack } = theme.options ?? {};
  const config = [sounds !== undefined && `sounds: ${sounds}`, ripple !== undefined && `ripple: ${ripple}`].filter(Boolean);
  const names = [config.length && 'configureFeedback', soundPack && 'useSoundPack'].filter(Boolean);
  if (!names.length) return '';
  const calls = [config.length && `configureFeedback({ ${config.join(', ')} });`, soundPack && `useSoundPack('${soundPack}');`].filter(Boolean);
  return `import { ${names.join(', ')} } from '@sillarui/core';\n\n${calls.join('\n')}\n`;
}

const withDefaults = (theme: ThemeFile) =>
  Object.entries(theme.components ?? {}).flatMap(([name, { defaults }]) => (defaults && Object.keys(defaults).length ? [{ base: componentNamed(name)!, defaults }] : []));

/** The components with the theme's values, to use instead of the originals. */
export function themedComponents(theme: ThemeFile): Record<string, Component> {
  assertValid(theme);
  return Object.fromEntries(withDefaults(theme).map(({ base, defaults }) => [base.name, extend(base, base.name, defaults as object) as unknown as Component]));
}

/** The module that declares those components; empty if the theme changes none. */
export function themeModule(theme: ThemeFile): string {
  assertValid(theme);
  const list = withDefaults(theme);
  if (!list.length) return '';
  const imports = list.map(({ base }) => `${base.name} as Base${base.name}`).join(', ');
  const lines = list.map(({ base, defaults }) => `export const ${base.name} = extend(Base${base.name}, '${base.name}', ${JSON.stringify(defaults)});`);
  return `import { extend, ${imports} } from '@sillarui/core';\n\n${lines.join('\n')}\n`;
}

/** The theme in a single word, for an address or a command. */
export function encodeTheme(theme: ThemeFile): string {
  const bytes = new TextEncoder().encode(JSON.stringify(theme));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeTheme(code: string): ThemeFile {
  const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const theme = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))) as ThemeFile;
  assertValid(theme);
  return theme;
}

const channel = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => channel(parseInt(hex.slice(at, at + 2), 16) / 255)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast between two #rrggbb colors; undefined if it cannot be known. */
export function contrast(first: string, second: string): number | undefined {
  if (![first, second].every((color) => /^#[0-9a-f]{6}$/i.test(color))) return undefined;
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}
