/* Bloques: piezas ya armadas. Solo componen; los datos y las reglas son de la aplicación. */
import { define, use, type Component } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot, type Child } from '../node.js';
import { Button, Chip } from './actions.js';
import { ConfirmButton, SocialButtons, SubmitButton } from './buttons.js';
import { Alert, NotificationList } from './feedback.js';
import { notice, stateful, states, type States } from './states.js';
import { Agenda, Avatar, Card, CartLine, ChatThread, DeviceRow, FileList, Leaderboard, OrderSummary, Progress, SearchResult, SecretValue, SettingRow, Stat, Table, Tag, UsageBar, UserList, type Tone } from './data.js';
import { Achievement, CommentThread, Composer, EventCard, FollowCard, Poll, Post } from './social.js';
import { UptimeBar } from './docs.js';
import { AreaChart, BarChart, ColumnChart, DonutChart, LineChart, Sparkline, type Point } from './charts.js';
import { EmailInput, FileDrop, Input, NameFields, UsernameInput, PasswordInput, Rating, SearchInput, Select, Switch, Textarea, type Option } from './forms.js';
import { Divider, Grid, Header } from './layout.js';
import { OrderTracker, PaymentMethods, RatingBreakdown, ReviewCard, ShippingOptions, WishlistItem } from './commerce.js';
import { MediaControls, NowPlaying, Playlist, type Track } from './media.js';
import { Breadcrumbs, type NavItem } from './navigation.js';

export interface Metric {
  label: string;
  value: string;
  change?: string;
  tone?: Tone;
}
const crumbs = [] as NavItem[];
const metrics = [] as Metric[];
const sampleMetrics: Metric[] = [{ label: 'Users', value: '1,204', change: '+8%' }, { label: 'Revenue', value: '$4,310', change: '+3%' }, { label: 'Errors', value: '12', change: '+2', tone: 'danger' }];
const actions = () => region('actions', 'div', { class: 'sl-actions' });
const title = (text: string, note = '') => h('div', { class: 'sl-block-title' }, h('h2', {}, text), note && h('p', {}, note));

export const AppShell = define(
  'AppShell',
  { menuLabel: 'Menu', panelLabel: 'Settings' },
  (p, id) => h('div', {},
    h('header', { class: 'sl-app-bar' },
      h('button', { type: 'button', class: 'sl-app-menu', popovertarget: `${id}-nav`, 'aria-label': p.menuLabel }, icon('menu', 18)),
      slot('header'),
      h('button', { type: 'button', class: 'sl-app-toggle', popovertarget: `${id}-panel`, 'aria-label': p.panelLabel }, icon('settings', 18))),
    h('div', { id: `${id}-nav`, class: 'sl-app-nav', popover: 'auto' }, slot('nav')),
    h('main', { id: 'main' }, slot()),
    h('aside', { id: `${id}-panel`, class: 'sl-app-panel', popover: 'auto', 'aria-label': p.panelLabel }, slot('panel'))),
  { props: { id: 'shell' }, children: 'Content', slots: { header: 'App', nav: 'Sections', panel: 'Options' } },
);

export const PageHeader = define(
  'PageHeader',
  { title: '', text: '', crumbs },
  (p) => h('div', {}, p.crumbs.length > 0 && use(Breadcrumbs, { items: p.crumbs }), use(Header, { title: p.title, text: p.text }, { actions: slot('actions') })),
  { props: { title: 'Projects', text: 'Everything you are working on.', crumbs: [{ label: 'Home', href: '/' }, { label: 'Projects', current: true }] } },
);

export const FilterBar = define(
  'FilterBar',
  { searchLabel: 'Search', filters: [] as string[], label: 'Filters' },
  (p, id) => h('div', {}, use(SearchInput, { id: `${id}-search`, label: p.searchLabel }), h('div', { role: 'group', 'aria-label': p.label, class: 'sl-filter-bar-chips' }, p.filters.map((f) => use(Chip, {}, f))), actions()),
  { props: { id: 'filters', filters: ['Active', 'Archived'] } },
);

