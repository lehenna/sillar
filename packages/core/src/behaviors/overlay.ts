import { copy as copyText } from '../clipboard.js';
import { animate } from '../animate.js';
import { audible } from '../feedback.js';
import { playSound } from '../sound.js';
import { read, toggleTheme, update, type Preferences } from '../theme.js';
import { $, $$, closest, emit, scope, type Behavior } from './dom.js';

export interface ToastOptions {
  text: string;
  tone?: 'accent' | 'success' | 'danger' | (string & {});
  duration?: number;
  /** Another sound, or "" for none. */
  sound?: string;
}

const TOAST = 'sl-toast';
const TONE_SOUNDS: Record<string, string> = { danger: 'error', success: 'success', warning: 'warning' };

/** Notifies from anywhere; the page's <Toaster> paints it. */
export const toast = (text: string, options: Omit<ToastOptions, 'text'> = {}) => dispatchEvent(new CustomEvent(TOAST, { detail: { text, ...options } }));

export const toaster: Behavior = (root) => {
  const s = scope();
  s.on(window, TOAST, ({ detail }: CustomEvent<ToastOptions>) => {
    const note = document.createElement('p');
    note.className = 'sl-toast';
    note.dataset.tone = detail.tone ?? 'accent';
    note.textContent = detail.text;
    note.style.setProperty('--sl-toast-life', `${detail.duration ?? 4000}ms`);
    root.append(note);
    if (audible(root)) playSound(detail.sound ?? TONE_SOUNDS[detail.tone ?? ''] ?? 'notify');
    const timer = setTimeout(() => note.remove(), detail.duration ?? 4000);
    s.add(() => clearTimeout(timer));
  });
  return s.done();
};

export const openDialog = (id: string) => (document.getElementById(id) as HTMLDialogElement | null)?.showModal();

export const open: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', () => openDialog(root.dataset.target!));
  return s.done();
};

let named = 0;

export const dialog: Behavior = (root) => {
  const s = scope();
  const el = root as HTMLDialogElement;
  // With loose pieces nobody set the window's name: it comes from its title.
  for (const [attribute, selector, suffix] of [['aria-labelledby', 'h2', 'title'], ['aria-describedby', '.sl-dialog-description', 'description']] as const) {
    const part = el.hasAttribute(attribute) || el.hasAttribute('aria-label') ? null : $(el, selector);
    if (!part) continue;
    part.id ||= `sl-dialog-${++named}-${suffix}`;
    el.setAttribute(attribute, part.id);
  }
  // It only counts as a backdrop click if it started there: selecting text and releasing outside does not close.
  let outside = false;
  s.on(el, 'pointerdown', (e) => (outside = e.target === el));
  s.on(el, 'click', (e) => {
    if (closest(e, '[data-dismiss]')) return el.close();
    if (e.target !== el || !outside) return;
    // What cannot be undone is not discarded by accident: it shakes.
    if (!el.classList.contains('sl-confirm-dialog')) return el.close();
    animate(el, 'shake');
    emit(el, 'sl-nudge');
  });
  s.on(el, 'close', () => emit(el, 'sl-close', el.returnValue));
  // Opening is reported wherever it comes from: button, shortcut or code.
  const watcher = new MutationObserver(() => el.open && emit(el, 'sl-open'));
  watcher.observe(el, { attributes: true, attributeFilter: ['open'] });
  s.add(() => watcher.disconnect());
  return s.done();
};

export { movable } from './window.js';

