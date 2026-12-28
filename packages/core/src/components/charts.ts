/*
 * Gráficas: solo marcado y SVG, sin JavaScript. Las barras son listas que se
 * leen tal cual; las dibujadas llevan sus datos en el nombre accesible.
 */
import { define } from '../component.js';
import { h, type Child } from '../node.js';

export interface Point {
  label: string;
  value: number;
}
export interface Series {
  label: string;
  values: number[];
}
const points = [] as Point[];
const sample: Point[] = [{ label: 'Jan', value: 30 }, { label: 'Feb', value: 52 }, { label: 'Mar', value: 41 }, { label: 'Apr', value: 68 }];
const series: Series[] = [{ label: 'Web', values: [30, 42, 36] }, { label: 'App', values: [18, 26, 44] }];

const top = (values: number[]) => Math.max(...values, 0) || 1;
const sum = (list: Point[]) => list.reduce((total, p) => total + p.value, 0) || 1;
const share = (value: number, max: number) => Math.round((Math.max(value, 0) / max) * 1000) / 10;
/** El color por turno; el nombre y la cifra van siempre al lado. */
const hue = (n: number) => ({ 'data-series': (n % 6) + 1 });
const summary = (label: string, list: Point[]) => `${label}: ${list.map((p) => `${p.label} ${p.value}`).join(', ')}`;

const legend = (entries: { label: string; value?: number | string }[]) =>
  h('ul', { class: 'sl-legend' }, entries.map((e, n) => h('li', hue(n), h('i', {}), h('span', {}, e.label), e.value !== undefined && h('b', {}, e.value))));

export const ChartLegend = define('ChartLegend', { items: points }, (p) => h('div', {}, legend(p.items)), { props: { items: sample } });

export const BarChart = define('BarChart', { data: points, label: 'Bar chart' }, (p) => {
  const max = top(p.data.map((d) => d.value));
  return h('ul', { 'aria-label': p.label }, p.data.map((d, n) => h('li', hue(n), h('span', {}, d.label), h('i', { style: { '--sl-value': share(d.value, max) } }), h('b', {}, d.value))));
}, { props: { data: sample } });

export const ColumnChart = define('ColumnChart', { data: points, label: 'Column chart' }, (p) => {
  const max = top(p.data.map((d) => d.value));
  return h('ul', { 'aria-label': p.label }, p.data.map((d) => h('li', {}, h('b', {}, d.value), h('i', { style: { '--sl-value': share(d.value, max) } }), h('span', {}, d.label))));
}, { props: { data: sample } });

export const GroupedColumns = define('GroupedColumns', { labels: [] as string[], series: [] as Series[], label: 'Grouped columns' }, (p) => {
  const max = top(p.series.flatMap((s) => s.values));
  return h('div', {},
    h('ul', { class: 'sl-groups', 'aria-label': p.label }, p.labels.map((name, at) => h('li', {}, h('div', {}, p.series.map((s, n) => h('i', { ...hue(n), role: 'img', 'aria-label': `${s.label} ${s.values[at] ?? 0}`, style: { '--sl-value': share(s.values[at] ?? 0, max) } }))), h('span', {}, name)))),
    legend(p.series));
}, { props: { labels: ['Q1', 'Q2', 'Q3'], series } });

export const StackedBar = define('StackedBar', { data: points, label: 'Distribution' }, (p) =>
  h('div', {}, h('div', { class: 'sl-stack-track', role: 'img', 'aria-label': summary(p.label, p.data) }, p.data.map((d, n) => h('i', { ...hue(n), style: { '--sl-value': share(d.value, sum(p.data)) } }))), legend(p.data)),
  { props: { data: sample } });

