import { $, $$, closest, emit, scope, type Behavior } from './dom.js';

const input = (root: HTMLElement, selector = 'input') => $<HTMLInputElement>(root, selector)!;

/** Cambia un valor como si lo hubiera escrito la persona: frameworks incluidos. */
function commit(el: HTMLInputElement, value: string) {
  // Con el setter nativo: React vigila la propiedad y si no, no se entera del cambio.
  Object.getOwnPropertyDescriptor(el.ownerDocument.defaultView!.HTMLInputElement.prototype, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

export const password: Behavior = (root) => {
  const s = scope();
  const button = $(root, 'button')!;
  s.on(button, 'click', () => {
    const field = input(root);
    const show = field.type === 'password';
    field.type = show ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(show));
  });
  return s.done();
};

export const stepper: Behavior = (root) => {
  const s = scope();
  const field = input(root);
  const limit = (name: string, fallback: number) => Number(field.getAttribute(name) ?? fallback);
  const set = (value: number) => {
    const next = Math.min(Math.max(value, limit('aria-valuemin', -Infinity)), limit('aria-valuemax', Infinity));
    // Redondeo para que 0.1 + 0.2 no deje colas.
    const text = String(Math.round(next * 1e6) / 1e6);
    field.setAttribute('aria-valuenow', text);
    commit(field, text);
  };
  const nudge = (direction: number) => set((Number(field.value) || 0) + direction * Number(root.dataset.by || 1));
  s.on(root, 'click', (e) => {
    const button = closest(e, '[data-step]');
    if (button) nudge(Number(button.dataset.step));
  });
  s.on(field, 'keydown', (e: KeyboardEvent) => {
    const direction = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!direction) return;
    e.preventDefault();
    nudge(direction);
  });
  return s.done();
};

/** Una elección en un panel: la enseña en el botón o la escribe en su campo. */
let picks = 0;

export const pick: Behavior = (root) => {
  const s = scope();
  const panel = $(root, '[popover]');
  if (!panel) return;
  // Opciones sueltas sin "name" no se excluirían entre sí.
  const loose = `sl-pick-${++picks}`;
  $$<HTMLInputElement>(panel, 'input[type=radio]:not([name])').forEach((radio) => (radio.name = loose));
  const trigger = () => $(root, `[popovertarget="${panel.id}"]`)!;
  const close = () => {
    panel.hidePopover?.();
    trigger().focus();
  };
  s.on(panel, 'change', (e) => {
    const radio = e.target as HTMLInputElement;
    const shown = $(root, '[data-value]');
    if (shown) shown.textContent = radio.parentElement!.textContent!.trim();
    const target = $<HTMLInputElement>(root, '[data-picked]');
    if (target) {
      commit(target, radio.value);
    }
    emit(root, 'sl-change', radio.value);
  });
  // Con las flechas se recorre sin cerrar; un clic de verdad o Intro eligen.
  s.on(panel, 'click', (e: MouseEvent) => {
    if (e.detail > 0 && closest(e, 'label')) close();
  });
  s.on(panel, 'keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const radio = e.target as HTMLInputElement;
    if (!radio.checked) radio.click();
    close();
  });
  s.on(panel, 'toggle', (e: ToggleEvent) => {
    if (e.newState !== 'open') return;
    ($(panel, 'input:checked') ?? $(panel, 'input'))?.focus();
  });
  return s.done();
};

export const date: Behavior = (root) => {
  const s = scope();
  const panel = $(root, '[popover]')!;
  const field = $<HTMLInputElement>(root, 'input[type=text]')!;
  s.on(panel, 'sl-change', ({ detail }: CustomEvent<string>) => {
    commit(field, detail);
    panel.hidePopover?.();
    field.focus();
  });
  return s.done();
};

export const datetime: Behavior = (root) => {
  const s = scope();
  const [day, time] = $$<HTMLInputElement>(root, 'input[type=text]');
  const whole = $<HTMLInputElement>(root, 'input[type=hidden]')!;
  s.on(root, 'input', () => {
    whole.value = day!.value && time!.value ? `${day!.value}T${time!.value}` : '';
  });
  return s.done();
};

