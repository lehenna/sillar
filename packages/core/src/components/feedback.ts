import { define, use } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';
import { Button, buttonDefaults, pressable } from './actions.js';
import type { Tone } from './data.js';

const close = (label: string) => h('button', { type: 'button', class: 'sl-close', 'data-dismiss': '', 'aria-label': label }, icon('x', 16));
const items = [] as { label: string; href?: string; icon?: string }[];
const sample = [{ label: 'Edit', icon: 'edit' }, { label: 'Docs', href: '/docs', icon: 'file' }];

export const Alert = define('Alert', { tone: 'accent' as Tone, title: '', dismissible: false, closeLabel: 'Close' }, (p) =>
  h('div', { role: p.tone === 'danger' ? 'alert' : 'status', 'data-tone': p.tone, 'data-sl': p.dismissible ? 'dismiss' : undefined }, icon(p.tone === 'danger' || p.tone === 'warning' ? 'alert' : 'info'), h('div', {}, p.title && h('b', {}, p.title), h('div', {}, slot())), p.dismissible && close(p.closeLabel)),
  { props: { title: 'Heads up', dismissible: true }, children: 'Something to know.' });
export const Banner = define('Banner', { tone: 'accent' as Tone, closeLabel: 'Close' }, (p) => h('div', { 'data-tone': p.tone, 'data-sl': 'dismiss' }, h('p', {}, slot()), close(p.closeLabel)), { children: 'New version available.' });
export const SuccessMark = define('SuccessMark', { label: 'Done' }, (p) =>
  h('span', { role: 'img', 'aria-label': p.label }, h('svg', { viewBox: '0 0 52 52', 'aria-hidden': 'true' }, h('circle', { cx: '26', cy: '26', r: '23', pathLength: '1' }), h('path', { d: 'M15 27l7 7 15-15', pathLength: '1' }))));
export const Spinner = define('Spinner', { label: 'Loading', size: '1.5rem' }, (p) => h('span', { role: 'status', 'aria-label': p.label, style: { '--sl-spinner-size': p.size } }), { choices: { size: [] } });
export const LoadingDots = define('LoadingDots', { label: 'Loading' }, (p) => h('span', { role: 'status', 'aria-label': p.label }, h('i', {}), h('i', {}), h('i', {})));
export const LoadingBar = define('LoadingBar', { label: 'Loading' }, (p) => h('div', { role: 'progressbar', 'aria-label': p.label }, h('i', {})));
export const ScrollProgress = define('ScrollProgress', {}, () => h('div', { 'data-sl': 'scroll-progress', 'aria-hidden': 'true' }, h('i', {})));
export const Toaster = define('Toaster', { position: 'bottom' as 'top' | 'bottom' }, (p) => h('div', { 'data-sl': 'toaster', 'data-position': p.position, 'aria-live': 'polite' }));

const windowing = { movable: false, resizable: false, maximizable: false, remember: '', effect: '', moveLabel: 'Move', resizeLabel: 'Resize', maximizeLabel: 'Maximize', openSound: undefined as string | undefined, closeSound: undefined as string | undefined };

const modal = (name: string, side?: string) =>
  define(name, { title: '', open: false, closeLabel: 'Close', ...windowing }, (p, id) => {
    // Los paneles laterales e inferiores están anclados: solo cambian de tamaño.
    const move = p.movable && !side;
    const max = p.maximizable && !side;
    const windowed = move || max || p.resizable;
    const tool = (attr: string, label: string, name: string, extra: Record<string, unknown> = {}) => h('button', { type: 'button', class: 'sl-tool', [attr]: '', 'aria-label': label, ...extra }, icon(name, 16));
    return h('dialog', { id, 'data-sl': windowed ? 'dialog movable' : 'dialog', 'data-side': side, 'data-effect': p.effect || undefined, 'data-remember': p.remember || undefined, 'data-open-sound': p.openSound, 'data-close-sound': p.closeSound, 'aria-labelledby': `${id}-title`, open: p.open || undefined, $rest: true },
      h('div', { class: 'sl-dialog-box' },
        h('header', { 'data-drag': move ? '' : undefined }, h('h2', { id: `${id}-title` }, p.title), h('span', { class: 'sl-tools' }, move && tool('data-move', p.moveLabel, 'move'), max && tool('data-maximize', p.maximizeLabel, 'maximize', { 'aria-pressed': 'false' }), close(p.closeLabel))),
        h('div', {}, slot()),
        region('footer', 'footer')),
      p.resizable && h('button', { type: 'button', class: 'sl-grip', 'data-resize': '', 'aria-label': p.resizeLabel }));
  }, { props: { id: `demo-${name.toLowerCase()}`, title: name, movable: true, resizable: true, maximizable: true }, children: 'Content', slots: { footer: 'Actions' } });

