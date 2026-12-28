import { animate, burst } from './animate.js';
import { playSound, type Sound } from './sound.js';

export interface FeedbackOptions {
  /** A qué se le pone ripple y sonido de pulsación. */
  pressable: string;
  ripple: boolean;
  sounds: boolean;
  /** Sonido de cada suceso; "" lo calla. */
  events: Partial<Record<'click' | 'toggleOn' | 'toggleOff' | 'select' | 'invalid' | 'close' | 'copy' | 'files' | 'menu' | 'popover' | 'tab' | 'expand' | 'collapse' | 'nudge' | 'grab' | 'release' | 'maximize' | 'restore', Sound>>;
}

const options: FeedbackOptions = {
  pressable: '.sl-button, .sl-icon-button, .sl-fab, .sl-chip, .sl-copy-button, .sl-theme-toggle, .sl-dialog-trigger, [data-ripple]',
  ripple: true,
  sounds: true,
  events: {
    click: 'click', toggleOn: 'toggle-on', toggleOff: 'toggle-off', select: 'select', invalid: 'error', close: 'close', copy: 'copy', files: 'drop',
    menu: 'menu-open', popover: 'popover-open', tab: 'tab', expand: 'expand', collapse: 'collapse', nudge: 'nudge', grab: 'grab', release: 'release', maximize: 'maximize', restore: 'restore',
  },
};

/** Se puede llamar antes o después de activar. */
export function configureFeedback(change: Partial<FeedbackOptions>) {
  Object.assign(options, change, { events: { ...options.events, ...change.events } });
}

const surfaceKind = (el: Element) => {
  if (el.classList.contains('sl-confirm-dialog')) return 'confirm';
  if (el.classList.contains('sl-command-palette')) return 'command';
  return { right: 'drawer', bottom: 'sheet' }[(el as HTMLElement).dataset.side ?? ''] ?? 'dialog';
};

const play = (name: Sound | undefined) => {
  if (options.sounds && name) playSound(name);
};

function ripple(target: HTMLElement, event: MouseEvent) {
  if (!options.ripple || target.dataset.ripple === 'none' || document.documentElement.dataset.motion === 'minimal') return;
  const box = target.getBoundingClientRect();
  target.style.setProperty('--sl-rx', `${event.clientX - box.left}px`);
  target.style.setProperty('--sl-ry', `${event.clientY - box.top}px`);
  target.removeAttribute('data-rippling');
  void target.offsetWidth;
  target.setAttribute('data-rippling', '');
}

let enabled = false;

/**
 * Un solo juego de oyentes por página: los botones siguen siendo HTML de
 * servidor. Cualquier elemento puede pedir lo suyo con atributos:
 * data-sl-sound, data-sl-hover-sound, data-sl-click (animación) y data-sl-burst.
 */
export function enableFeedback(change: Partial<FeedbackOptions> = {}) {
  configureFeedback(change);
  if (enabled || typeof document === 'undefined') return;
  enabled = true;
  const closest = (e: Event, selector: string) => (e.target as Element).closest?.<HTMLElement>(selector);

  document.addEventListener('pointerdown', (e) => {
    const target = closest(e, options.pressable);
    if (target) ripple(target, e);
  });
  document.addEventListener('animationend', (e) => {
    if (e.animationName === 'sl-press') (e.target as Element).removeAttribute('data-rippling');
  });
  document.addEventListener('click', (e) => {
    const marked = closest(e, '[data-sl-sound], [data-sl-click], [data-sl-burst]');
    if (marked?.dataset.slClick) animate(marked, marked.dataset.slClick);
    if (marked?.dataset.slBurst !== undefined) burst(e.clientX, e.clientY, { shape: marked.dataset.slBurst || undefined });
    if (marked?.dataset.slSound !== undefined) return play(marked.dataset.slSound);
    if (closest(e, '[role=tab]')) return play(options.events.tab);
    const pressed = closest(e, options.pressable);
    // Lo que abre una superficie ya suena al abrirla.
    if (pressed && !pressed.matches('[popovertarget], [data-sl~="open"]')) play(options.events.click);
  });
  document.addEventListener('pointerover', (e) => {
    const target = closest(e, '[data-sl-hover-sound]');
    if (target && !target.contains(e.relatedTarget as Node)) play(target.dataset.slHoverSound || 'hover');
  });
  document.addEventListener('change', (e) => {
    const field = e.target as HTMLInputElement;
    if (field.type === 'checkbox') return play(field.checked ? options.events.toggleOn : options.events.toggleOff);
    if (field.type === 'radio') play(options.events.select);
  });
  document.addEventListener('sl-invalid', (e) => {
    play(options.events.invalid);
    (e.target as Element).querySelectorAll('[data-invalid]').forEach((box) => animate(box, 'shake'));
  });
  // Diálogos y paneles: su voz sale del tipo, y cada uno puede cambiarla.
  const surface = (e: Event, moment: 'open' | 'close') => {
    const el = e.target as HTMLElement;
    if (el.tagName !== 'DIALOG') return moment === 'close' ? play(options.events.close) : undefined;
    play(el.dataset[`${moment}Sound`] ?? `${surfaceKind(el)}-${moment}`);
  };
  document.addEventListener('sl-open', (e) => surface(e, 'open'));
  document.addEventListener('sl-close', (e) => surface(e, 'close'));
  // "toggle" no burbujea: se oye en captura. Solo tras un gesto, no al pintar la página.
  document.addEventListener(
    'toggle',
    (e) => {
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      const el = e.target as HTMLElement;
      const open = (e as ToggleEvent).newState === 'open';
      if (el.matches('details')) return play((el as HTMLDetailsElement).open ? options.events.expand : options.events.collapse);
      if (open && el.matches('[popover]')) play(el.getAttribute('role') === 'menu' ? options.events.menu : options.events.popover);
    },
    true,
  );
  for (const name of ['nudge', 'grab', 'release', 'maximize', 'restore'] as const) document.addEventListener(`sl-${name}`, () => play(options.events[name]));
  document.addEventListener('sl-copy', () => play(options.events.copy));
  document.addEventListener('sl-files', () => play(options.events.files));
}