export const FormSection = define(
  'FormSection',
  { title: '', text: '', error: '' },
  (p) => h('section', {}, title(p.title, p.text), h('div', { class: 'sl-fields' }, notice(p.error), slot(), actions())),
  { props: { title: 'Profile', text: 'How others see you.' }, children: 'Fields' },
);

export const SettingsGroup = define(
  'SettingsGroup',
  { ...states, title: '', settings: [] as { name: string; title: string; text?: string; checked?: boolean }[] },
  (p) => use(Card, {}, {
    header: h('h2', {}, p.title),
    default: [stateful(p, !p.settings.length, () => p.settings.map((s) => use(SettingRow, { title: s.title, text: s.text ?? '' }, use(Switch, { 'aria-label': s.title, name: s.name, checked: s.checked ?? false })))), slot()],
  }),
  { props: { title: 'Notifications', settings: [{ name: 'email', title: 'Email', text: 'A summary every week.', checked: true }, { name: 'push', title: 'Push' }] } },
);

const framed = (heading: string, text: string, error: string) => use(Card, {}, { header: title(heading, text), default: [notice(error), slot()], footer: slot('footer') });

export const AuthCard = define(
  'AuthCard',
  { title: '', text: '', error: '' },
  (p) => h('div', {}, framed(p.title, p.text, p.error)),
  { props: { title: 'Welcome', text: 'Sign in to continue.' }, children: 'Form', slots: { footer: 'No account yet?' } },
);

/** Lo que comparten los formularios armados. */
const sending = { button: '', action: '', busy: false, error: '', success: '', errors: {} as Record<string, string> };

/** Con "success" el formulario ya cumplió: queda solo el aviso. */
const form = (p: typeof sending, fields: () => Child[]) =>
  h('form', { method: 'post', action: p.action || undefined, 'aria-busy': p.busy ? 'true' : undefined, $rest: true },
    p.success ? use(Alert, { tone: 'success' }, p.success) : [notice(p.error), ...fields(), use(SubmitButton, { busy: p.busy }, p.button)]);

export const LoginForm = define(
  'LoginForm',
  { ...sending, emailLabel: 'Email', passwordLabel: 'Password', button: 'Sign in' },
  (p, id) => form(p, () => [
    use(EmailInput, { id: `${id}-email`, label: p.emailLabel, error: p.errors.email ?? '', name: 'email', autocomplete: 'email', required: true }),
    use(PasswordInput, { id: `${id}-password`, label: p.passwordLabel, error: p.errors.password ?? '', name: 'password', autocomplete: 'current-password', required: true }),
    slot(),
  ]),
  { props: { id: 'login' } },
);

export const SubscribeForm = define(
  'SubscribeForm',
  { ...sending, label: 'Email', button: 'Subscribe' },
  (p, id) => form(p, () => [use(EmailInput, { id: `${id}-email`, label: p.label, error: p.errors.email ?? '', name: 'email', autocomplete: 'email', required: true })]),
  { props: { id: 'subscribe' } },
);

export const ContactForm = define(
  'ContactForm',
  { ...sending, nameLabel: 'Name', emailLabel: 'Email', messageLabel: 'Message', button: 'Send' },
  (p, id) => form(p, () => [
    use(Input, { id: `${id}-name`, label: p.nameLabel, error: p.errors.name ?? '', name: 'name', autocomplete: 'name', required: true }),
    use(EmailInput, { id: `${id}-email`, label: p.emailLabel, error: p.errors.email ?? '', name: 'email', autocomplete: 'email', required: true }),
    use(Textarea, { id: `${id}-message`, label: p.messageLabel, error: p.errors.message ?? '', name: 'message', required: true }),
    slot(),
  ]),
  { props: { id: 'contact' } },
);

