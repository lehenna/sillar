/* Comportamientos de los botones compuestos. */
import { copy as copyText } from '../clipboard.js';
import { $, $$, closest, emit, scope, type Behavior } from './dom.js';

/** La primera pulsación avisa; la segunda confirma. Vale igual con teclado. */
export const confirm: Behavior = (root) => {
  const s = scope();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = (armed: boolean) => {
    clearTimeout(timer);
    root.toggleAttribute('data-confirming', armed);
    $(root, '[data-idle]')!.hidden = armed;
    $(root, '[data-armed]')!.hidden = !armed;
    if (armed) timer = setTimeout(() => arm(false), Number(root.dataset.timeout) || 3000);
  };
  s.on(root, 'click', (e) => {
    if (root.hasAttribute('data-confirming')) {
      arm(false);
      return void emit(root, 'sl-confirm');
    }
    // Un botón de envío no envía hasta confirmar.
    e.preventDefault();
    arm(true);
  });
  s.on(root, 'blur', () => arm(false));
  s.on(root, 'keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') arm(false);
  });
  s.add(() => clearTimeout(timer));
  return s.done();
};

/** Ocupado mientras el navegador envía su formulario. */
export const submitting: Behavior = (root) => {
  const s = scope();
  const form = root.closest('form');
  if (!form) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const rest = () => {
    clearTimeout(timer);
    // Solo deshace lo suyo: el "busy" de la aplicación no se toca.
    if (!root.hasAttribute('data-submitting')) return;
    root.removeAttribute('aria-busy');
    root.removeAttribute('data-submitting');
  };
  s.on(form, 'submit', (e: SubmitEvent) => {
    // Se espera a los demás oyentes: si la aplicación cancela, manda ella con "busy".
    timer = setTimeout(() => {
      if (e.defaultPrevented) return;
      root.setAttribute('aria-busy', 'true');
      root.setAttribute('data-submitting', '');
    });
  });
  // Al volver con el botón "atrás" la página revive tal como quedó.
  s.on(window, 'pageshow', rest);
  s.add(rest);
  return s.done();
};

export const share: Behavior = (root) => {
  const s = scope();
  let timer: ReturnType<typeof setTimeout> | undefined;
  s.on(root, 'click', async () => {
    const url = root.dataset.url || location.href;
    const data = { url, title: root.dataset.title, text: root.dataset.text };
    if (navigator.share) {
      // Cerrar el panel del sistema no es un error.
      const sent = await navigator.share(data).then(() => true, () => false);
      return void emit(root, 'sl-share', sent);
    }
    const copied = await copyText(url);
    root.toggleAttribute('data-copied', copied);
    emit(root, 'sl-share', copied);
    timer = setTimeout(() => root.removeAttribute('data-copied'), 1500);
  });
  s.add(() => clearTimeout(timer));
  return s.done();
};

/** Sin historial, el enlace lleva a su destino. */
export const back: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', (e) => {
    if (history.length < 2) return;
    e.preventDefault();
    history.back();
  });
  return s.done();
};

export const print: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', () => window.print());
  return s.done();
};

export const fullscreen: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    const target = (root.dataset.target && document.getElementById(root.dataset.target)) || document.documentElement;
    // El navegador puede negarlo (un marco sin permiso): el botón se queda como estaba.
    target.requestFullscreen?.().catch(() => {});
  });
  s.on(document, 'fullscreenchange', () => {
    const on = Boolean(document.fullscreenElement);
    root.setAttribute('aria-pressed', String(on));
    emit(root, 'sl-change', on);
  });
  return s.done();
};

/** Una sola opción pulsada dentro del grupo. */
export const choose: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', (e) => {
    const picked = closest(e, '[data-option]');
    if (!picked) return;
    for (const option of $$(root, '[data-option]')) option.setAttribute('aria-pressed', String(option === picked));
    emit(root, 'sl-change', picked.dataset.option);
  });
  return s.done();
};
