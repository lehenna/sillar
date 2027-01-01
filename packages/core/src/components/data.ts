import { define, part, use } from '../component.js';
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
/* Pieces of a card, to go inside Card. */
export const CardHeader = part('Card', 'CardHeader', {}, () => h('header', {}, slot()));
export const CardTitle = part('Card', 'CardTitle', { icon: '' }, (p) => h('h3', {}, p.icon && icon(p.icon, 18), slot()));
export const CardDescription = part('Card', 'CardDescription', {}, () => h('p', {}, slot()));
export const CardContent = part('Card', 'CardContent', {}, () => h('div', {}, slot()));
export const CardFooter = part('Card', 'CardFooter', {}, () => h('footer', {}, slot()));
export const Card = define('Card', { interactive: false }, (p) => h('div', { 'data-interactive': p.interactive ? 'true' : undefined }, region('header', 'header'), slot(), region('footer', 'footer')), {
  children: 'Card body',
  slots: { header: 'Title', footer: 'Actions' },
});
export const Avatar = define('Avatar', { name: '', src: '', size: 'md' as 'sm' | 'md' | 'lg' }, (p) => h('span', { 'data-size': p.size, role: 'img', 'aria-label': p.name }, p.src ? h('img', { src: p.src, alt: '' }) : letter(p.name)), { props: { name: 'Ada' } });
export const AvatarStackRoot = part('AvatarStack', 'AvatarStackRoot', {}, () => h('div', { class: 'sl-avatar-stack' }, slot()));
export const AvatarStack = define('AvatarStack', { names: [] as string[], max: 4 }, (p) =>
  use(AvatarStackRoot, {}, [p.names.slice(0, p.max).map((n) => use(Avatar, { name: n, 'data-tip': n })), p.names.length > p.max && h('span', { class: 'sl-avatar' }, `+${p.names.length - p.max}`)]),
  { props: { names: ['Ada', 'Grace', 'Alan', 'Edsger', 'Barbara'] } });
export const Door = define('Door', { name: '', hue: 170 }, (p) => h('span', { 'aria-hidden': 'true', style: { '--sl-door-hue': p.hue } }, letter(p.name)), { props: { name: 'Store' } });
export const TableRoot = part('Table', 'TableRoot', { sortable: false }, (p) => h('div', { class: 'sl-table', 'data-sl': p.sortable ? 'sort' : undefined }, h('table', {}, slot())));
export const TableCaption = part('Table', 'TableCaption', {}, () => h('caption', {}, slot()));
export const TableHeader = part('Table', 'TableHeader', {}, () => h('thead', {}, h('tr', {}, slot())));
export const TableHead = part('Table', 'TableHead', { sortable: false }, (p) => h('th', { scope: 'col', $rest: true }, p.sortable ? h('button', { type: 'button' }, slot()) : slot()));
export const TableBody = part('Table', 'TableBody', {}, () => h('tbody', {}, slot()));
export const TableRow = part('Table', 'TableRow', {}, () => h('tr', {}, slot()));
export const TableCell = part('Table', 'TableCell', { header: false }, (p) => h(p.header ? 'th' : 'td', { scope: p.header ? 'row' : undefined }, slot()));
export const Table = define('Table', { columns: [] as string[], rows: [] as string[][], sortable: false, caption: '' }, (p) =>
  use(TableRoot, { sortable: p.sortable }, [
    p.caption && use(TableCaption, {}, p.caption),
    use(TableHeader, {}, p.columns.map((c) => use(TableHead, { sortable: p.sortable }, c))),
    use(TableBody, {}, p.rows.map((r) => use(TableRow, {}, r.map((cell) => use(TableCell, {}, cell))))),
  ]),
  { props: { columns: ['Name', 'Size'], rows: [['b.png', '2 KB'], ['a.txt', '1 KB']], sortable: true } });