export const command: Behavior = (root) => {
  const s = scope();
  const el = root as HTMLDialogElement;
  const field = $<HTMLInputElement>(el, 'input')!;
  s.on(document, 'keydown', (e: KeyboardEvent) => {
    if (e.key.toLowerCase() !== el.dataset.shortcut || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    el.showModal();
    field.focus();
  });
  s.on(field, 'input', () => {
    const query = field.value.toLowerCase();
    $$(el, 'li').forEach((li) => (li.hidden = !li.textContent!.toLowerCase().includes(query)));
  });
  // Enter opens the first result and arrows walk the list, without leaving the keyboard.
  s.on(el, 'keydown', (e: KeyboardEvent) => {
    const found = $$(el, 'li:not([hidden]) [data-item]');
    if (e.key === 'Enter' && e.target === field) {
      e.preventDefault();
      found[0]?.click();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const at = found.indexOf(document.activeElement as HTMLElement);
    const next = at + (e.key === 'ArrowDown' ? 1 : -1);
    (found[next] ?? (next < 0 ? field : found[at]))?.focus();
  });
  s.on(el, 'click', (e) => {
    const item = closest(e, '[data-item]');
    if (!item) return;
    emit(el, 'sl-select', item.dataset.item);
    el.close();
  });
  return s.done();
};

/** Places the panel at a point, without going off screen. */
function place(panel: HTMLElement, x: number, y: number) {
  Object.assign(panel.style, { inset: 'auto', margin: '0' });
  panel.style.left = `${Math.max(8, Math.min(x, innerWidth - panel.offsetWidth - 8))}px`;
  panel.style.top = `${Math.max(8, Math.min(y, innerHeight - panel.offsetHeight - 8))}px`;
}

const GAP = 6;
const OPPOSITE: Record<string, string> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** Next to the trigger, on the requested side; if it does not fit there and does opposite, it flips. */
function beside(panel: HTMLElement, trigger: DOMRect, wanted = 'bottom') {
  const { offsetWidth: width, offsetHeight: height } = panel;
  const room: Record<string, boolean> = {
    top: trigger.top - height - GAP >= 0,
    bottom: trigger.bottom + height + GAP <= innerHeight,
    left: trigger.left - width - GAP >= 0,
    right: trigger.right + width + GAP <= innerWidth,
  };
  const side = !room[wanted] && room[OPPOSITE[wanted]!] ? OPPOSITE[wanted]! : wanted;
  if (side === 'top') return place(panel, trigger.left, trigger.top - height - GAP);
  if (side === 'left') return place(panel, trigger.left - width - GAP, trigger.top);
  if (side === 'right') return place(panel, trigger.right + GAP, trigger.top);
  place(panel, trigger.left, trigger.bottom + GAP);
}

let popovers = 0;

export const popover: Behavior = (root) => {
  const s = scope();
  const panel = $(root, '[popover]');
  if (!panel) return;
  // With loose pieces, the first button opens the panel.
  panel.id ||= `sl-popover-${++popovers}`;
  if (!$(root, `[popovertarget="${panel.id}"]`)) $(root, 'button')?.setAttribute('popovertarget', panel.id);
  s.on(panel, 'toggle', (e: ToggleEvent) => {
    if (e.newState !== 'open') return;
    beside(panel, $(root, `[popovertarget="${panel.id}"]`)!.getBoundingClientRect(), root.dataset.placement);
  });
  return s.done();
};

export const contextMenu: Behavior = (root) => {
  const s = scope();
  const panel = $(root, '[popover]');
  if (!panel) return;
  s.on(root, 'contextmenu', (e: MouseEvent) => {
    e.preventDefault();
    panel.showPopover();
    place(panel, e.clientX, e.clientY);
  });
  return s.done();
};

export const menu: Behavior = (root) => {
  const s = scope();
  const panel = $(root, '[role=menu]');
  if (!panel) return;
  const items = () => $$(panel, '[role=menuitem]:not(:disabled)');
  s.on(root, 'click', (e) => {
    const item = closest(e, '[role=menuitem]');
    if (!item) return;
    emit(root, 'sl-select', item.dataset.item || item.textContent);
    panel.hidePopover?.();
  });
  s.on(panel, 'toggle', (e: ToggleEvent) => {
    if (e.newState === 'open') items()[0]?.focus();
  });
  s.on(panel, 'keydown', (e: KeyboardEvent) => {
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    all[(next + all.length) % all.length]?.focus();
  });
  return s.done();
};

export const dismiss: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', (e) => {
    const button = closest(e, '[data-dismiss]');
    if (!button) return;
    // The button's value says what was chosen, as in a cookie notice.
    emit(root, 'sl-close', button.getAttribute('value') ?? undefined);
    // Hidden instead of removed: the framework still owns the node.
    root.hidden = true;
  });
  return s.done();
};

export const copy: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', async () => {
    const ok = await copyText(root.dataset.text ?? '');
    root.toggleAttribute('data-copied', ok);
    emit(root, 'sl-copy', ok);
    const timer = setTimeout(() => root.removeAttribute('data-copied'), 1500);
    s.add(() => clearTimeout(timer));
  });
  return s.done();
};

export const theme: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', () => emit(root, 'sl-change', toggleTheme()));
  return s.done();
};

export const toggle: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', () => {
    const pressed = root.getAttribute('aria-pressed') !== 'true';
    root.setAttribute('aria-pressed', String(pressed));
    emit(root, 'sl-change', pressed);
  });
  return s.done();
};

export const preferences: Behavior = (root) => {
  const s = scope();
  const current = read();
  const fields = $$<HTMLInputElement>(root, 'input[data-pref]');
  for (const field of fields) {
    const key = field.dataset.pref as keyof Preferences;
    field.checked = field.type === 'radio' ? current[key] === field.value : current[key] === field.value;
  }
  s.on(root, 'change', (e) => {
    const field = e.target as HTMLInputElement;
    const key = field.dataset.pref as keyof Preferences | undefined;
    if (!key) return;
    const value = field.type === 'radio' || field.checked ? field.value : field.dataset.off!;
    emit(root, 'sl-change', update({ [key]: value }));
    // So that what was just chosen is heard.
    if (key === 'sound' || key === 'volume') playSound('success');
  });
  return s.done();
};
