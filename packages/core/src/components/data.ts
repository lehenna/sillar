import { define } from '../component.js';
import { calendar } from './calendar.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | (string & {});
const tone = 'neutral' as Tone;
export interface Entry {
  label: string;
  value?: string;
  text?: string;
}
const entries = [] as Entry[];
const sample: Entry[] = [{ label: 'One', value: '1', text: 'First' }, { label: 'Two', value: '2', text: 'Second' }];
const letter = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?';

export const Badge = define('Badge', { tone }, (p) => h('span', { 'data-tone': p.tone }, slot()), { props: { tone: 'accent' }, children: 'new' });
export const Tag = define('Tag', { tone, removable: false, removeLabel: 'Remove' }, (p) => h('span', { 'data-tone': p.tone, 'data-sl': p.removable ? 'dismiss' : undefined }, slot(), p.removable && h('button', { type: 'button', 'data-dismiss': '', 'aria-label': p.removeLabel }, icon('x', 12))), {
  props: { removable: true },
  children: 'design',
});
export const StatusDot = define('StatusDot', { tone: 'success' as Tone, label: '', pulse: false }, (p) => h('span', { 'data-tone': p.tone, 'data-pulse': p.pulse ? 'true' : undefined }, h('i', {}), p.label), { props: { label: 'Online', pulse: true } });
export const Card = define('Card', { interactive: false }, (p) => h('div', { 'data-interactive': p.interactive ? 'true' : undefined }, region('header', 'header'), slot(), region('footer', 'footer')), {
  children: 'Card body',
  slots: { header: 'Title', footer: 'Actions' },
});
export const Avatar = define('Avatar', { name: '', src: '', size: 'md' as 'sm' | 'md' | 'lg' }, (p) => h('span', { 'data-size': p.size, role: 'img', 'aria-label': p.name }, p.src ? h('img', { src: p.src, alt: '' }) : letter(p.name)), { props: { name: 'Ada' } });
export const AvatarStack = define('AvatarStack', { names: [] as string[], max: 4 }, (p) =>
  h('div', {}, p.names.slice(0, p.max).map((n) => h('span', { class: 'sl-avatar', role: 'img', 'aria-label': n, 'data-tip': n }, letter(n))), p.names.length > p.max && h('span', { class: 'sl-avatar' }, `+${p.names.length - p.max}`)),
  { props: { names: ['Ada', 'Grace', 'Alan', 'Edsger', 'Barbara'] } });
export const Door = define('Door', { name: '', hue: 170 }, (p) => h('span', { 'aria-hidden': 'true', style: { '--sl-door-hue': p.hue } }, letter(p.name)), { props: { name: 'Store' } });
export const Table = define('Table', { columns: [] as string[], rows: [] as string[][], sortable: false, caption: '' }, (p) =>
  h('div', { 'data-sl': p.sortable ? 'sort' : undefined }, h('table', {}, p.caption && h('caption', {}, p.caption), h('thead', {}, h('tr', {}, p.columns.map((c) => h('th', { scope: 'col' }, p.sortable ? h('button', { type: 'button' }, c) : c)))), h('tbody', {}, p.rows.map((r) => h('tr', {}, r.map((cell) => h('td', {}, cell))))))),
  { props: { columns: ['Name', 'Size'], rows: [['b.png', '2 KB'], ['a.txt', '1 KB']], sortable: true } });
