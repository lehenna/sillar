/* Botones comunes y compuestos: todos salen de Button o IconButton. */
import { define, enhance, extend, use, type Parent } from '../component.js';
import { icon } from '../icons.js';
import { h, slot, type Element } from '../node.js';
import { Button, IconButton, type ButtonLike, type Variant } from './actions.js';

const pressedState = (element: Element, pressed: boolean) => {
  element.attrs['aria-pressed'] = pressed ? 'true' : 'false';
  return enhance(element, 'toggle');
};

/** Un botón normal con un comportamiento y, si hace falta, sus datos. */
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

/** Es un enlace: sin JavaScript va a "href"; con él, vuelve atrás. */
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

export const ToggleGroup = define(
  'ToggleGroup',
  { options: choices, value: '', label: 'Options', size: 'md' as 'sm' | 'md' | 'lg' },
  (p) =>
    h('div', { role: 'group', 'aria-label': p.label, 'data-sl': 'choose' }, p.options.map((o) =>
      use(Button, { variant: 'outline', size: p.size, 'data-option': o.value, 'aria-pressed': o.value === p.value ? 'true' : 'false' }, [o.icon && icon(o.icon, 16), o.label]))),
  { props: { options: sampleChoices, value: 'list' } },
);

export const FormActions = define(
  'FormActions',
  { submitLabel: 'Save changes', cancelLabel: 'Cancel', cancelHref: '' },
  (p) => h('div', {}, slot(), use(Button, { variant: 'ghost', href: p.cancelHref || undefined, type: 'reset' }, p.cancelLabel), use(SubmitButton, {}, p.submitLabel)),
  {},
);

/** La barra única de guardado: aparece solo cuando algo cambió. */
export const SaveBar = define(
  'SaveBar',
  { message: 'You have unsaved changes', saveLabel: 'Save changes', discardLabel: 'Discard', busy: false },
  (p) => h('div', { role: 'region', 'aria-label': p.message }, h('p', {}, p.message), h('div', { class: 'sl-actions' },
    use(Button, { variant: 'ghost', type: 'reset' }, p.discardLabel), use(Button, { variant: 'accent', type: 'submit', busy: p.busy }, p.saveLabel))),
  {},
);

export const SocialButtons = define('SocialButtons', { providers: [] as { id: string; label: string; icon?: string; href?: string }[], text: 'Continue with', label: 'Other ways to sign in' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label }, p.providers.map((provider) => h(provider.href ? 'a' : 'button', { class: 'sl-button', 'data-variant': 'outline', type: provider.href ? undefined : 'button', href: provider.href, value: provider.href ? undefined : provider.id }, icon(provider.icon ?? 'external', 16), `${p.text} ${provider.label}`))),
  { props: { providers: [{ id: 'github', label: 'GitHub', icon: 'code' }, { id: 'email', label: 'email', icon: 'mail' }] } });
export const VoteButtons = define('VoteButtons', { score: 0, vote: 0 as -1 | 0 | 1, label: 'Vote', upLabel: 'Vote up', downLabel: 'Vote down' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label }, h('button', { type: 'button', value: 'up', 'aria-pressed': p.vote === 1 ? 'true' : 'false', 'aria-label': p.upLabel }, icon('arrowUp', 16)), h('b', {}, p.score), h('button', { type: 'button', value: 'down', class: 'sl-down', 'aria-pressed': p.vote === -1 ? 'true' : 'false', 'aria-label': p.downLabel }, icon('arrowUp', 16))),
  { props: { score: 42, vote: 1 } });
export const ReactionBar = define('ReactionBar', { reactions: [] as { id: string; emoji: string; label: string; count: number; mine?: boolean }[], label: 'Reactions' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label }, p.reactions.map((r) => h('button', { type: 'button', value: r.id, 'aria-pressed': r.mine ? 'true' : 'false', 'aria-label': `${r.label} ${r.count}` }, h('span', { 'aria-hidden': 'true' }, r.emoji), r.count))),
  { props: { reactions: [{ id: 'like', emoji: '👍', label: 'Like', count: 4, mine: true }, { id: 'party', emoji: '🎉', label: 'Party', count: 2 }] } });
export const QuickActions = define('QuickActions', { actions: [] as { id: string; label: string; icon: string; href?: string }[], label: 'Quick actions' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label }, p.actions.map((a) => h(a.href ? 'a' : 'button', { type: a.href ? undefined : 'button', href: a.href, value: a.href ? undefined : a.id }, icon(a.icon, 22), h('span', {}, a.label)))),
  { props: { actions: [{ id: 'new', label: 'New', icon: 'plus' }, { id: 'upload', label: 'Upload', icon: 'upload' }, { id: 'share', label: 'Share', icon: 'link' }] } });
export const LoadMoreButton = define('LoadMoreButton', { button: 'Load more', busy: false, busyLabel: 'Loading', shown: 0, total: 0 }, (p) =>
  h('div', {}, p.total > 0 && h('small', {}, `${p.shown} / ${p.total}`), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'aria-busy': p.busy ? 'true' : undefined, disabled: p.busy || undefined, $rest: true }, p.busy ? p.busyLabel : p.button)),
  { props: { shown: 20, total: 84 } });