export const StatGrid = define(
  'StatGrid',
  { ...states, stats: metrics },
  (p) => h('div', { 'aria-busy': p.loading ? 'true' : undefined }, stateful(p, !p.stats.length, () => use(Grid, { min: '12rem' }, p.stats.map((s) => use(Card, {}, use(Stat, { ...s })))))),
  { props: { stats: sampleMetrics } },
);

export const TableCard = define(
  'TableCard',
  { ...states, title: '', columns: [] as string[], rows: [] as string[][], sortable: false },
  (p) => use(Card, {}, {
    header: [h('h2', {}, p.title), actions()],
    default: stateful(p, !p.rows.length, () => use(Table, { columns: p.columns, rows: p.rows, sortable: p.sortable })),
  }),
  { props: { title: 'Files', columns: ['Name', 'Size'], rows: [['b.png', '2 KB'], ['a.txt', '1 KB']], sortable: true } },
);

export const UserCard = define(
  'UserCard',
  { name: '', role: '', src: '', loading: false, loadingLabel: 'Loading', error: '' },
  (p) => h('div', { 'aria-busy': p.loading ? 'true' : undefined }, stateful({ ...states, ...p }, false, () => [use(Avatar, { name: p.name, src: p.src, size: 'lg' }), h('div', { class: 'sl-row-main' }, h('b', {}, p.name), p.role && h('span', {}, p.role)), slot(), actions()])),
  { props: { name: 'Ada Lovelace', role: 'Engineer' } },
);

export const ProfileHeader = define(
  'ProfileHeader',
  { name: '', bio: '', src: '', stats: [] as { label: string; value: string }[], loading: false, loadingLabel: 'Loading', error: '' },
  (p) => h('header', { 'aria-busy': p.loading ? 'true' : undefined }, stateful({ ...states, ...p }, false, () => [use(Avatar, { name: p.name, src: p.src, size: 'lg' }), h('div', { class: 'sl-row-main' }, h('h1', {}, p.name), p.bio && h('p', {}, p.bio),
    h('dl', {}, p.stats.map((s) => h('div', {}, h('dt', {}, s.label), h('dd', {}, s.value))))), actions()])),
  { props: { name: 'Ada Lovelace', bio: 'Writes the first programs.', stats: [{ label: 'Projects', value: '12' }, { label: 'Followers', value: '340' }] } },
);

export const MediaCard = define(
  'MediaCard',
  { title: '', text: '', image: '', alt: '', loading: false, loadingLabel: 'Loading', error: '' },
  (p) => h('article', { 'aria-busy': p.loading ? 'true' : undefined }, stateful({ ...states, ...p }, false, () => [p.image && h('img', { src: p.image, alt: p.alt, loading: 'lazy' }), h('div', {}, h('h3', {}, p.title), p.text && h('p', {}, p.text), slot(), actions())])),
  { props: { title: 'Release notes', text: 'What changed this month.', image: 'a.png', alt: 'Cover' } },
);

export const ArticleCard = define(
  'ArticleCard',
  { title: '', href: '#', date: '', author: '', tags: [] as string[], loading: false, loadingLabel: 'Loading', error: '' },
  (p) => h('article', { 'aria-busy': p.loading ? 'true' : undefined }, stateful({ ...states, ...p }, false, () => [h('h3', {}, h('a', { href: p.href }, p.title)), h('p', { class: 'sl-meta' }, [p.author, p.date].filter(Boolean).join(' · ')), h('p', {}, slot()), h('div', { class: 'sl-actions' }, p.tags.map((t) => use(Tag, {}, t)))])),
  { props: { title: 'Designing in layers', author: 'Ada', date: '2027-01-12', tags: ['css'] }, children: 'Why the application always wins.' },
);