export const DescriptionList = define('DescriptionList', { items: entries }, (p) => h('dl', {}, p.items.map((i) => h('div', {}, h('dt', {}, i.label), h('dd', {}, i.value ?? '')))), { props: { items: sample } });
export const List = define('List', { items: [] as string[] }, (p) => h('ul', {}, p.items.map((i) => h('li', {}, i)), slot()), { props: { items: ['First row', 'Second row'] } });
export const ListRow = define('ListRow', { title: '', text: '' }, (p) => h('li', {}, region('leading', 'div'), h('div', { class: 'sl-row-main' }, h('b', {}, p.title), p.text && h('span', {}, p.text)), region('actions', 'div', { class: 'sl-actions' })), {
  props: { title: 'photo.png', text: '24 KB' },
});
export const SettingRow = define('SettingRow', { title: '', text: '' }, (p) => h('div', {}, h('div', {}, h('h3', {}, p.title), p.text && h('p', {}, p.text)), slot()), { props: { title: 'CDN', text: 'Serve published folders.' }, children: 'Control' });
export const Stat = define('Stat', { label: '', value: '', change: '', tone: 'success' as Tone }, (p) => h('div', {}, h('span', {}, p.label), h('strong', {}, p.value), p.change && h('em', { 'data-tone': p.tone }, p.change)), { props: { label: 'Downloads', value: '12,430', change: '+8%' } });
export const Progress = define('Progress', { value: 0, max: 100, label: 'Progress' }, (p) => h('div', { role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': p.max, 'aria-valuenow': p.value, style: { '--sl-value': (p.value / p.max) * 100 } }, h('i', {})), { props: { value: 60 } });
export const Meter = define('Meter', { value: 0, max: 100, label: 'Usage' }, (p) => h('div', { role: 'meter', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': p.max, 'aria-valuenow': p.value, 'data-tone': p.value >= p.max * 0.8 ? 'danger' : p.value >= p.max * 0.5 ? 'warning' : 'success', style: { '--sl-value': (p.value / p.max) * 100 } }, h('i', {})), { props: { value: 30 } });
export const ProgressRing = define('ProgressRing', { value: 0, label: 'Progress' }, (p) => h('div', { role: 'progressbar', 'aria-label': p.label, 'aria-valuenow': p.value, style: { '--sl-value': p.value } }, h('span', {}, `${p.value}%`)), { props: { value: 72 } });
export const Timeline = define('Timeline', { items: entries }, (p) => h('ol', {}, p.items.map((i) => h('li', {}, h('time', {}, i.value ?? ''), h('b', {}, i.label), i.text && h('p', {}, i.text)))), { props: { items: sample } });
export const Steps = define('Steps', { items: entries, current: 0 }, (p) => h('ol', {}, p.items.map((i, n) => h('li', { 'data-state': n < p.current ? 'done' : n === p.current ? 'current' : 'next', 'aria-current': n === p.current ? 'step' : undefined }, h('span', {}, n < p.current ? icon('check', 14) : n + 1), i.label))), { props: { items: sample, current: 1 } });
export const Empty = define('Empty', { title: '', icon: 'folder' }, (p) => h('div', {}, icon(p.icon, 32), h('p', { class: 'sl-empty-title' }, p.title), slot()), { props: { title: 'Nothing yet' }, children: 'Add one.' });
export const Skeleton = define('Skeleton', { width: '100%', height: '1rem' }, (p) => h('span', { 'aria-hidden': 'true', style: { width: p.width, height: p.height } }));
export const Figure = define('Figure', { src: '', alt: '', caption: '' }, (p) => h('figure', {}, h('img', { src: p.src, alt: p.alt, loading: 'lazy' }), p.caption && h('figcaption', {}, p.caption)), { props: { src: 'a.png', alt: 'A', caption: 'Figure 1' } });
export const Price = define('Price', { plan: '', amount: '', period: '/month', features: [] as string[], featured: false }, (p) =>
  h('div', { 'data-featured': p.featured ? 'true' : undefined }, h('h3', {}, p.plan), h('p', {}, h('strong', {}, p.amount), h('span', {}, p.period)), h('ul', {}, p.features.map((f) => h('li', {}, icon('check', 14), f))), slot()),
  { props: { plan: 'Pro', amount: '$5', features: ['Everything'], featured: true }, children: 'Choose' });
export const Testimonial = define('Testimonial', { author: '', role: '' }, (p) => h('figure', {}, h('blockquote', {}, slot()), h('figcaption', {}, h('span', { class: 'sl-avatar' }, letter(p.author)), h('b', {}, p.author), h('small', {}, p.role))), {
  props: { author: 'Ada', role: 'Engineer' },
  children: 'It just works.',
});
export const FeatureCard = define('FeatureCard', { title: '', icon: 'star' }, (p) => h('article', {}, icon(p.icon, 24), h('h3', {}, p.title), h('p', {}, slot())), { props: { title: 'Fast' }, children: 'No runtime.' });
export const ProjectCard = define('ProjectCard', { title: '', href: '#', image: '', tags: [] as string[] }, (p) =>
  h('a', { href: p.href, 'data-sl': 'tilt' }, p.image && h('img', { src: p.image, alt: '', loading: 'lazy' }), h('h3', {}, p.title, icon('arrowRight', 16)), h('p', {}, slot()), h('ul', {}, p.tags.map((t) => h('li', { class: 'sl-tag' }, t)))),
  { props: { title: 'Blobgate', tags: ['go', 's3'] }, children: 'S3 files for your apps.' });
export const Comparison = define('Comparison', { label: 'Compare', before: 'Before', after: 'After' }, (p) =>
  h('div', { 'data-sl': 'comparison' }, h('div', {}, slot('before', p.before)), h('div', {}, slot('after', p.after)), h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': p.label })));
export const Countdown = define('Countdown', { to: '2030-01-01T00:00:00Z' }, (p) => h('time', { datetime: p.to, 'data-sl': 'countdown' }, '--'));
export const Clock = define('Clock', { zone: '' }, (p) => h('time', { 'data-sl': 'clock', 'data-zone': p.zone || undefined }, '--:--'));
export const Calendar = define('Calendar', { value: '', month: '', locale: '', previousLabel: 'Previous month', nextLabel: 'Next month' }, (p) => calendar(p), { props: { month: '2027-01' } });
export const Tree = define('Tree', { nodes: [] as { label: string; children?: string[] }[] }, (p) =>
  h('ul', {}, p.nodes.map((n) => h('li', {}, n.children ? h('details', { open: true }, h('summary', {}, icon('folder', 14), n.label), h('ul', {}, n.children.map((c) => h('li', {}, icon('file', 14), c)))) : [icon('file', 14), n.label]))),
  { props: { nodes: [{ label: 'src', children: ['index.ts'] }, { label: 'README.md' }] } });
export const Gallery = define('Gallery', { images: [] as { src: string; alt: string }[] }, (p) => h('div', { 'data-sl': 'lightbox' }, p.images.map((i) => h('button', { type: 'button' }, h('img', { src: i.src, alt: i.alt, loading: 'lazy' }))), h('dialog', {}, h('img', { alt: '' }))), {
  props: { images: [{ src: 'a.png', alt: 'A' }] },
});