export const DescriptionListRoot = part('DescriptionList', 'DescriptionListRoot', {}, () => h('dl', { class: 'sl-description-list' }, slot()));
export const DescriptionListItem = part('DescriptionList', 'DescriptionListItem', { label: '' }, (p) => h('div', {}, h('dt', {}, p.label), h('dd', {}, slot())), { props: { label: 'One' } });
export const DescriptionList = define('DescriptionList', { items: entries }, (p) => use(DescriptionListRoot, {}, p.items.map((i) => use(DescriptionListItem, { label: i.label }, i.value ?? ''))), { props: { items: sample } });
export const List = define('List', { items: [] as string[] }, (p) => h('ul', {}, p.items.map((i) => h('li', {}, i)), slot()), { props: { items: ['First row', 'Second row'] } });
export const ListRow = define('ListRow', { title: '', text: '' }, (p) => h('li', {}, region('leading', 'div'), h('div', { class: 'sl-row-main' }, h('b', {}, p.title), p.text && h('span', {}, p.text)), region('actions', 'div', { class: 'sl-actions' })), {
  props: { title: 'photo.png', text: '24 KB' },
});
export const SettingRow = define('SettingRow', { title: '', text: '' }, (p) => h('div', {}, h('div', {}, h('h3', {}, p.title), p.text && h('p', {}, p.text)), slot()), { props: { title: 'CDN', text: 'Serve published folders.' }, children: 'Control' });
export const Stat = define('Stat', { label: '', value: '', change: '', tone: 'success' as Tone }, (p) => h('div', {}, h('span', {}, p.label), h('strong', {}, p.value), p.change && h('em', { 'data-tone': p.tone }, p.change)), { props: { label: 'Downloads', value: '12,430', change: '+8%' } });
export const Progress = define('Progress', { value: 0, max: 100, label: 'Progress' }, (p) => h('div', { role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': p.max, 'aria-valuenow': p.value, style: { '--sl-value': (p.value / p.max) * 100 } }, h('i', {})), { props: { value: 60 } });
const meterTone = (value: number, max: number) => {
  if (value >= max * 0.8) return 'danger';
  return value >= max * 0.5 ? 'warning' : 'success';
};
export const Meter = define('Meter', { value: 0, max: 100, label: 'Usage' }, (p) => h('div', { role: 'meter', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': p.max, 'aria-valuenow': p.value, 'data-tone': meterTone(p.value, p.max), style: { '--sl-value': (p.value / p.max) * 100 } }, h('i', {})), { props: { value: 30 } });
export const ProgressRing = define('ProgressRing', { value: 0, label: 'Progress' }, (p) => h('div', { role: 'progressbar', 'aria-label': p.label, 'aria-valuenow': p.value, style: { '--sl-value': p.value } }, h('span', {}, `${p.value}%`)), { props: { value: 72 } });
export const TimelineRoot = part('Timeline', 'TimelineRoot', {}, () => h('ol', { class: 'sl-timeline' }, slot()));
export const TimelineItem = part('Timeline', 'TimelineItem', { time: '', title: '' }, (p) => h('li', {}, h('time', {}, p.time), h('b', {}, p.title), slot()), { props: { time: '1', title: 'One' } });
export const Timeline = define('Timeline', { items: entries }, (p) => use(TimelineRoot, {}, p.items.map((i) => use(TimelineItem, { time: i.value ?? '', title: i.label }, i.text ? h('p', {}, i.text) : ''))), { props: { items: sample } });
export const StepsRoot = part('Steps', 'StepsRoot', {}, () => h('ol', { class: 'sl-steps' }, slot()));
export const StepsItem = part('Steps', 'StepsItem', { state: 'next' as 'done' | 'current' | 'next', number: '' as string | number }, (p) =>
  h('li', { 'data-state': p.state, 'aria-current': p.state === 'current' ? 'step' : undefined }, h('span', {}, p.state === 'done' ? icon('check', 14) : p.number), slot()), { props: { number: 1 }, choices: { state: ['done', 'current', 'next'] } });
const stepState = (index: number, current: number) => {
  if (index < current) return 'done';
  return index === current ? 'current' : 'next';
};
export const Steps = define('Steps', { items: entries, current: 0 }, (p) => use(StepsRoot, {}, p.items.map((i, n) => use(StepsItem, { state: stepState(n, p.current), number: n + 1 }, i.label))), { props: { items: sample, current: 1 } });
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
export const TreeRoot = part('Tree', 'TreeRoot', {}, () => h('ul', { class: 'sl-tree' }, slot()));
export const TreeFolder = part('Tree', 'TreeFolder', { label: '', open: true, icon: 'folder' }, (p) => h('li', {}, h('details', { open: p.open || undefined }, h('summary', {}, icon(p.icon, 14), p.label), h('ul', {}, slot()))), { props: { label: 'src' } });
export const TreeFile = part('Tree', 'TreeFile', { icon: 'file' }, (p) => h('li', {}, icon(p.icon, 14), slot()));
export const Tree = define('Tree', { nodes: [] as { label: string; children?: string[] }[] }, (p) =>
  use(TreeRoot, {}, p.nodes.map((n) => (n.children ? use(TreeFolder, { label: n.label }, n.children.map((c) => use(TreeFile, {}, c))) : use(TreeFile, {}, n.label)))),
  { props: { nodes: [{ label: 'src', children: ['index.ts'] }, { label: 'README.md' }] } });
export const GalleryRoot = part('Gallery', 'GalleryRoot', {}, () => h('div', { class: 'sl-gallery', 'data-sl': 'lightbox' }, slot(), h('dialog', {}, h('img', { alt: '' }))));
export const GalleryItem = part('Gallery', 'GalleryItem', { src: '', alt: '' }, (p) => h('button', { type: 'button' }, h('img', { src: p.src, alt: p.alt, loading: 'lazy' }), slot()), { props: { src: 'a.png', alt: 'A' }, children: '' });
export const Gallery = define('Gallery', { images: [] as { src: string; alt: string }[] }, (p) => use(GalleryRoot, {}, p.images.map((i) => use(GalleryItem, { src: i.src, alt: i.alt }))), {
  props: { images: [{ src: 'a.png', alt: 'A' }] },
});

export interface Person {
  name: string;
  text?: string;
  value?: string;
}
const people = [] as Person[];
const team: Person[] = [{ name: 'Ada', text: 'Engineer', value: '1,240' }, { name: 'Grace', text: 'Admiral', value: '1,105' }, { name: 'Alan', text: 'Researcher', value: '980' }];
const face = (name: string) => use(Avatar, { name, size: 'sm' });

export const LeaderboardRoot = part('Leaderboard', 'LeaderboardRoot', { label: 'Leaderboard' }, (p) => h('ol', { class: 'sl-leaderboard', 'aria-label': p.label }, slot()));
export const LeaderboardItem = part('Leaderboard', 'LeaderboardItem', { rank: 1, name: '', value: '' }, (p) =>
  h('li', {}, h('b', { 'data-rank': p.rank }, p.rank), face(p.name), h('span', {}, p.name, slot()), h('strong', {}, p.value)), { props: { name: 'Ada', value: '1,240' }, children: '' });
export const Leaderboard = define('Leaderboard', { items: people, label: 'Leaderboard' }, (p) =>
  use(LeaderboardRoot, { label: p.label }, p.items.map((i, n) => use(LeaderboardItem, { rank: n + 1, name: i.name, value: i.value ?? '' }))),
  { props: { items: team } });
export const UserListRoot = part('UserList', 'UserListRoot', {}, () => h('ul', { class: 'sl-user-list' }, slot()));
export const UserListItem = part('UserList', 'UserListItem', { name: '', text: '', value: '' }, (p) =>
  h('li', {}, face(p.name), h('div', {}, h('b', {}, p.name), p.text && h('span', {}, p.text)), p.value && h('em', {}, p.value), slot()), { props: { name: 'Ada', text: 'Engineer' }, children: '' });
export const UserList = define('UserList', { items: people }, (p) =>
  use(UserListRoot, {}, p.items.map((i) => use(UserListItem, { name: i.name, text: i.text ?? '', value: i.value ?? '' }))),
  { props: { items: team } });
export const FileListRoot = part('FileList', 'FileListRoot', {}, () => h('ul', { class: 'sl-file-list' }, slot()));
export const FileListItem = part('FileList', 'FileListItem', { name: '', size: '', href: '', icon: 'file', downloadLabel: 'Download' }, (p) =>
  h('li', {}, icon(p.icon, 18), h('span', {}, p.name), p.size && h('small', {}, p.size), p.href && h('a', { href: p.href, download: '', 'aria-label': `${p.downloadLabel} ${p.name}` }, icon('download', 16)), slot()), { props: { name: 'report.pdf', size: '240 KB' }, children: '' });
export const FileList = define('FileList', { files: [] as { name: string; size?: string; href?: string }[], downloadLabel: 'Download' }, (p) =>
  use(FileListRoot, {}, p.files.map((f) => use(FileListItem, { name: f.name, size: f.size ?? '', href: f.href ?? '', downloadLabel: p.downloadLabel }))),
  { props: { files: [{ name: 'report.pdf', size: '240 KB', href: '#' }, { name: 'photo.png', size: '1.2 MB' }] } });
export const KanbanBoardRoot = part('KanbanBoard', 'KanbanBoardRoot', { label: 'Board' }, (p) => h('div', { class: 'sl-kanban-board', role: 'group', 'aria-label': p.label, tabindex: '0' }, slot()));
export const KanbanColumn = part('KanbanBoard', 'KanbanColumn', { title: '', tone: 'neutral' as Tone, count: '' as string | number }, (p) =>
  h('section', { 'data-tone': p.tone }, h('h3', {}, p.title, p.count !== '' && h('span', {}, p.count)), h('ul', {}, slot())), { props: { title: 'To do', count: 1 } });
export const KanbanCard = part('KanbanBoard', 'KanbanCard', { title: '', text: '' }, (p) => h('li', {}, h('b', {}, p.title), p.text && h('p', {}, p.text), slot()), { props: { title: 'Write docs' }, children: '' });
export const KanbanBoard = define('KanbanBoard', { columns: [] as { title: string; tone?: Tone; cards: { title: string; text?: string }[] }[], label: 'Board' }, (p) =>
  use(KanbanBoardRoot, { label: p.label }, p.columns.map((c) => use(KanbanColumn, { title: c.title, tone: c.tone ?? 'neutral', count: c.cards.length }, c.cards.map((card) => use(KanbanCard, { title: card.title, text: card.text ?? '' }))))),
  { props: { columns: [{ title: 'To do', cards: [{ title: 'Write docs' }, { title: 'Add charts', text: 'Bars and lines.' }] }, { title: 'Doing', tone: 'warning', cards: [{ title: 'Review' }] }, { title: 'Done', tone: 'success', cards: [{ title: 'Publish' }] }] } });
export const ComparisonTable = define('ComparisonTable', { plans: [] as string[], features: [] as { name: string; values: (string | boolean)[] }[], featureLabel: 'Feature', yesLabel: 'Yes', noLabel: 'No' }, (p) =>
  h('div', {}, h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, p.featureLabel), p.plans.map((plan) => h('th', { scope: 'col' }, plan)))),
    h('tbody', {}, p.features.map((f) => h('tr', {}, h('th', { scope: 'row' }, f.name), f.values.map((v) => h('td', { 'data-yes': typeof v === 'boolean' ? String(v) : undefined }, typeof v === 'boolean' ? h('span', { role: 'img', 'aria-label': v ? p.yesLabel : p.noLabel }, icon(v ? 'check' : 'x', 16)) : v))))))),
  { props: { plans: ['Free', 'Pro'], features: [{ name: 'Projects', values: ['3', 'Unlimited'] }, { name: 'Support', values: [false, true] }] } });
export const ChangelogRoot = part('Changelog', 'ChangelogRoot', {}, () => h('div', { class: 'sl-changelog' }, slot()));
export const ChangelogRelease = part('Changelog', 'ChangelogRelease', { version: '', date: '' }, (p) => h('article', {}, h('header', {}, h('h3', {}, p.version), h('time', {}, p.date)), h('ul', {}, slot())), { props: { version: '1.0.0', date: '2027-01-12' } });
export const Changelog = define('Changelog', { releases: [] as { version: string; date: string; changes: string[] }[] }, (p) =>
  use(ChangelogRoot, {}, p.releases.map((r) => use(ChangelogRelease, { version: r.version, date: r.date }, r.changes.map((c) => h('li', {}, c))))),
  { props: { releases: [{ version: '1.2.0', date: '2027-01-12', changes: ['Charts', 'New forms'] }, { version: '1.1.0', date: '2027-01-02', changes: ['Themes'] }] } });
export const AgendaRoot = part('Agenda', 'AgendaRoot', { label: 'Schedule' }, (p) => h('ul', { class: 'sl-agenda', 'aria-label': p.label }, slot()));
export const AgendaItem = part('Agenda', 'AgendaItem', { time: '', title: '', place: '', tone: 'accent' as Tone }, (p) =>
  h('li', { 'data-tone': p.tone }, h('time', {}, p.time), h('div', {}, h('b', {}, p.title), p.place && h('span', {}, p.place), slot())), { props: { time: '09:00', title: 'Standup' }, children: '' });
export const Agenda = define('Agenda', { events: [] as { time: string; title: string; place?: string; tone?: Tone }[], label: 'Schedule' }, (p) =>
  use(AgendaRoot, { label: p.label }, p.events.map((e) => use(AgendaItem, { time: e.time, title: e.title, place: e.place ?? '', tone: e.tone ?? 'accent' }))),
  { props: { events: [{ time: '09:00', title: 'Standup', place: 'Room 2' }, { time: '14:00', title: 'Release', tone: 'success' }] } });
export const ChatBubble = define('ChatBubble', { author: '', time: '', own: false }, (p) =>
  h('div', { 'data-own': p.own ? 'true' : undefined }, !p.own && face(p.author), h('div', {}, h('small', {}, p.author, p.time && ` · ${p.time}`), h('p', {}, slot()))),
  { props: { author: 'Ada', time: '10:24' }, children: 'The build is green.' });
export const ChatThread = define('ChatThread', { messages: [] as { author: string; text: string; time?: string; own?: boolean }[], label: 'Conversation' }, (p) =>
  h('div', { role: 'log', 'aria-label': p.label, tabindex: '0' }, p.messages.map((m) => use(ChatBubble, { author: m.author, time: m.time ?? '', own: m.own ?? false }, m.text)), slot()),
  { props: { messages: [{ author: 'Ada', text: 'Ready?', time: '10:20' }, { author: 'Me', text: 'Shipping now.', time: '10:21', own: true }] } });
export const Stars = define('Stars', { value: 0, max: 5, label: 'Rating' }, (p) =>
  h('span', { role: 'img', 'aria-label': `${p.label}: ${p.value} / ${p.max}` }, Array.from({ length: p.max }, (_, n) => h('i', { 'data-on': n < Math.round(p.value) ? 'true' : undefined }, icon('star', 16)))),
  { props: { value: 4 } });
export const CartLine = define('CartLine', { title: '', text: '', price: '', quantity: 1, image: '', quantityLabel: 'Quantity' }, (p) =>
  h('div', {}, p.image ? h('img', { src: p.image, alt: '' }) : icon('image', 24), h('div', {}, h('b', {}, p.title), p.text && h('span', {}, p.text), h('small', {}, `${p.quantityLabel}: ${p.quantity}`)), h('strong', {}, p.price), region('actions', 'div', { class: 'sl-actions' })),
  { props: { title: 'Notebook', text: 'A5, dotted', price: '$9', quantity: 2 } });
export const OrderSummaryRoot = part('OrderSummary', 'OrderSummaryRoot', { totalLabel: 'Total', total: '' }, (p) =>
  h('div', { class: 'sl-order-summary' }, h('dl', {}, slot(), h('div', { class: 'sl-total' }, h('dt', {}, p.totalLabel), h('dd', {}, p.total))), region('actions', 'div')), { props: { total: '$22' } });
export const OrderSummaryLine = part('OrderSummary', 'OrderSummaryLine', { label: '' }, (p) => h('div', {}, h('dt', {}, p.label), h('dd', {}, slot())), { props: { label: 'Subtotal' } });
export const OrderSummary = define('OrderSummary', { lines: entries, totalLabel: 'Total', total: '' }, (p) =>
  h('div', {}, h('dl', {}, p.lines.map((l) => use(OrderSummaryLine, { label: l.label }, l.value ?? '')), h('div', { class: 'sl-total' }, h('dt', {}, p.totalLabel), h('dd', {}, p.total))), slot()),
  { props: { lines: [{ label: 'Subtotal', value: '$18' }, { label: 'Shipping', value: '$4' }], total: '$22' } });

export const UsageBar = define('UsageBar', { label: '', used: 0, limit: 100, unit: '' }, (p) =>
  h('div', { 'data-full': p.used >= p.limit ? 'true' : undefined }, h('p', {}, h('b', {}, p.label), h('span', {}, `${p.used} / ${p.limit}${p.unit && ` ${p.unit}`}`)), h('div', { role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': p.limit, 'aria-valuenow': p.used, style: { '--sl-value': Math.min(100, Math.round((p.used / (p.limit || 1)) * 100)) } }, h('i', {}))),
  { props: { label: 'Storage', used: 6, limit: 10, unit: 'GB' } });
export const DeviceRow = define('DeviceRow', { name: '', text: '', current: false, currentLabel: 'This device', revokeLabel: 'Sign out' }, (p) =>
  h('div', {}, icon('monitor', 22), h('div', {}, h('b', {}, p.name), p.text && h('span', {}, p.text)), p.current ? h('em', {}, p.currentLabel) : h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'data-size': 'sm', value: p.name }, p.revokeLabel)),
  { props: { name: 'Windows · Chrome', text: 'Arequipa, 2 h ago' } });
export const SecretValue = define('SecretValue', { label: '', preview: '', value: '', copyLabel: 'Copy' }, (p) =>
  h('div', {}, h('span', {}, p.label), h('code', {}, p.preview), p.value && h('button', { type: 'button', 'data-sl': 'copy', 'data-text': p.value, 'aria-label': `${p.copyLabel} ${p.label}` }, icon('copy', 14))),
  { props: { label: 'API key', preview: 'sk_••••4f2a', value: 'sk_test_example_4f2a' } });
export const SearchResult = define('SearchResult', { title: '', href: '#', path: '', kind: '' }, (p) =>
  h('a', { href: p.href }, p.kind && h('small', {}, p.kind), h('b', {}, p.title), p.path && h('span', {}, p.path), h('p', {}, slot())),
  { props: { title: 'Theming', path: '/docs/theming', kind: 'Guide' }, children: 'Change the look with tokens.' });
