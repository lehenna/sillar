import { h, type Element } from './node.js';

/** Today's "YYYY-MM". */
export const thisMonth = (today = new Date()) => `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

/** Everything visible in a month: used by the server and the browser. */
export function monthView(month: string, value: string, locale: string) {
  const [year, number] = month.split('-').map(Number) as [number, number];
  const offset = (new Date(year, number - 1, 1).getDay() + 6) % 7; // week starting on Monday
  const length = new Date(year, number, 0).getDate();
  const days = Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const active = days.includes(value) ? value : days[0]!;
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(year, number - 1, 1));
  return { title, offset, days, active };
}

export function dayButtons(month: string, value: string, locale: string): Element[] {
  const { offset, days, active } = monthView(month, value, locale);
  return days.map((date, i) =>
    h('button', { type: 'button', 'data-date': date, 'aria-label': `${i + 1}, ${date}`, 'aria-pressed': date === value ? 'true' : 'false', tabindex: date === active ? '0' : '-1', style: i === 0 ? `grid-column-start:${offset + 1}` : undefined }, String(i + 1)),
  );
}
