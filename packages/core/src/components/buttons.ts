/* Common and composite buttons: all derive from Button or IconButton. */
import { define, enhance, extend, use, type Parent, part } from '../component.js';
import { icon } from '../icons.js';
import { h, slot, type Element } from '../node.js';
import { Button, IconButton, type ButtonLike, type Variant } from './actions.js';

const pressedState = (element: Element, pressed: boolean) => {
  element.attrs['aria-pressed'] = pressed ? 'true' : 'false';
  return enhance(element, 'toggle');
};

/** A normal button with a behavior and, if needed, its data. */
const acting = <P>(parent: Parent<P>, behavior: string, data: Record<string, unknown> = {}) => {
  const element = enhance(parent(), behavior);
  Object.assign(element.attrs, data);
  return element;
};

export const ToggleButton = extend(Button, 'ToggleButton', { variant: 'outline' as Variant, pressed: false }, (p, parent) => pressedState(parent(), p.pressed), { children: 'Bold' });

export const FavoriteButton = extend(IconButton, 'FavoriteButton', { label: 'Favorite', icon: 'heart', pressed: false }, (p, parent) => pressedState(parent(), p.pressed), {});

export const CountButton = extend(
  Button,
  'CountButton',
  { variant: 'outline' as Variant, count: 0, max: 99 },
  (p, parent) => {
    const element = parent();
    if (p.count > 0) element.children.push(h('span', { class: 'sl-count' }, p.count > p.max ? `${p.max}+` : p.count));
    return element;
  },
  { children: 'Inbox', props: { count: 3 } },
);

export const ConfirmButton = extend(
  Button,
  'ConfirmButton',
  { variant: 'danger' as Variant, confirmLabel: 'Press again to confirm', timeout: 3000 },
  (p, parent) => {
    const element = acting(parent, 'confirm', { 'data-timeout': p.timeout });
    element.children = [h('span', { 'aria-live': 'polite' }, h('span', { 'data-idle': '' }, slot()), h('span', { 'data-armed': '', hidden: true }, p.confirmLabel))];
    return element;
  },
  { children: 'Delete' },
);

export const SubmitButton = extend(Button, 'SubmitButton', { variant: 'accent' as Variant, type: 'submit' as ButtonLike['type'] }, (_, parent) => acting(parent, 'submitting'), { children: 'Send' });

export const ShareButton = extend(
  Button,
  'ShareButton',
  { variant: 'outline' as Variant, label: 'Share', url: '', heading: '', text: '' },
  (p, parent) => {
    const element = acting(parent, 'share', { 'data-url': p.url || undefined, 'data-title': p.heading || undefined, 'data-text': p.text || undefined });
    element.children = [icon('external', 16), h('span', {}, p.label)];
    return element;
  },
  {},
);

/** It is a link: without JavaScript it goes to "href"; with it, it goes back. */
export const BackButton = extend(
  Button,
  'BackButton',
  { variant: 'ghost' as Variant, href: '/' as string | undefined, label: 'Back' },
  (p, parent) => {
    const element = acting(parent, 'back');
    element.children = [icon('chevronLeft', 16), slot('default', p.label)];
    return element;
  },
  {},
);

export const PrintButton = extend(
  Button,
  'PrintButton',
  { variant: 'outline' as Variant, label: 'Print' },
  (p, parent) => {
    const element = acting(parent, 'print');
    element.children = [slot('default', p.label)];
    return element;
  },
  {},
);

export const FullscreenButton = extend(IconButton, 'FullscreenButton', { label: 'Full screen', icon: 'maximize', target: '' }, (p, parent) => {
  const element = acting(parent, 'fullscreen', { 'data-target': p.target || undefined });
  element.attrs['aria-pressed'] = 'false';
  return element;
}, {});

export const DownloadButton = extend(
  Button,
  'DownloadButton',
  { variant: 'outline' as Variant, href: '#' as string | undefined, filename: '', label: 'Download' },
  (p, parent) => {
    const element = parent();
    element.attrs.download = p.filename;
    element.children = [icon('download', 16), slot('default', p.label)];
    return element;
  },
  {},
);

