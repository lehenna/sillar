import { animate, burst } from './animate.js';
import { playSound, type Sound } from './sound.js';

export interface FeedbackOptions {
  /** A qué se le pone ripple y sonido de pulsación. */
  pressable: string;
  /** Controles que suenan al pulsarlos aunque no lleven ripple. */
  clickable: string;
  ripple: boolean;
  /** Lo que pasa donde nadie dice nada; "data-sl-sounds" lo cambia por zonas. */
  sounds: boolean;
  /** Sonido de cada suceso; "" lo calla. */
  events: Partial<Record<'click' | 'toggleOn' | 'toggleOff' | 'select' | 'invalid' | 'close' | 'copy' | 'files' | 'menu' | 'popover' | 'tab' | 'expand' | 'collapse' | 'nudge' | 'grab' | 'release' | 'maximize' | 'restore' | 'confirm' | 'share' | 'celebrate' | 'download' | 'slide', Sound>>;
}

const options: FeedbackOptions = {
  pressable: '.sl-button, .sl-icon-button, .sl-fab, .sl-chip, .sl-copy-button, .sl-theme-toggle, .sl-dialog-trigger, [data-ripple]',
  clickable: '[class*="sl-"] button, button[class*="sl-"]',
  ripple: true,
  sounds: true,
  events: {
    click: 'click', toggleOn: 'toggle-on', toggleOff: 'toggle-off', select: 'select', invalid: 'error', close: 'close', copy: 'copy', files: 'drop',
    menu: 'menu-open', popover: 'popover-open', tab: 'tab', expand: 'expand', collapse: 'collapse', nudge: 'nudge', grab: 'grab', release: 'release', maximize: 'maximize', restore: 'restore',
    confirm: 'delete', share: 'send', celebrate: 'complete', download: 'download', slide: 'tick',
  },
};

/** Se puede llamar antes o después de activar. */
export function configureFeedback(change: Partial<FeedbackOptions>) {
  Object.assign(options, change, { events: { ...options.events, ...change.events } });
}

const surfaceKind = (el: Element) => {
  if (el.classList.contains('sl-confirm-dialog')) return 'confirm';
  if (el.classList.contains('sl-command-palette')) return 'command';
  return { right: 'drawer', left: 'drawer', bottom: 'sheet', top: 'sheet' }[(el as HTMLElement).dataset.side ?? ''] ?? 'dialog';
};

/**
 * Manda la marca más cercana, "on" u "off". Lo que la persona apagó no suena de
 * ninguna manera: eso lo decide playSound.
 */
export function audible(from: EventTarget | null | undefined, fallback = options.sounds) {
  const mark = (from as Element | null | undefined)?.closest?.('[data-sl-sounds]')?.getAttribute('data-sl-sounds');
  return mark ? mark !== 'off' : fallback;
}

const play = (name: Sound | undefined, from: EventTarget | null, fallback?: boolean) => {
  if (name && audible(from, fallback)) playSound(name);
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

/** Lo que ya tiene voz propia: el clic sonaría encima. */
const VOICED = '[popovertarget], [data-sl~="open"], [data-sl~="toggle"], [data-sl~="fullscreen"], [data-dismiss], [data-move], [data-resize], [data-maximize], [role=menuitem]';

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
    if (marked?.dataset.slSound !== undefined) return play(marked.dataset.slSound, marked, true);
    if (closest(e, '[role=tab]')) return play(options.events.tab, e.target);
    if (closest(e, 'a[download]')) return play(options.events.download, e.target);
    const pressed = closest(e, `${options.pressable}, ${options.clickable}`);
    if (pressed && !pressed.matches(VOICED)) play(options.events.click, e.target);
  });
  document.addEventListener('pointerover', (e) => {
    const target = closest(e, '[data-sl-hover-sound]');
    if (target && !target.contains(e.relatedTarget as Node)) play(target.dataset.slHoverSound || 'hover', target, true);
  });
  document.addEventListener('change', (e) => {
    const field = e.target as HTMLInputElement;
    if (field.type === 'checkbox') return play(field.checked ? options.events.toggleOn : options.events.toggleOff, field);
    if (field.type === 'radio') play(options.events.select, field);
  });
  document.addEventListener('sl-invalid', (e) => {
    play(options.events.invalid, e.target);
    (e.target as Element).querySelectorAll('[data-invalid]').forEach((box) => animate(box, 'shake'));
  });
  // Diálogos y paneles: su voz sale del tipo, y cada uno puede cambiarla.
  const surface = (e: Event, moment: 'open' | 'close') => {
    const el = e.target as HTMLElement;
    if (el.tagName !== 'DIALOG') return moment === 'close' ? play(options.events.close, el) : undefined;
    play(el.dataset[`${moment}Sound`] ?? `${surfaceKind(el)}-${moment}`, el);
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
      if (el.matches('details')) return play((el as HTMLDetailsElement).open ? options.events.expand : options.events.collapse, el);
      if (open && el.matches('[popover]')) play(el.getAttribute('role') === 'menu' ? options.events.menu : options.events.popover, el);
    },
    true,
  );
  for (const name of ['nudge', 'grab', 'release', 'maximize', 'restore'] as const) document.addEventListener(`sl-${name}`, (e) => play(options.events[name], e.target));
  document.addEventListener('sl-copy', (e) => play(options.events.copy, e.target));
  document.addEventListener('sl-confirm', (e) => play(options.events.confirm, e.target));
  document.addEventListener('sl-share', (e) => play(options.events.share, e.target));
  document.addEventListener('sl-celebrate', (e) => play(options.events.celebrate, e.target));
  document.addEventListener('sl-select', (e) => play(options.events.select, e.target));
  // Un "sl-change" de sí o no es un interruptor hecho con un botón.
  document.addEventListener('sl-change', (e) => {
    const { detail } = e as CustomEvent;
    if (typeof detail === 'boolean') play(detail ? options.events.toggleOn : options.events.toggleOff, e.target);
  });
  // Un deslizador avisa en cada píxel: se espacia.
  let slid = 0;
  document.addEventListener('input', (e) => {
    if ((e.target as HTMLInputElement).type !== 'range' || e.timeStamp - slid < 60) return;
    slid = e.timeStamp;
    play(options.events.slide, e.target);
  });
  document.addEventListener('sl-files', (e) => play(options.events.files, e.target));
}