export const ActivityFeed = define(
  'ActivityFeed',
  { ...states, items: [] as { name: string; action: string; time?: string }[], label: 'Activity' },
  (p) => h('div', { 'aria-busy': p.loading ? 'true' : undefined }, stateful(p, !p.items.length, () => h('ol', { 'aria-label': p.label }, p.items.map((i) => h('li', {}, use(Avatar, { name: i.name, size: 'sm' }), h('p', {}, h('b', {}, i.name), ' ', i.action), i.time && h('time', {}, i.time)))))),
  { props: { items: [{ name: 'Ada', action: 'published a release', time: '2 h' }, { name: 'Grace', action: 'opened an issue', time: '5 h' }] } },
);

export const Checklist = define(
  'Checklist',
  { ...states, title: '', items: [] as { label: string; done?: boolean }[] },
  (p) => {
    const done = p.items.filter((i) => i.done).length;
    return use(Card, {}, {
      header: h('h2', {}, p.title),
      default: [
        stateful(p, !p.items.length, () => [
          use(Progress, { value: done, max: p.items.length, label: p.title }),
          h('ul', {}, p.items.map((i) => h('li', { 'data-done': i.done ? 'true' : undefined }, icon(i.done ? 'check' : 'minus', 16), i.label))),
        ]),
        slot(),
      ],
    });
  },
  { props: { title: 'Getting started', items: [{ label: 'Create a project', done: true }, { label: 'Invite your team' }] } },
);

export const DangerZone = define(
  'DangerZone',
  { title: 'Danger zone', text: 'This cannot be undone.', button: 'Delete', confirmLabel: 'Press again to confirm' },
  (p) => h('section', {}, title(p.title, p.text), slot(), use(ConfirmButton, { confirmLabel: p.confirmLabel }, p.button)),
  {},
);

export const SignupForm = define(
  'SignupForm',
  { ...sending, nameLabel: 'Name', emailLabel: 'Email', passwordLabel: 'Password', button: 'Create account' },
  (p, id) => form(p, () => [
    use(Input, { id: `${id}-name`, label: p.nameLabel, error: p.errors.name ?? '', name: 'name', autocomplete: 'name', required: true }),
    use(EmailInput, { id: `${id}-email`, label: p.emailLabel, error: p.errors.email ?? '', name: 'email', autocomplete: 'email', required: true }),
    use(PasswordInput, { id: `${id}-password`, label: p.passwordLabel, error: p.errors.password ?? '', name: 'password', autocomplete: 'new-password', required: true }),
    slot(),
  ]),
  { props: { id: 'signup' } },
);

export const ResetPasswordForm = define(
  'ResetPasswordForm',
  { ...sending, passwordLabel: 'New password', repeatLabel: 'Repeat password', button: 'Change password' },
  (p, id) => form(p, () => [
    use(PasswordInput, { id: `${id}-password`, label: p.passwordLabel, error: p.errors.password ?? '', name: 'password', autocomplete: 'new-password', required: true }),
    use(PasswordInput, { id: `${id}-repeat`, label: p.repeatLabel, error: p.errors.repeat ?? '', name: 'repeat', autocomplete: 'new-password', required: true }),
    slot(),
  ]),
  { props: { id: 'reset' } },
);

export const FeedbackForm = define(
  'FeedbackForm',
  { ...sending, ratingLabel: 'Rating', messageLabel: 'Message', button: 'Send' },
  (p, id) => form(p, () => [
    use(Rating, { label: p.ratingLabel }),
    use(Textarea, { id: `${id}-message`, label: p.messageLabel, error: p.errors.message ?? '', name: 'message' }),
    slot(),
  ]),
  { props: { id: 'feedback' } },
);

export const InviteForm = define(
  'InviteForm',
  { ...sending, label: 'Email', button: 'Invite', roles: [] as string[], roleLabel: 'Role' },
  (p, id) => form(p, () => [
    use(EmailInput, { id: `${id}-email`, label: p.label, error: p.errors.email ?? '', name: 'email', required: true }),
    p.roles.length > 0 && use(Select, { id: `${id}-role`, label: p.roleLabel, name: 'role', options: p.roles.map((r) => ({ value: r, label: r })) }),
    slot(),
  ]),
  { props: { id: 'invite', roles: ['Editor', 'Viewer'] } },
);

