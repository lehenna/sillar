import { dayButtons, monthView, thisMonth } from '../calendar.js';
import { renderToString } from '../html.js';
import { $, $$, closest, emit, reducedMotion, scope, type Behavior } from './dom.js';

let groups = 0;

export const tabs: Behavior = (root) => {
  const s = scope();
  const group = `sl-tabs-${++groups}`;
  const list = $(root, '[role=tablist]');
  if (!list) return;
  // Unas pestañas dentro de otras llevan sus propias piezas.
  const own = (element: HTMLElement) => element.closest('[data-sl~="tabs"]') === root;
  const all = () => $$(list, '[role=tab]').filter((tab) => !(tab as HTMLButtonElement).disabled);
  const panelOf = (tab: HTMLElement) =>
    document.getElementById(tab.getAttribute('aria-controls') ?? '') ?? $$(root, '[role=tabpanel]').find((panel) => own(panel) && panel.dataset.value === tab.dataset.value) ?? null;
  /** Las piezas sueltas llegan sin ids: aquí se les dan para que se anuncien juntas. */
  const link = () =>
    $$(list, '[role=tab]').forEach((tab, at) => {
      const panel = panelOf(tab);
      if (!panel) return;
      tab.id ||= `${group}-${at}-tab`;
      panel.id ||= `${group}-${at}`;
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('aria-labelledby', tab.id);
    });
  const show = (tab: HTMLElement) => {
    for (const other of $$(list, '[role=tab]')) {
      const on = other === tab;
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
      const panel = panelOf(other);
      if (panel) panel.hidden = !on;
    }
  };
  const select = (tab: HTMLElement) => {
    link();
    show(tab);
    // El contador no forma parte del nombre.
    emit(root, 'sl-change', [...tab.childNodes].filter((node) => !(node as Element).classList?.contains('sl-count')).map((node) => node.textContent).join(''));
  };
  link();
  const first = all().find((tab) => tab.getAttribute('aria-selected') === 'true') ?? all()[0];
  if (first) show(first);
  s.on(list, 'click', (e) => {
    const tab = closest(e, '[role=tab]');
    if (tab) select(tab);
  });
  s.on(list, 'keydown', (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    if (!step || vertical !== (e.key === 'ArrowUp' || e.key === 'ArrowDown')) return;
    e.preventDefault();
    const tabsNow = all();
    const next = tabsNow[(tabsNow.indexOf(document.activeElement as HTMLElement) + step + tabsNow.length) % tabsNow.length]!;
    next.focus();
    select(next);
  });
  return s.done();
};

export const navbar: Behavior = (root) => {
  const s = scope();
  const button = $(root, '.sl-navbar-toggle')!;
  const set = (openNow: boolean) => {
    button.setAttribute('aria-expanded', String(openNow));
    root.toggleAttribute('data-open', openNow);
  };
  s.on(button, 'click', () => set(!root.hasAttribute('data-open')));
  s.on(root, 'click', (e) => {
    if (closest(e, 'nav a')) set(false);
  });
  s.on(window, 'scroll', () => root.toggleAttribute('data-scrolled', scrollY > 8), { passive: true });
  return s.done();
};

export const toc: Behavior = (root) => {
  const links = $$<HTMLAnchorElement>(root, 'a[href^="#"]');
  // Un aria-current vacío vale como "false" para los lectores de pantalla.
  const mark = (id: string) =>
    links.forEach((a) => {
      if (a.hash !== `#${id}`) return a.removeAttribute('aria-current');
      a.setAttribute('aria-current', 'location');
    });
  const observer = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach((e) => mark(e.target.id)), { rootMargin: '0px 0px -70% 0px' });
  for (const a of links) {
    const target = document.getElementById(a.hash.slice(1));
    if (target) observer.observe(target);
  }
  return () => observer.disconnect();
};

/** Fracción recorrida de la página. */
const progress = () => {
  const height = document.documentElement.scrollHeight - innerHeight;
  return height > 0 ? Math.min(Math.max(scrollY / height, 0), 1) : 0;
};