export const Dialog = modal('Dialog');
export const Drawer = modal('Drawer', 'right');
export const Sheet = modal('Sheet', 'bottom');
export const ConfirmDialog = define('ConfirmDialog', { title: 'Are you sure?', confirm: 'Delete', cancel: 'Cancel' }, (p, id) =>
  h('dialog', { id, 'data-sl': 'dialog', 'aria-labelledby': `${id}-title`, $rest: true }, h('form', { method: 'dialog', class: 'sl-dialog-box' }, h('h2', { id: `${id}-title` }, p.title), h('div', {}, slot()), h('footer', {}, use(Button, { variant: 'ghost', type: 'submit', value: 'cancel' }, p.cancel), use(Button, { variant: 'danger', type: 'submit', value: 'confirm' }, p.confirm)))),
  { props: { id: 'demo-confirm' }, children: 'This cannot be undone.' });
export const DialogTrigger = define('DialogTrigger', { ...buttonDefaults, target: '' }, (p) => pressable(p, { 'data-sl': 'open', 'data-target': p.target }, slot()), { props: { target: 'demo-Dialog' }, children: 'Open dialog' });

export const Popover = define('Popover', { label: 'Open' }, (p, id) =>
  h('div', { 'data-sl': 'popover' }, use(Button, { variant: 'outline', popovertarget: `${id}-panel` }, p.label), h('div', { id: `${id}-panel`, popover: 'auto', class: 'sl-panel' }, slot())),
  { props: { id: 'pop' }, children: 'Panel content' });
export const DropdownMenu = define('DropdownMenu', { label: 'Menu', items }, (p, id) =>
  h('div', { 'data-sl': 'popover menu' }, use(Button, { variant: 'outline', popovertarget: `${id}-menu` }, [p.label, icon('chevronDown', 16)]), h('div', { id: `${id}-menu`, popover: 'auto', role: 'menu', class: 'sl-menu' }, p.items.map((i) => h(i.href ? 'a' : 'button', { role: 'menuitem', href: i.href, type: i.href ? undefined : 'button', 'data-item': i.label }, i.icon && icon(i.icon, 16), i.label)), slot())),
  { props: { id: 'menu', items: sample } });
export const ContextMenu = define('ContextMenu', { items }, (p, id) =>
  h('div', { 'data-sl': 'context-menu menu' }, h('div', {}, slot()), h('div', { id: `${id}-menu`, popover: 'auto', role: 'menu', class: 'sl-menu' }, p.items.map((i) => h('button', { type: 'button', role: 'menuitem', 'data-item': i.label }, i.icon && icon(i.icon, 16), i.label)))),
  { props: { id: 'ctx', items: sample }, children: 'Right click me' });
export const Tooltip = define('Tooltip', { text: '' }, (p, id) => h('span', {}, h('span', { 'aria-describedby': id, tabindex: '0' }, slot()), h('span', { role: 'tooltip', id }, p.text)), { props: { id: 'tip', text: 'More information' }, children: 'Hover me' });
export const HoverCard = define('HoverCard', {}, () => h('span', {}, h('span', { tabindex: '0' }, slot()), region('card', 'span', { class: 'sl-panel' })), { children: '@ada', slots: { card: 'Ada Lovelace' } });
export const CommandPalette = define('CommandPalette', { items, placeholder: 'Type a command', shortcut: 'k' }, (p, id) =>
  h('dialog', { id, 'data-sl': 'dialog command', 'data-shortcut': p.shortcut, 'aria-label': p.placeholder, $rest: true }, h('div', { class: 'sl-dialog-box' }, h('input', { class: 'sl-control', type: 'search', placeholder: p.placeholder, 'aria-label': p.placeholder }), h('ul', { role: 'listbox' }, p.items.map((i) => h('li', {}, h(i.href ? 'a' : 'button', { href: i.href, type: i.href ? undefined : 'button', 'data-item': i.label }, i.label)))))),
  { props: { id: 'demo-command', items: sample } });

export const Callout = define('Callout', { tone: 'accent', title: '', icon: 'info' }, (p) =>
  h('aside', { 'data-tone': p.tone }, icon(p.icon, 18), h('div', {}, p.title && h('b', {}, p.title), h('div', {}, slot()))),
  { props: { title: 'Good to know' }, children: 'Themes travel as one file.' });
