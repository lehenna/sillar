/* Estados comunes de lo que muestra datos. La aplicación dice cuál toca; aquí solo se pinta. */
import { use } from '../component.js';
import { h, slot, type Child } from '../node.js';
import { Empty, Skeleton } from './data.js';
import { Alert } from './feedback.js';

export const states = { loading: false, loadingLabel: 'Loading', error: '', emptyTitle: 'Nothing yet' };
export type States = typeof states;

export const failure = (message: string) => message !== '' && use(Alert, { tone: 'danger' }, message);

/** Siempre ocupa su sitio: si apareciera de golpe, React remontaría los campos y se perdería lo escrito. */
export const notice = (message: string) => h('div', { class: 'sl-notice' }, failure(message));

export const placeholder = (label: string, lines = 3) =>
  h('div', { class: 'sl-loading', role: 'status', 'aria-label': label }, Array.from({ length: lines }, (_, n) => use(Skeleton, { width: n === lines - 1 ? '60%' : '100%', height: '1.25rem' })));

/** Error, carga y vacío, en ese orden; si no toca ninguno, el contenido. */
export function stateful(p: States, empty: boolean, content: () => Child): Child {
  if (p.error) return failure(p.error);
  if (p.loading) return placeholder(p.loadingLabel);
  if (empty) return use(Empty, { title: p.emptyTitle }, slot('empty'));
  return content();
}