function onScroll(paint: () => void) {
  const s = scope();
  s.on(window, 'scroll', paint, { passive: true });
  s.on(window, 'resize', paint, { passive: true });
  paint();
  return s;
}

export const backToTop: Behavior = (root) => {
  const s = onScroll(() => {
    root.toggleAttribute('data-visible', scrollY > 220);
    root.style.setProperty('--sl-progress', String(progress()));
  });
  s.on(root, 'click', () => scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }));
  return s.done();
};

export const scrollProgress: Behavior = (root) => onScroll(() => root.style.setProperty('--sl-progress', String(progress()))).done();

export const sort: Behavior = (root) => {
  const s = scope();
  s.on(root, 'click', (e) => {
    const th = closest(e, 'th');
    if (!th) return;
    const column = [...th.parentElement!.children].indexOf(th);
    const ascending = th.getAttribute('aria-sort') !== 'ascending';
    $$(root, 'th').forEach((other) => other.removeAttribute('aria-sort'));
    th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
    const body = $(root, 'tbody')!;
    const cell = (row: Element) => row.children[column]?.textContent ?? '';
    const rows = [...body.children].sort((a, b) => cell(a).localeCompare(cell(b), undefined, { numeric: true }) * (ascending ? 1 : -1));
    body.append(...rows);
  });
  return s.done();
};

export const carousel: Behavior = (root) => {
  const s = scope();
  const track = $(root, '.sl-track')!;
  s.on(root, 'click', (e) => {
    const button = closest(e, '[data-move]');
    if (button) track.scrollBy({ left: Number(button.dataset.move) * track.clientWidth * 0.9, behavior: 'smooth' });
  });
  return s.done();
};

export const lightbox: Behavior = (root) => {
  const s = scope();
  const viewer = $<HTMLDialogElement>(root, 'dialog')!;
  s.on(root, 'click', (e) => {
    if (viewer.open) return viewer.close();
    const image = closest(e, 'button')?.querySelector('img');
    if (!image) return;
    Object.assign($<HTMLImageElement>(viewer, 'img')!, { src: image.src, alt: image.alt });
    viewer.showModal();
  });
  return s.done();
};

export const comparison: Behavior = (root) => {
  const s = scope();
  s.on(root, 'input', (e) => root.style.setProperty('--sl-split', `${(e.target as HTMLInputElement).value}%`));
  return s.done();
};

export const calendar: Behavior = (root) => {
  const s = scope();
  const locale = root.dataset.locale || 'en';
  let month = root.dataset.month!;
  let value = root.dataset.value ?? '';
  const grid = $(root, '.sl-calendar-grid')!;
  const paint = (focus?: string) => {
    $(root, 'b')!.textContent = monthView(month, value, locale).title;
    grid.innerHTML = dayButtons(month, focus ?? value, locale).map((day) => renderToString(day)).join('');
    for (const day of $$(grid, '[data-date]')) day.setAttribute('aria-pressed', String(day.dataset.date === value));
    if (focus) $(grid, `[data-date="${focus}"]`)?.focus();
  };
  s.on(root, 'click', (e) => {
    const move = closest(e, '[data-move]');
    if (move) {
      const [year, number] = month.split('-').map(Number) as [number, number];
      month = thisMonth(new Date(year, number - 1 + Number(move.dataset.move), 1));
      return paint();
    }
    const day = closest(e, '[data-date]');
    if (!day) return;
    value = day.dataset.date!;
    paint(value);
    emit(root, 'sl-change', value);
  });
  s.on(grid, 'keydown', (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const from = (e.target as HTMLElement).dataset.date;
    if (!step || !from) return;
    e.preventDefault();
    const [year, number, day] = from.split('-').map(Number) as [number, number, number];
    const next = new Date(year, number - 1, day + step);
    month = thisMonth(next);
    paint(`${month}-${String(next.getDate()).padStart(2, '0')}`);
  });
  return s.done();
};
