import { define, part, use } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';
import { Button, buttonDefaults, pressable, type Variant } from './actions.js';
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
export const Toaster = define('Toaster', { position: 'bottom' as 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }, (p) => h('div', { 'data-sl': 'toaster', 'data-position': p.position, 'aria-live': 'polite' }),
  { choices: { position: ['top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right'] } });

const windowing = { movable: false, resizable: false, maximizable: false, remember: '', effect: '', moveLabel: 'Move', resizeLabel: 'Resize', maximizeLabel: 'Maximize', openSound: undefined as string | undefined, closeSound: undefined as string | undefined };

type Side = 'left' | 'right' | 'top' | 'bottom';
type Size = 'sm' | 'md' | 'lg';

/* The pieces of a window. "side" anchors it to an edge: it is a drawer or a sheet. */
const panelName = (side: string) => {
  if (side === 'left' || side === 'right') return 'sl-drawer';
  return side ? 'sl-sheet' : 'sl-dialog';
};
export const DialogContent = define('DialogContent', { side: '' as Side | '', size: 'md' as Size, ...windowing, open: false }, (p) => {
  // Anchored panels neither move nor maximize: they only change size.
  const windowed = p.resizable || (!p.side && (p.movable || p.maximizable));
  return h('dialog', { class: panelName(p.side), 'data-sl': windowed ? 'dialog movable' : 'dialog', 'data-side': p.side || undefined, 'data-size': p.size === 'md' ? undefined : p.size, 'data-effect': p.effect || undefined, 'data-remember': p.remember || undefined, 'data-open-sound': p.openSound, 'data-close-sound': p.closeSound, open: p.open || undefined, $rest: true },
    h('div', { class: 'sl-dialog-box' }, slot()),
    p.resizable && h('button', { type: 'button', class: 'sl-grip', 'data-resize': '', 'aria-label': p.resizeLabel }));
}, { part: 'Dialog', props: { id: 'demo-content' }, children: 'Content', choices: { side: ['', 'left', 'right', 'top', 'bottom'] } });
export const DialogHeader = define('DialogHeader', { draggable: false }, (p) => h('header', { 'data-drag': p.draggable ? '' : undefined }, slot()), { part: 'Dialog', children: 'Header' });
export const DialogTitle = define('DialogTitle', { icon: '' }, (p) => h('h2', {}, p.icon && icon(p.icon, 20), slot()), { part: 'Dialog', props: { icon: 'bell' }, children: 'Title' });
export const DialogDescription = define('DialogDescription', {}, () => h('p', {}, slot()), { part: 'Dialog', children: 'What this window is for.' });
export const DialogBody = define('DialogBody', {}, () => h('div', {}, slot()), { part: 'Dialog', children: 'Content' });
export const DialogFooter = define('DialogFooter', {}, () => h('footer', {}, slot()), { part: 'Dialog', children: 'Actions' });
export const DialogClose = define('DialogClose', { closeLabel: 'Close' }, (p) => close(p.closeLabel), { part: 'Dialog' });
export const DialogTool = define('DialogTool', { kind: 'move' as 'move' | 'maximize', label: '' }, (p) =>
  h('button', { type: 'button', class: 'sl-tool', 'data-move': p.kind === 'move' ? '' : undefined, 'data-maximize': p.kind === 'maximize' ? '' : undefined, 'aria-pressed': p.kind === 'maximize' ? 'false' : undefined, 'aria-label': p.label || (p.kind === 'move' ? 'Move' : 'Maximize') }, icon(p.kind, 16)),
  { part: 'Dialog', choices: { kind: ['move', 'maximize'] } });

/** "sides" are the edges it can anchor to; the first is the usual one. */
const modal = (name: string, sides?: Side[]) =>
  define(name, { title: '', description: '', icon: '', size: 'md' as Size, open: false, closeLabel: 'Close', ...windowing, ...((sides && { side: sides[0] }) as { side?: Side }) }, (p, id) => {
    const move = p.movable && !p.side;
    const max = p.maximizable && !p.side;
    const { movable, resizable, maximizable, remember, effect, moveLabel, resizeLabel, maximizeLabel, openSound, closeSound } = p;
    return use(DialogContent, { id, side: p.side ?? '', size: p.size, open: p.open, movable, resizable, maximizable, remember, effect, moveLabel, resizeLabel, maximizeLabel, openSound, closeSound, 'aria-labelledby': `${id}-title`, 'aria-describedby': p.description ? `${id}-description` : undefined, $rest: true }, [
      use(DialogHeader, { draggable: move }, [
        use(DialogTitle, { id: `${id}-title`, icon: p.icon }, p.title),
        h('span', { class: 'sl-tools' }, move && use(DialogTool, { kind: 'move', label: p.moveLabel }), max && use(DialogTool, { kind: 'maximize', label: p.maximizeLabel }), use(DialogClose, { closeLabel: p.closeLabel })),
      ]),
      p.description && use(DialogDescription, { id: `${id}-description` }, p.description),
      use(DialogBody, {}, slot()),
      region('footer', 'footer'),
    ]);
  }, { props: { id: `demo-${name.toLowerCase()}`, title: name, movable: true, resizable: true, maximizable: true }, children: 'Content', slots: { footer: 'Actions' }, choices: { side: sides ?? [] } });