export const color: Behavior = (root) => {
  const s = scope();
  const text = $<HTMLInputElement>(root, 'input[type=text]')!;
  const swatch = $(root, 'button.sl-swatch')!;
  const paint = () => {
    if (!/^#[0-9a-f]{6}$/i.test(text.value)) return;
    swatch.style.setProperty('--sl-swatch', text.value);
    emit(root, 'sl-change', text.value);
  };
  s.on(text, 'input', paint);
  s.on($(root, '[popover]')!, 'change', (e) => {
    commit(text, (e.target as HTMLInputElement).value);
  });
  return s.done();
};

export const fileName: Behavior = (root) => {
  const s = scope();
  const field = input(root);
  const shown = $(root, '[data-name]')!;
  const empty = shown.textContent;
  s.on(field, 'change', () => (shown.textContent = [...(field.files ?? [])].map((f) => f.name).join(', ') || empty));
  return s.done();
};

/** Los avisos de validación, pintados por nosotros y no por el navegador. */
export const form: Behavior = (root) => {
  const s = scope();
  const el = root as HTMLFormElement;
  el.noValidate = true;
  type Control = HTMLInputElement;
  const wrapper = (control: Control) => control.closest<HTMLElement>('[data-field]') ?? control.closest<HTMLElement>('fieldset, label') ?? control.parentElement!;
  const clear = (box: HTMLElement) => {
    box.removeAttribute('data-invalid');
    box.querySelector(':scope > [data-validation]')?.remove();
    for (const control of box.querySelectorAll('[aria-invalid]')) control.removeAttribute('aria-invalid');
  };
  const show = (control: Control) => {
    const box = wrapper(control);
    if (box.hasAttribute('data-invalid')) return;
    const note = document.createElement('p');
    note.className = 'sl-error';
    note.dataset.validation = '';
    note.setAttribute('role', 'alert');
    note.textContent = control.validationMessage;
    box.setAttribute('data-invalid', 'true');
    control.setAttribute('aria-invalid', 'true');
    box.append(note);
  };
  s.on(
    el,
    'submit',
    (e: Event) => {
      const controls = [...el.elements] as Control[];
      controls.forEach((c) => clear(wrapper(c)));
      const invalid = controls.filter((c) => c.willValidate && !c.validity.valid);
      if (!invalid.length) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      invalid.forEach(show);
      const first = invalid[0]!;
      (first.closest('[popover]') ? $(wrapper(first), '[popovertarget]') : first)?.focus();
      emit(el, 'sl-invalid', invalid.map((c) => c.name));
    },
    { capture: true },
  );
  s.on(el, 'input', (e) => clear(wrapper(e.target as Control)));
  return s.done();
};

export const slider: Behavior = (root) => {
  const s = scope();
  s.on(root, 'input', () => ($(root, 'output')!.textContent = input(root).value));
  return s.done();
};

export const counter: Behavior = (root) => {
  const s = scope();
  const area = $<HTMLTextAreaElement>(root, 'textarea')!;
  const paint = () => ($(root, 'output')!.textContent = `${area.value.length} / ${area.maxLength}`);
  s.on(area, 'input', paint);
  paint();
  return s.done();
};

export const pin: Behavior = (root) => {
  const s = scope();
  const cells = () => $$<HTMLInputElement>(root, 'input');
  const report = () => emit(root, 'sl-change', cells().map((c) => c.value).join(''));
  s.on(root, 'input', (e) => {
    const cell = e.target as HTMLInputElement;
    cell.value = cell.value.slice(-1);
    if (cell.value) cells()[cells().indexOf(cell) + 1]?.focus();
    report();
  });
  s.on(root, 'keydown', (e: KeyboardEvent) => {
    const cell = e.target as HTMLInputElement;
    if (e.key === 'Backspace' && !cell.value) cells()[cells().indexOf(cell) - 1]?.focus();
  });
  s.on(root, 'paste', (e: ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData?.getData('text').trim() ?? '';
    cells().forEach((cell, i) => (cell.value = text[i] ?? ''));
    report();
  });
  return s.done();
};

export const tags: Behavior = (root) => {
  const s = scope();
  const field = input(root);
  const values = () => $$(root, '.sl-tag').map((t) => t.firstChild!.textContent!.trim());
  s.on(field, 'keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const value = field.value.trim();
    if (!value || values().includes(value)) return;
    const tag = document.createElement('span');
    tag.className = 'sl-tag';
    tag.textContent = value;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.setAttribute('aria-label', `${root.dataset.remove ?? 'Remove'} ${value}`);
    remove.textContent = '×';
    tag.append(remove);
    field.before(tag);
    field.value = '';
    emit(root, 'sl-change', values());
  });
  s.on(root, 'click', (e) => {
    const button = closest(e, '.sl-tag button');
    if (!button) return;
    button.parentElement!.remove();
    emit(root, 'sl-change', values());
  });
  return s.done();
};

let lists = 0;

export const combobox: Behavior = (root) => {
  const s = scope();
  const field = input(root);
  const list = $(root, '[role=listbox]');
  if (!list) return;
  list.id ||= `sl-listbox-${++lists}`;
  field.setAttribute('aria-controls', list.id);
  const options = () => $$(list, '[role=option]');
  const open = (show: boolean) => {
    list.hidden = !show;
    field.setAttribute('aria-expanded', String(show));
  };
  const choose = (option: HTMLElement) => {
    field.value = option.textContent!;
    open(false);
    emit(root, 'sl-change', option.dataset.value);
  };
  s.on(field, 'focus', () => open(true));
  s.on(field, 'input', () => {
    open(true);
    const query = field.value.toLowerCase();
    options().forEach((o) => (o.hidden = !o.textContent!.toLowerCase().includes(query)));
  });
  s.on(list, 'click', (e) => {
    const option = closest(e, '[role=option]');
    if (option) choose(option);
  });
  s.on(root, 'keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') return open(false);
    const visible = options().filter((o) => !o.hidden);
    const at = visible.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Enter' && at >= 0) {
      e.preventDefault();
      return choose(visible[at]!);
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    open(true);
    visible[(at + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length]?.focus();
  });
  s.on(root, 'focusout', (e: FocusEvent) => {
    if (!root.contains(e.relatedTarget as Node)) open(false);
  });
  return s.done();
};

export const fileDrop: Behavior = (root) => {
  const s = scope();
  const over = (on: boolean) => (e: Event) => {
    e.preventDefault();
    root.toggleAttribute('data-over', on);
  };
  s.on(root, 'dragover', over(true));
  s.on(root, 'dragleave', over(false));
  s.on(root, 'drop', (e: DragEvent) => {
    over(false)(e);
    emit(root, 'sl-files', [...(e.dataTransfer?.files ?? [])]);
  });
  s.on(input(root), 'change', () => emit(root, 'sl-files', [...(input(root).files ?? [])]));
  return s.done();
};
