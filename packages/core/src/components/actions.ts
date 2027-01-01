import { define, use, part } from '../component.js';
import { icon } from '../icons.js';
import { h, slot, type Child, type Element } from '../node.js';

export type Variant = 'solid' | 'accent' | 'outline' | 'ghost' | 'danger' | (string & {});
export type Size = 'sm' | 'md' | 'lg' | (string & {});

export interface ButtonLike {
  variant: Variant;
  size: Size;
  busy: boolean;
  disabled: boolean;
  href: string | undefined;
  type: 'button' | 'submit' | 'reset';
}

export const buttonDefaults: ButtonLike = { variant: 'solid', size: 'md', busy: false, disabled: false, href: undefined, type: 'button' };

/** Base of everything that can be pressed. */
export function pressable(p: ButtonLike, attrs: Record<string, unknown>, ...children: Child[]): Element {
  const off = p.disabled || p.busy;
  const shared = { 'data-variant': p.variant, 'data-size': p.size, 'aria-busy': p.busy ? 'true' : undefined, $rest: true, ...attrs };
  const content = [p.busy && h('span', { class: 'sl-spinner', 'aria-hidden': 'true' }), ...children];
  if (p.href === undefined) return h('button', { type: p.type, disabled: off || undefined, ...shared }, ...content);
  // A link cannot be disabled: its destination is removed.
  return h('a', { href: off ? undefined : p.href, 'aria-disabled': off ? 'true' : undefined, ...shared }, ...content);
}

export const Button = define('Button', { ...buttonDefaults, icon: '', iconEnd: '' }, (p) => pressable(p, {}, p.icon && icon(p.icon, 16), slot(), p.iconEnd && icon(p.iconEnd, 16)), { children: 'Save', props: { icon: 'save' } });
export const IconButton = define('IconButton', { ...buttonDefaults, variant: 'ghost' as Variant, label: '', icon: 'plus' }, (p) => pressable(p, { 'aria-label': p.label, 'data-tip': p.label }, slot('default', icon(p.icon))), {
  props: { label: 'Add' },
});
export const ButtonGroup = define('ButtonGroup', { label: '' }, (p) => h('div', { role: 'group', 'aria-label': p.label || undefined }, slot()), { children: 'Day · Week · Month' });
export const Fab = define('Fab', { ...buttonDefaults, variant: 'accent' as Variant, label: '', icon: 'plus' }, (p) => pressable(p, { 'aria-label': p.label }, icon(p.icon, 22)), { props: { label: 'Create' } });
export const CopyButton = define('CopyButton', { ...buttonDefaults, variant: 'outline' as Variant, text: '', label: 'Copy' }, (p) => pressable(p, { 'data-sl': 'copy', 'data-text': p.text }, icon('copy', 16), h('span', {}, p.label)), {
  props: { text: 'pnpm add @sillarui/react' },
});
export const ThemeToggle = define('ThemeToggle', { ...buttonDefaults, variant: 'ghost' as Variant, label: 'Toggle theme' }, (p) => pressable(p, { 'data-sl': 'theme', 'aria-label': p.label, 'data-tip': p.label }, slot('default', icon('sun'))));
export const BackToTop = define('BackToTop', { label: 'Back to top' }, (p) =>
  h(
    'button',
    { type: 'button', 'aria-label': p.label, 'data-sl': 'back-to-top', $rest: true },
    h('svg', { class: 'sl-ring', viewBox: '0 0 48 48', 'aria-hidden': 'true' }, h('circle', { cx: '24', cy: '24', r: '20' }), h('circle', { cx: '24', cy: '24', r: '20', pathLength: '100' })),
    icon('arrowUp', 16),
  ),
);
/** The main button receives the loose attributes of whoever uses the group. */
function main({ variant, size, busy, disabled, href, type }: ButtonLike) {
  const element = use(Button, { variant, size, busy, disabled, href, type }, slot());
  element.attrs.$rest = true;
  return element;
}
export const SplitButton = define('SplitButton', { ...buttonDefaults, label: 'More options', placement: 'bottom' as 'top' | 'bottom' | 'left' | 'right' }, (p, id) =>
  h('div', { 'data-sl': 'popover', 'data-placement': p.placement }, main(p), use(Button, { variant: p.variant, size: p.size, disabled: p.disabled || p.busy, popovertarget: `${id}-menu`, 'aria-label': p.label }, icon('chevronDown', 16)), h('div', { popover: 'auto', id: `${id}-menu`, class: 'sl-menu' }, slot('menu'))),
  { props: { id: 'split' }, children: 'Publish', slots: { menu: 'Schedule' } },
);
export const Chip = define('Chip', { selected: false }, (p) => h('button', { type: 'button', 'aria-pressed': p.selected ? 'true' : 'false', 'data-sl': 'toggle', $rest: true }, slot()), { children: 'Filter' });
export const SkipLink = define('SkipLink', { href: '#main', label: 'Skip to content' }, (p) => h('a', { href: p.href }, slot('default', p.label)));
/** An icon from the library set, for what you assemble yourself. */
export const Icon = part('Button', 'Icon', { name: 'star', pixels: 16 }, (p) => icon(p.name, p.pixels), { children: '' });
