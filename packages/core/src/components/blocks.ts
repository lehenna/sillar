/* Bloques: piezas ya armadas. Solo componen; los datos y las reglas son de la aplicación. */
import { define, use } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot, type Child } from '../node.js';
import { Button, Chip } from './actions.js';
import { ConfirmButton, SubmitButton } from './buttons.js';
import { Alert } from './feedback.js';
import { notice, stateful, states } from './states.js';
import { Avatar, Card, Progress, SettingRow, Stat, Table, Tag, type Tone } from './data.js';
import { EmailInput, PasswordInput, SearchInput, Switch, Textarea, Input } from './forms.js';
import { Grid, Header } from './layout.js';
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