/** Tarjeta con título, acciones y un cuerpo con sus estados. */
const panel = (p: States & { title: string }, empty: boolean, content: () => Child) =>
  use(Card, {}, { header: [h('h2', {}, p.title), actions()], default: [stateful(p, empty, content), slot()] });
const busy = (p: States) => ({ 'aria-busy': p.loading ? 'true' : undefined });

export const ChartCard = define(
  'ChartCard',
  { ...states, title: '', data: [] as Point[], kind: 'columns' as 'columns' | 'bars' | 'line' | 'area' | 'donut' },
  (p) => {
    const chart = { columns: ColumnChart, bars: BarChart, line: LineChart, area: AreaChart, donut: DonutChart }[p.kind] as Component<{ data: Point[]; label: string }>;
    return h('div', busy(p), panel(p, !p.data.length, () => use(chart, { data: p.data, label: p.title })));
  },
  { props: { title: 'Visits', data: [{ label: 'Mon', value: 30 }, { label: 'Tue', value: 52 }, { label: 'Wed', value: 41 }] } },
);

export const KpiCard = define(
  'KpiCard',
  { ...states, label: '', value: '', change: '', tone: 'success' as Tone, trend: [] as number[] },
  (p) => h('div', busy(p), use(Card, {}, stateful(p, !p.value, () => [use(Stat, { label: p.label, value: p.value, change: p.change, tone: p.tone }), p.trend.length > 1 && use(Sparkline, { values: p.trend, label: p.label })]))),
  { props: { label: 'Revenue', value: '$4,310', change: '+3%', trend: [3, 5, 4, 8, 7, 11] } },
);

export const ChatPanel = define(
  'ChatPanel',
  { ...states, title: '', messages: [] as { author: string; text: string; time?: string; own?: boolean }[], action: '', inputLabel: 'Message', button: 'Send' },
  (p, id) => h('div', busy(p), use(Card, {}, {
    header: [h('h2', {}, p.title), actions()],
    default: stateful(p, !p.messages.length, () => use(ChatThread, { messages: p.messages, label: p.title })),
    footer: h('form', { method: 'post', action: p.action || undefined, $rest: true }, h('input', { class: 'sl-control', id: `${id}-message`, name: 'message', 'aria-label': p.inputLabel, placeholder: p.inputLabel, autocomplete: 'off', required: true }), use(SubmitButton, {}, p.button)),
  })),
  { props: { id: 'chat', title: 'Support', messages: [{ author: 'Ada', text: 'Can you help?' }, { author: 'Me', text: 'Sure.', own: true }] } },
);

export const CartPanel = define(
  'CartPanel',
  { ...states, title: 'Your cart', lines: [] as { title: string; text?: string; price: string; quantity?: number; image?: string }[], subtotals: [] as { label: string; value: string }[], total: '', button: 'Checkout', href: '#' },
  (p) => h('div', busy(p), panel(p, !p.lines.length, () => [
    p.lines.map((line) => use(CartLine, { ...line })),
    use(OrderSummary, { lines: p.subtotals, total: p.total }),
    use(Button, { href: p.href }, p.button),
  ])),
  { props: { lines: [{ title: 'Notebook', price: '$9', quantity: 2 }], subtotals: [{ label: 'Shipping', value: '$4' }], total: '$22' } },
);

export const NotificationCenter = define(
  'NotificationCenter',
  { ...states, title: 'Notifications', items: [] as { title: string; text?: string; time?: string; unread?: boolean }[] },
  (p) => h('div', busy(p), panel(p, !p.items.length, () => use(NotificationList, { items: p.items, label: p.title }))),
  { props: { items: [{ title: 'Build passed', time: '2 m', unread: true }, { title: 'New comment', time: '1 h' }] } },
);