export const Result = define('Result', { tone: 'success', title: '', text: '', icon: 'check' }, (p) =>
  h('div', { 'data-tone': p.tone }, h('i', {}, icon(p.icon, 28)), h('h2', {}, p.title), p.text && h('p', {}, p.text), region('actions', 'div', { class: 'sl-actions' })),
  { props: { title: 'All done', text: 'Your changes are live.' }, slots: { actions: 'Continue' } });
export const UploadProgress = define('UploadProgress', { name: '', value: 0, label: 'Uploading' }, (p) =>
  h('div', {}, icon('upload', 18), h('div', {}, h('span', {}, p.name), h('div', { class: 'sl-bar', role: 'progressbar', 'aria-label': `${p.label} ${p.name}`, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': p.value, style: { '--sl-value': p.value } }, h('i', {}))), h('b', {}, `${p.value}%`)),
  { props: { name: 'photo.png', value: 64 } });
export const TypingIndicator = define('TypingIndicator', { label: 'Typing' }, (p) => h('span', { role: 'status', 'aria-label': p.label }, h('i', {}), h('i', {}), h('i', {})));
export const ConsentNotice = define('ConsentNotice', { title: 'Your privacy', acceptLabel: 'Accept', declineLabel: 'Only necessary' }, (p) =>
  h('section', { 'aria-label': p.title, 'data-sl': 'dismiss' }, h('div', {}, h('b', {}, p.title), h('p', {}, slot())), h('div', { class: 'sl-actions' }, h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'data-size': 'sm', 'data-dismiss': '', value: 'necessary' }, p.declineLabel), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'accent', 'data-size': 'sm', 'data-dismiss': '', value: 'all' }, p.acceptLabel))),
  { children: 'We use cookies to keep you signed in.' });
export const NotificationList = define('NotificationList', { items: [] as { title: string; text?: string; time?: string; unread?: boolean }[], label: 'Notifications', unreadLabel: 'Unread' }, (p) =>
  h('ul', { 'aria-label': p.label }, p.items.map((i) => h('li', { 'data-unread': i.unread ? 'true' : undefined }, i.unread ? h('i', { role: 'img', 'aria-label': p.unreadLabel }) : h('i', { 'aria-hidden': 'true' }), h('div', {}, h('b', {}, i.title), i.text && h('span', {}, i.text)), i.time && h('time', {}, i.time)))),
  { props: { items: [{ title: 'Build passed', text: 'main is green.', time: '2 m', unread: true }, { title: 'New comment', time: '1 h' }] } });

export const ErrorPage = define('ErrorPage', { code: '404', title: 'Page not found', text: '' }, (p) =>
  h('div', {}, h('b', { 'aria-hidden': 'true' }, p.code), h('h1', {}, p.title), p.text && h('p', {}, p.text), region('actions', 'div', { class: 'sl-actions' })),
  { props: { text: 'It may have moved.' } });
export const SaveStatus = define('SaveStatus', { state: 'saved' as 'saving' | 'saved' | 'failed', savingLabel: 'Saving', savedLabel: 'Saved', failedLabel: 'Not saved' }, (p) =>
  h('span', { role: 'status', 'data-state': p.state }, icon({ saving: 'refresh', saved: 'check', failed: 'alert' }[p.state], 14), { saving: p.savingLabel, saved: p.savedLabel, failed: p.failedLabel }[p.state]),
  { choices: { state: ['saving', 'saved', 'failed'] } });
export const UndoBar = define('UndoBar', { text: '', undoLabel: 'Undo', closeLabel: 'Close' }, (p) =>
  h('div', { role: 'status', 'data-sl': 'dismiss' }, h('span', {}, p.text), h('button', { type: 'button', value: 'undo', 'data-dismiss': '' }, p.undoLabel), h('button', { type: 'button', value: 'close', 'data-dismiss': '', 'aria-label': p.closeLabel }, icon('x', 14))),
  { props: { text: 'File moved to trash' } });
export const PermissionPrompt = define('PermissionPrompt', { title: '', text: '', icon: 'bell', allowLabel: 'Allow', denyLabel: 'Not now' }, (p) =>
  h('section', { 'aria-label': p.title, 'data-sl': 'dismiss' }, h('i', {}, icon(p.icon, 22)), h('div', {}, h('b', {}, p.title), p.text && h('p', {}, p.text), h('div', { class: 'sl-actions' }, h('button', { type: 'button', class: 'sl-button', 'data-variant': 'accent', 'data-size': 'sm', value: 'allow', 'data-dismiss': '' }, p.allowLabel), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'ghost', 'data-size': 'sm', value: 'deny', 'data-dismiss': '' }, p.denyLabel)))),
  { props: { title: 'Turn on notifications', text: 'Know when a build ends.' } });