export const ExternalButton = extend(
  Button,
  'ExternalButton',
  { variant: 'outline' as Variant, href: '#' as string | undefined },
  (_, parent) => {
    const element = parent();
    Object.assign(element.attrs, { target: '_blank', rel: 'noreferrer' });
    element.children.push(icon('external', 14));
    return element;
  },
  { children: 'Documentation' },
);

export const CloseButton = extend(IconButton, 'CloseButton', { label: 'Close', icon: 'x' }, (_, parent) => {
  const element = parent();
  element.attrs['data-dismiss'] = '';
  return element;
}, {});

export interface Choice {
  value: string;
  label: string;
  icon?: string;
}
const choices = [] as Choice[];
const sampleChoices: Choice[] = [{ value: 'list', label: 'List', icon: 'list' }, { value: 'grid', label: 'Grid', icon: 'grid' }];

export const ToggleGroupRoot = part('ToggleGroup', 'ToggleGroupRoot', { label: 'Options' }, (p) => h('div', { class: 'sl-toggle-group', role: 'group', 'aria-label': p.label, 'data-sl': 'choose' }, slot()));
export const ToggleGroupItem = part('ToggleGroup', 'ToggleGroupItem', { value: '', pressed: false, icon: '', size: 'md' as 'sm' | 'md' | 'lg' }, (p) =>
  use(Button, { variant: 'outline', size: p.size, 'data-option': p.value, 'aria-pressed': p.pressed ? 'true' : 'false' }, [p.icon && icon(p.icon, 16), slot()]), { props: { value: 'list' }, children: 'List' });
export const ToggleGroup = define(
  'ToggleGroup',
  { options: choices, value: '', label: 'Options', size: 'md' as 'sm' | 'md' | 'lg' },
  (p) => use(ToggleGroupRoot, { label: p.label }, p.options.map((o) => use(ToggleGroupItem, { value: o.value, pressed: o.value === p.value, icon: o.icon ?? '', size: p.size }, o.label))),
  { props: { options: sampleChoices, value: 'list' } },
);

export const FormActions = define(
  'FormActions',
  { submitLabel: 'Save changes', cancelLabel: 'Cancel', cancelHref: '' },
  (p) => h('div', {}, slot(), use(Button, { variant: 'ghost', href: p.cancelHref || undefined, type: 'reset' }, p.cancelLabel), use(SubmitButton, {}, p.submitLabel)),
  {},
);

/** The single save bar: appears only when something changed. */
export const SaveBar = define(
  'SaveBar',
  { message: 'You have unsaved changes', saveLabel: 'Save changes', discardLabel: 'Discard', busy: false },
  (p) => h('div', { role: 'region', 'aria-label': p.message }, h('p', {}, p.message), h('div', { class: 'sl-actions' },
    use(Button, { variant: 'ghost', type: 'reset' }, p.discardLabel), use(Button, { variant: 'accent', type: 'submit', busy: p.busy }, p.saveLabel))),
  {},
);

export const SocialButtonsRoot = part('SocialButtons', 'SocialButtonsRoot', { label: 'Other ways to sign in' }, (p) => h('div', { class: 'sl-social-buttons', role: 'group', 'aria-label': p.label }, slot()));
export const SocialButton = part('SocialButtons', 'SocialButton', { value: '', href: '', icon: 'external' }, (p) =>
  h(p.href ? 'a' : 'button', { class: 'sl-button', 'data-variant': 'outline', type: p.href ? undefined : 'button', href: p.href || undefined, value: p.href ? undefined : p.value }, icon(p.icon, 16), slot()), { props: { value: 'github', icon: 'code' }, children: 'Continue with GitHub' });