export const FileManager = define(
  'FileManager',
  { ...states, title: 'Files', files: [] as { name: string; size?: string; href?: string }[], dropLabel: 'Drop files here or browse', name: 'files' },
  (p) => h('div', busy(p), use(Card, {}, {
    header: [h('h2', {}, p.title), actions()],
    default: [use(FileDrop, { label: p.dropLabel, name: p.name }), stateful(p, !p.files.length, () => use(FileList, { files: p.files })), slot()],
  })),
  { props: { files: [{ name: 'report.pdf', size: '240 KB', href: '#' }] } },
);

export const LeaderboardCard = define(
  'LeaderboardCard',
  { ...states, title: 'Leaderboard', people: [] as { name: string; value?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.people.length, () => use(Leaderboard, { items: p.people, label: p.title }))),
  { props: { people: [{ name: 'Ada', value: '1,240' }, { name: 'Grace', value: '1,105' }] } },
);

export const AgendaCard = define(
  'AgendaCard',
  { ...states, title: 'Schedule', events: [] as { time: string; title: string; place?: string; tone?: Tone }[] },
  (p) => h('div', busy(p), panel(p, !p.events.length, () => use(Agenda, { events: p.events, label: p.title }))),
  { props: { events: [{ time: '09:00', title: 'Standup' }, { time: '14:00', title: 'Release', place: 'Room 2' }] } },
);

export const CheckoutForm = define(
  'CheckoutForm',
  { ...sending, emailLabel: 'Email', nameLabel: 'Name', addressLabel: 'Address', button: 'Pay now', shipping: [] as Option[], payments: [] as Option[] },
  (p, id) => form(p, () => [
    use(EmailInput, { id: `${id}-email`, label: p.emailLabel, error: p.errors.email ?? '', name: 'email', autocomplete: 'email', required: true }),
    use(Input, { id: `${id}-name`, label: p.nameLabel, error: p.errors.name ?? '', name: 'name', autocomplete: 'name', required: true }),
    use(Input, { id: `${id}-address`, label: p.addressLabel, error: p.errors.address ?? '', name: 'address', autocomplete: 'street-address', required: true }),
    p.shipping.length > 0 && use(ShippingOptions, { options: p.shipping, value: p.shipping[0]!.value }),
    p.payments.length > 0 && use(PaymentMethods, { options: p.payments, value: p.payments[0]!.value }),
    slot(),
  ]),
  { props: { id: 'checkout', shipping: [{ value: 'standard', label: 'Standard', text: '3 to 5 days' }, { value: 'express', label: 'Express', text: 'Tomorrow' }], payments: [{ value: 'card', label: 'Card' }, { value: 'transfer', label: 'Bank transfer' }] } },
);

export const SocialLogin = define(
  'SocialLogin',
  { title: 'Sign in', providers: [] as { id: string; label: string; icon?: string; href?: string }[], separator: 'or', error: '' },
  (p) => h('div', {}, framed(p.title, '', p.error), use(Divider, { label: p.separator }), use(SocialButtons, { providers: p.providers })),
  { props: { providers: [{ id: 'github', label: 'GitHub', icon: 'code' }] }, children: 'Form' },
);

export const OrderStatusCard = define(
  'OrderStatusCard',
  { ...states, title: 'Your order', current: 0, stages: [] as { label: string; time?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.stages.length, () => use(OrderTracker, { stages: p.stages, current: p.current, label: p.title }))),
  { props: { current: 1, stages: [{ label: 'Paid' }, { label: 'Packed' }, { label: 'Sent' }] } },
);

export const ReviewsPanel = define(
  'ReviewsPanel',
  { ...states, title: 'Reviews', counts: [] as number[], reviews: [] as { author: string; rating: number; text: string; title?: string; date?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.reviews.length, () => [
    p.counts.length > 0 && use(RatingBreakdown, { counts: p.counts }),
    p.reviews.map(({ text, ...review }) => use(ReviewCard, { ...review }, text)),
  ])),
  { props: { counts: [0, 0, 1, 3, 9], reviews: [{ author: 'Ada', rating: 5, text: 'Great.' }] } },
);

