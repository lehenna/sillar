import { dayButtons, monthView, thisMonth } from '../calendar.js';
import { icon } from '../icons.js';
import { h, type Element } from '../node.js';

export interface CalendarProps {
  value: string;
  month: string;
  locale: string;
  previousLabel: string;
  nextLabel: string;
}

export function calendar(p: Partial<CalendarProps> & Pick<CalendarProps, 'previousLabel' | 'nextLabel'>): Element {
  const value = p.value ?? '';
  const month = p.month || value.slice(0, 7) || thisMonth();
  const locale = p.locale || 'en';
  const move = (step: string, label: string, name: string) => h('button', { type: 'button', 'data-move': step, 'aria-label': label }, icon(name, 16));
  return h(
    'div',
    { 'data-sl': 'calendar', 'data-value': value, 'data-month': month, 'data-locale': locale },
    h('div', { class: 'sl-calendar-head' }, move('-1', p.previousLabel, 'chevronLeft'), h('b', { 'aria-live': 'polite' }, monthView(month, value, locale).title), move('1', p.nextLabel, 'chevronRight')),
    h('div', { class: 'sl-calendar-grid', role: 'group' }, dayButtons(month, value, locale)),
  );
}