/** Los puntos de una línea dentro de un lienzo de 100 × 40. */
const path = (values: number[]) => {
  const max = top(values);
  const step = values.length > 1 ? 100 / (values.length - 1) : 0;
  return values.map((value, n) => `${Math.round(n * step * 10) / 10},${Math.round((38 - (Math.max(value, 0) / max) * 36) * 10) / 10}`).join(' ');
};
const canvas = (...shapes: Child[]) => h('svg', { viewBox: '0 0 100 40', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, shapes);
const line = (values: number[]) => h('polyline', { points: path(values), fill: 'none', 'vector-effect': 'non-scaling-stroke' });
const area = (values: number[]) => h('polygon', { points: `0,40 ${path(values)} 100,40` });
const axis = (data: Point[]) => h('div', { class: 'sl-axis', 'aria-hidden': 'true' }, data.map((d) => h('span', {}, d.label)));

export const LineChart = define('LineChart', { data: points, label: 'Line chart' }, (p) =>
  h('div', { role: 'img', 'aria-label': summary(p.label, p.data) }, canvas(line(p.data.map((d) => d.value))), axis(p.data)), { props: { data: sample } });
export const AreaChart = define('AreaChart', { data: points, label: 'Area chart' }, (p) =>
  h('div', { role: 'img', 'aria-label': summary(p.label, p.data) }, canvas(area(p.data.map((d) => d.value)), line(p.data.map((d) => d.value))), axis(p.data)), { props: { data: sample } });
export const Sparkline = define('Sparkline', { values: [] as number[], label: 'Trend' }, (p) =>
  h('span', { role: 'img', 'aria-label': `${p.label}: ${p.values.join(', ')}` }, canvas(line(p.values))), { props: { values: [3, 6, 4, 9, 7, 12] } });

export const DonutChart = define('DonutChart', { data: points, label: 'Donut chart', total: '' }, (p) => {
  const all = sum(p.data);
  let before = 0;
  const arcs = p.data.map((d, n) => {
    const size = share(d.value, all);
    const arc = h('circle', { ...hue(n), cx: 21, cy: 21, r: 15.9155, fill: 'none', 'stroke-width': 6, 'stroke-dasharray': `${size} ${100 - size}`, 'stroke-dashoffset': 25 - before });
    before += size;
    return arc;
  });
  return h('div', {}, h('div', { class: 'sl-donut', role: 'img', 'aria-label': summary(p.label, p.data) }, h('svg', { viewBox: '0 0 42 42', 'aria-hidden': 'true' }, arcs), p.total && h('b', {}, p.total)), legend(p.data));
}, { props: { data: sample, total: '191' } });

export const PieChart = define('PieChart', { data: points, label: 'Pie chart' }, (p) => {
  const all = sum(p.data);
  let before = 0;
  const stops = p.data.map((d, n) => `var(--sl-series-${(n % 6) + 1}) ${before}% ${(before += share(d.value, all))}%`);
  return h('div', {}, h('div', { class: 'sl-pie', role: 'img', 'aria-label': summary(p.label, p.data), style: { background: `conic-gradient(${stops.join(', ')})` } }), legend(p.data));
}, { props: { data: sample } });

export const RadialBars = define('RadialBars', { data: points, max: 100, label: 'Progress' }, (p) =>
  h('ul', { 'aria-label': p.label }, p.data.map((d, n) => h('li', hue(n), h('div', { style: { '--sl-value': share(d.value, p.max) } }, h('b', {}, d.value)), h('span', {}, d.label)))),
  { props: { data: sample } });

export const Heatmap = define('Heatmap', { columns: [] as string[], rows: [] as Series[], label: 'Heatmap' }, (p) => {
  const max = top(p.rows.flatMap((r) => r.values));
  return h('div', {}, h('table', {}, h('caption', { class: 'sl-visually-hidden' }, p.label),
    h('thead', {}, h('tr', {}, h('td', {}), p.columns.map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, p.rows.map((r) => h('tr', {}, h('th', { scope: 'row' }, r.label), r.values.map((v) => h('td', { style: { '--sl-value': share(v, max) } }, v)))))));
}, { props: { columns: ['Mon', 'Tue', 'Wed'], rows: series } });