export const WishlistPanel = define(
  'WishlistPanel',
  { ...states, title: 'Wishlist', items: [] as { title: string; price: string; image?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.items.length, () => p.items.map((i) => use(WishlistItem, { ...i })))),
  { props: { items: [{ title: 'Notebook', price: '$9' }, { title: 'Pen', price: '$2' }] } },
);

export const PlayerCard = define(
  'PlayerCard',
  { ...states, title: 'Now playing', tracks: [] as Track[], value: 0, elapsed: '', playing: false },
  (p) => {
    const current = p.tracks.find((t) => t.current) ?? p.tracks[0];
    return h('div', busy(p), panel(p, !current, () => [
      use(NowPlaying, { title: current!.title, by: current!.by ?? '', image: current!.image ?? '', length: current!.length ?? '', value: p.value, elapsed: p.elapsed }),
      use(MediaControls, { playing: p.playing }),
      use(Playlist, { tracks: p.tracks }),
    ]));
  },
  { props: { value: 40, elapsed: '1:16', tracks: [{ title: 'Arches', by: 'Sillar', length: '3:12', current: true }, { title: 'Quarry', by: 'Sillar', length: '2:48' }] } },
);

export const ForgotPasswordForm = define(
  'ForgotPasswordForm',
  { ...sending, label: 'Email', button: 'Send link' },
  (p, id) => form(p, () => [use(EmailInput, { id: `${id}-email`, label: p.label, error: p.errors.email ?? '', name: 'email', autocomplete: 'email', required: true }), slot()]),
  { props: { id: 'forgot' } },
);

export const OtpForm = define(
  'OtpForm',
  { ...sending, label: 'Code', button: 'Verify' },
  // Un solo campo: se envía sin JavaScript y el navegador puede rellenarlo con el código del mensaje.
  (p, id) => form(p, () => [use(Input, { id: `${id}-code`, label: p.label, error: p.errors.code ?? '', name: 'code', inputmode: 'numeric', autocomplete: 'one-time-code', required: true } as Record<string, unknown>), slot()]),
  { props: { id: 'otp' } },
);

export const ProfileForm = define(
  'ProfileForm',
  { ...sending, button: 'Save changes', usernameLabel: 'Username', bioLabel: 'About you' },
  (p, id) => form(p, () => [
    use(NameFields, { id: `${id}-name` }),
    use(UsernameInput, { id: `${id}-username`, label: p.usernameLabel, error: p.errors.username ?? '', name: 'username' }),
    use(Textarea, { id: `${id}-bio`, label: p.bioLabel, error: p.errors.bio ?? '', name: 'bio' }),
    slot(),
  ]),
  { props: { id: 'profile' } },
);

export const UsageCard = define(
  'UsageCard',
  { ...states, title: 'Usage', meters: [] as { label: string; used: number; limit: number; unit?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.meters.length, () => p.meters.map((m) => use(UsageBar, { ...m })))),
  { props: { meters: [{ label: 'Storage', used: 6, limit: 10, unit: 'GB' }, { label: 'Seats', used: 3, limit: 5 }] } },
);

export const BillingCard = define(
  'BillingCard',
  { ...states, title: 'Plan', plan: '', amount: '', renews: '', renewsLabel: 'Renews', button: 'Change plan', href: '#' },
  (p) => h('div', busy(p), panel(p, !p.plan, () => [h('p', { class: 'sl-plan' }, h('b', {}, p.plan), h('span', {}, p.amount)), p.renews && h('p', { class: 'sl-meta' }, `${p.renewsLabel} ${p.renews}`), use(Button, { href: p.href, variant: 'outline' }, p.button)])),
  { props: { plan: 'Pro', amount: '$9 / month', renews: '2027-02-12' } },
);

export const InvoiceList = define(
  'InvoiceList',
  { ...states, title: 'Invoices', invoices: [] as { name: string; size?: string; href?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.invoices.length, () => use(FileList, { files: p.invoices }))),
  { props: { invoices: [{ name: 'January 2027', size: '$9', href: '#' }] } },
);