export const Dialog = modal('Dialog');
export const Drawer = modal('Drawer', ['right', 'left']);
export const Sheet = modal('Sheet', ['bottom', 'top']);
export const ConfirmDialog = define('ConfirmDialog', { title: 'Are you sure?', confirm: 'Delete', cancel: 'Cancel' }, (p, id) =>
  h('dialog', { id, 'data-sl': 'dialog', 'aria-labelledby': `${id}-title`, $rest: true }, h('form', { method: 'dialog', class: 'sl-dialog-box' }, h('h2', { id: `${id}-title` }, p.title), h('div', {}, slot()), h('footer', {}, use(Button, { variant: 'ghost', type: 'submit', value: 'cancel' }, p.cancel), use(Button, { variant: 'danger', type: 'submit', value: 'confirm' }, p.confirm)))),
  { props: { id: 'demo-confirm' }, children: 'This cannot be undone.' });
export const DialogTrigger = define('DialogTrigger', { ...buttonDefaults, target: '' }, (p) => pressable(p, { 'data-sl': 'open', 'data-target': p.target }, slot()), { props: { target: 'demo-Dialog' }, children: 'Open dialog' });

export const PopoverRoot = part('Popover', 'PopoverRoot', { placement: 'bottom' as Side }, (p) => h('div', { class: 'sl-popover', 'data-sl': 'popover', 'data-placement': p.placement }, slot()));
export const PopoverTrigger = part('Popover', 'PopoverTrigger', { target: '', variant: 'outline' as Variant, size: 'md' as Size }, (p) =>
  h('button', { type: 'button', class: 'sl-button', 'data-variant': p.variant, 'data-size': p.size, popovertarget: p.target || undefined }, slot()));
export const PopoverContent = part('Popover', 'PopoverContent', {}, () => h('div', { popover: 'auto', class: 'sl-panel' }, slot()));
export const Popover = define('Popover', { label: 'Open', placement: 'bottom' as Side }, (p, id) =>
  use(PopoverRoot, { placement: p.placement }, [use(Button, { variant: 'outline', popovertarget: `${id}-panel` }, p.label), use(PopoverContent, { id: `${id}-panel` }, slot())]),
  { props: { id: 'pop' }, children: 'Panel content' });
type MenuItem = { label: string; href?: string; icon?: string; shortcut?: string; count?: string | number; tooltip?: string; disabled?: boolean; tone?: 'danger'; separator?: boolean; heading?: boolean };

/* The pieces of a menu. "target" and the content's "id" join them; if missing, the browser does it. */
export const DropdownMenuRoot = define('DropdownMenuRoot', { placement: 'bottom' as Side }, (p) => h('div', { class: 'sl-dropdown-menu', 'data-sl': 'popover menu', 'data-placement': p.placement }, slot()), { part: 'DropdownMenu', children: 'Menu' });
export const DropdownMenuTrigger = define('DropdownMenuTrigger', { target: '', variant: 'outline' as Variant, size: 'md' as Size, icon: '', chevron: true }, (p) =>
  h('button', { type: 'button', class: 'sl-button', 'data-variant': p.variant, 'data-size': p.size, popovertarget: p.target || undefined, 'aria-haspopup': 'menu' }, p.icon && icon(p.icon, 16), slot(), p.chevron && icon('chevronDown', 16)),
  { part: 'DropdownMenu', children: 'Menu' });
export const DropdownMenuContent = define('DropdownMenuContent', {}, () => h('div', { popover: 'auto', role: 'menu', class: 'sl-menu' }, slot()), { part: 'DropdownMenu', children: 'Items' });
export const DropdownMenuItem = define('DropdownMenuItem', { value: '', href: '', icon: '', shortcut: '', count: '' as string | number, tooltip: '', disabled: false, tone: '' as '' | 'danger' }, (p) => {
  const link = p.href && !p.disabled;
  return h(link ? 'a' : 'button', { role: 'menuitem', href: link ? p.href : undefined, type: link ? undefined : 'button', 'data-item': p.value || undefined, 'data-tone': p.tone || undefined, 'data-tip': p.tooltip || undefined, disabled: p.disabled || undefined },
    p.icon && icon(p.icon, 16), h('span', {}, slot()), p.count !== '' && h('span', { class: 'sl-count' }, String(p.count)), p.shortcut && h('kbd', {}, p.shortcut));
}, { part: 'DropdownMenu', props: { value: 'edit', icon: 'edit', shortcut: 'E' }, children: 'Edit', choices: { tone: ['', 'danger'] } });
export const DropdownMenuLabel = define('DropdownMenuLabel', {}, () => h('p', {}, slot()), { part: 'DropdownMenu', children: 'Actions' });
export const DropdownMenuSeparator = define('DropdownMenuSeparator', {}, () => h('hr', {}), { part: 'DropdownMenu' });