export const SocialButtons = define('SocialButtons', { providers: [] as { id: string; label: string; icon?: string; href?: string }[], text: 'Continue with', label: 'Other ways to sign in' }, (p) =>
  use(SocialButtonsRoot, { label: p.label }, p.providers.map((provider) => use(SocialButton, { value: provider.id, href: provider.href ?? '', icon: provider.icon ?? 'external' }, `${p.text} ${provider.label}`))),
  { props: { providers: [{ id: 'github', label: 'GitHub', icon: 'code' }, { id: 'email', label: 'email', icon: 'mail' }] } });
export const VoteButtons = define('VoteButtons', { score: 0, vote: 0 as -1 | 0 | 1, label: 'Vote', upLabel: 'Vote up', downLabel: 'Vote down' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label }, h('button', { type: 'button', value: 'up', 'aria-pressed': p.vote === 1 ? 'true' : 'false', 'aria-label': p.upLabel }, icon('arrowUp', 16)), h('b', {}, p.score), h('button', { type: 'button', value: 'down', class: 'sl-down', 'aria-pressed': p.vote === -1 ? 'true' : 'false', 'aria-label': p.downLabel }, icon('arrowUp', 16))),
  { props: { score: 42, vote: 1 } });
export const ReactionBarRoot = part('ReactionBar', 'ReactionBarRoot', { label: 'Reactions' }, (p) => h('div', { class: 'sl-reaction-bar', role: 'group', 'aria-label': p.label }, slot()));
export const Reaction = part('ReactionBar', 'Reaction', { value: '', emoji: '', label: '', count: 0, mine: false }, (p) =>
  h('button', { type: 'button', value: p.value, 'aria-pressed': p.mine ? 'true' : 'false', 'aria-label': `${p.label} ${p.count}` }, h('span', { 'aria-hidden': 'true' }, p.emoji), p.count, slot()), { props: { value: 'like', emoji: '👍', label: 'Like', count: 4 }, children: '' });
export const ReactionBar = define('ReactionBar', { reactions: [] as { id: string; emoji: string; label: string; count: number; mine?: boolean }[], label: 'Reactions' }, (p) =>
  use(ReactionBarRoot, { label: p.label }, p.reactions.map((r) => use(Reaction, { value: r.id, emoji: r.emoji, label: r.label, count: r.count, mine: r.mine ?? false }))),
  { props: { reactions: [{ id: 'like', emoji: '👍', label: 'Like', count: 4, mine: true }, { id: 'party', emoji: '🎉', label: 'Party', count: 2 }] } });
export const QuickActionsRoot = part('QuickActions', 'QuickActionsRoot', { label: 'Quick actions' }, (p) => h('div', { class: 'sl-quick-actions', role: 'group', 'aria-label': p.label }, slot()));
export const QuickAction = part('QuickActions', 'QuickAction', { value: '', href: '', icon: 'plus', count: '' as string | number }, (p) =>
  h(p.href ? 'a' : 'button', { type: p.href ? undefined : 'button', href: p.href || undefined, value: p.href ? undefined : p.value }, icon(p.icon, 22), h('span', {}, slot()), p.count !== '' && h('span', { class: 'sl-count' }, String(p.count))), { props: { value: 'new' }, children: 'New' });
export const QuickActions = define('QuickActions', { actions: [] as { id: string; label: string; icon: string; href?: string }[], label: 'Quick actions' }, (p) =>
  use(QuickActionsRoot, { label: p.label }, p.actions.map((a) => use(QuickAction, { value: a.id, href: a.href ?? '', icon: a.icon }, a.label))),
  { props: { actions: [{ id: 'new', label: 'New', icon: 'plus' }, { id: 'upload', label: 'Upload', icon: 'upload' }, { id: 'share', label: 'Share', icon: 'link' }] } });
export const LoadMoreButton = define('LoadMoreButton', { button: 'Load more', busy: false, busyLabel: 'Loading', shown: 0, total: 0 }, (p) =>
  h('div', {}, p.total > 0 && h('small', {}, `${p.shown} / ${p.total}`), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'aria-busy': p.busy ? 'true' : undefined, disabled: p.busy || undefined, $rest: true }, p.busy ? p.busyLabel : p.button)),
  { props: { shown: 20, total: 84 } });