const listed = <T>(name: string, title: string, sample: T[], row: (item: T) => Child) =>
  define(name, { ...states, title, items: [] as T[] }, (p) => h('div', busy(p), panel(p, !p.items.length, () => p.items.map(row))), { props: { items: sample } });

export const SessionsCard = listed('SessionsCard', 'Where you are signed in', [{ name: 'Windows · Chrome', text: 'Now', current: true }, { name: 'Android', text: '2 days ago' }], (item) => use(DeviceRow, { ...item }));
export const ApiKeysCard = listed('ApiKeysCard', 'API keys', [{ label: 'Production', preview: 'sk_••••4f2a' }, { label: 'Testing', preview: 'sk_••••9c01' }], (item) => use(SecretValue, { ...item }));
export const MembersCard = define(
  'MembersCard',
  { ...states, title: 'Members', members: [] as { name: string; text?: string; value?: string }[] },
  (p) => h('div', busy(p), panel(p, !p.members.length, () => use(UserList, { items: p.members }))),
  { props: { members: [{ name: 'Ada', text: 'ada@example.com', value: 'Owner' }, { name: 'Grace', text: 'grace@example.com', value: 'Editor' }] } },
);
export const AchievementsCard = listed('AchievementsCard', 'Achievements', [{ title: 'First release', unlocked: true }, { title: 'Ten themes' }], (item) => use(Achievement, { ...item }));
export const PostFeed = listed('PostFeed', 'Latest', [{ author: 'Ada', time: '2 h', text: 'Charts are out.' }, { author: 'Grace', time: '5 h', text: 'Themes too.' }], ({ text, ...post }: { author: string; time?: string; text: string }) => use(Post, { ...post }, text));
export const ResultsCard = listed('ResultsCard', 'Results', [{ title: 'Theming', path: '/docs/theming', text: 'Tokens.' }, { title: 'Charts', path: '/docs/charts', text: 'Bars.' }], ({ text, ...result }: { title: string; href?: string; path?: string; text?: string }) => use(SearchResult, { ...result }, text ?? ''));
export const StatusBoard = listed('StatusBoard', 'System status', [{ name: 'API', uptime: '99.9%', days: ['up', 'up', 'slow', 'up'] as ('up' | 'slow' | 'down')[] }, { name: 'Site', uptime: '100%', days: ['up', 'up', 'up', 'up'] as ('up' | 'slow' | 'down')[] }], (item) => use(UptimeBar, { ...item }));
export const EventsCard = listed('EventsCard', 'Coming up', [{ title: 'Community night', day: '14', month: 'Jan' }, { title: 'Release party', day: '30', month: 'Jan' }], (item) => use(EventCard, { ...item }));

export const CommentsPanel = define(
  'CommentsPanel',
  { ...states, title: 'Comments', comments: [] as { author: string; text: string; time?: string }[], action: '' },
  (p, id) => h('div', busy(p), use(Card, {}, {
    header: [h('h2', {}, p.title), actions()],
    default: [stateful(p, !p.comments.length, () => use(CommentThread, { comments: p.comments, label: p.title })), use(Composer, { id: `${id}-write`, action: p.action })],
  })),
  { props: { id: 'comments', comments: [{ author: 'Ada', text: 'Nice.' }] } },
);

export const PollCard = define(
  'PollCard',
  { question: '', options: [] as { id: string; label: string; votes: number }[], voted: '', button: 'Vote', action: '' },
  (p) => use(Card, {}, h('form', { method: 'post', action: p.action || undefined, $rest: true }, use(Poll, { question: p.question, options: p.options, voted: p.voted }), !p.voted && use(SubmitButton, {}, p.button))),
  { props: { question: 'Next component?', options: [{ id: 'maps', label: 'Maps', votes: 5 }, { id: 'tables', label: 'Tables', votes: 9 }] } },
);