const menuEntries = (list: MenuItem[]) =>
  list.map((i) => {
    if (i.separator) return use(DropdownMenuSeparator);
    if (i.heading) return use(DropdownMenuLabel, {}, i.label);
    const { label, href, icon: mark, shortcut, count, tooltip, disabled, tone } = i;
    return use(DropdownMenuItem, { value: label, href, icon: mark, shortcut, count, tooltip, disabled, tone }, label);
  });

export const DropdownMenu = define('DropdownMenu', { label: 'Menu', items: items as MenuItem[], placement: 'bottom' as Side, variant: 'outline' as Variant, size: 'md' as Size, icon: '' }, (p, id) =>
  use(DropdownMenuRoot, { placement: p.placement }, [
    use(DropdownMenuTrigger, { target: `${id}-menu`, variant: p.variant, size: p.size, icon: p.icon }, p.label),
    use(DropdownMenuContent, { id: `${id}-menu` }, menuEntries(p.items)),
  ]),
  { props: { id: 'menu', items: sample } });
export const ContextMenuRoot = part('ContextMenu', 'ContextMenuRoot', {}, () => h('div', { class: 'sl-context-menu', 'data-sl': 'context-menu menu' }, slot()));
export const ContextMenuTrigger = part('ContextMenu', 'ContextMenuTrigger', {}, () => h('div', {}, slot()));
export const ContextMenu = define('ContextMenu', { items: items as MenuItem[] }, (p, id) =>
  use(ContextMenuRoot, {}, [use(ContextMenuTrigger, {}, slot()), use(DropdownMenuContent, { id: `${id}-menu` }, menuEntries(p.items))]),
  { props: { id: 'ctx', items: sample }, children: 'Right click me' });
export const Tooltip = define('Tooltip', { text: '', placement: 'top' as Side }, (p, id) => h('span', { 'data-placement': p.placement }, h('span', { 'aria-describedby': id, tabindex: '0' }, slot()), h('span', { role: 'tooltip', id }, p.text)), { props: { id: 'tip', text: 'More information' }, children: 'Hover me' });
export const HoverCard = define('HoverCard', { placement: 'top' as Side }, (p) => h('span', { 'data-placement': p.placement }, h('span', { tabindex: '0' }, slot()), region('card', 'span', { class: 'sl-panel' })), { children: '@ada', slots: { card: 'Ada Lovelace' } });
export const CommandRoot = part('CommandPalette', 'CommandRoot', { placeholder: 'Type a command', shortcut: 'k' }, (p, id) =>
  h('dialog', { id, class: 'sl-command-palette', 'data-sl': 'dialog command', 'data-shortcut': p.shortcut, 'aria-label': p.placeholder, $rest: true }, h('div', { class: 'sl-dialog-box' }, h('input', { class: 'sl-control', type: 'search', placeholder: p.placeholder, 'aria-label': p.placeholder }), h('ul', { role: 'listbox' }, slot()))), { props: { id: 'command-parts' } });
export const CommandItem = part('CommandPalette', 'CommandItem', { value: '', href: '', icon: '', shortcut: '' }, (p) =>
  h('li', {}, h(p.href ? 'a' : 'button', { href: p.href || undefined, type: p.href ? undefined : 'button', 'data-item': p.value }, p.icon && icon(p.icon, 16), slot(), p.shortcut && h('kbd', {}, p.shortcut))), { props: { value: 'edit' }, children: 'Edit' });
export const CommandPalette = define('CommandPalette', { items: items as MenuItem[], placeholder: 'Type a command', shortcut: 'k' }, (p, id) =>
  use(CommandRoot, { id, placeholder: p.placeholder, shortcut: p.shortcut, $rest: true }, p.items.map((i) => use(CommandItem, { value: i.label, href: i.href ?? '', icon: i.icon ?? '', shortcut: i.shortcut ?? '' }, i.label))),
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
export const NotificationListRoot = part('NotificationList', 'NotificationListRoot', { label: 'Notifications' }, (p) => h('ul', { class: 'sl-notification-list', 'aria-label': p.label }, slot()));
export const NotificationItem = part('NotificationList', 'NotificationItem', { title: '', time: '', unread: false, unreadLabel: 'Unread' }, (p) =>
  h('li', { 'data-unread': p.unread ? 'true' : undefined }, p.unread ? h('i', { role: 'img', 'aria-label': p.unreadLabel }) : h('i', { 'aria-hidden': 'true' }), h('div', {}, h('b', {}, p.title), slot()), p.time && h('time', {}, p.time)), { props: { title: 'Build passed', time: '2 m', unread: true }, children: '' });
export const NotificationList = define('NotificationList', { items: [] as { title: string; text?: string; time?: string; unread?: boolean }[], label: 'Notifications', unreadLabel: 'Unread' }, (p) =>
  use(NotificationListRoot, { label: p.label }, p.items.map((i) => use(NotificationItem, { title: i.title, time: i.time ?? '', unread: i.unread ?? false, unreadLabel: p.unreadLabel }, i.text ? h('span', {}, i.text) : ''))),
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
