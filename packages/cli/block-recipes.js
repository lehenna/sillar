// Cómo se arma cada block y section, para copiarlas en el framework de la aplicación.
// Sus props y valores salen de la definición; las pruebas comparan lo que pinta cada copia con su original.
import { each, el, forward, from, into, slot, text, when } from './recipes.js';

/** Un hueco con nombre, tal cual. */
const outlet = (name) => ({ named: name });
/** El envoltorio solo existe si alguien llena el hueco. */
const area = (name, classes) => when(name, el('div', { class: `'${classes}'` }, outlet(name)));
const actions = area('actions', 'sl-actions');
const failure = el('Alert', { tone: "'danger'" }, text('error'));
const notice = el('div', { class: "'sl-notice'" }, when('error', failure));
const skeleton = (width) => el('Skeleton', { width: `'${width}'`, height: "'1.25rem'" });
const loading = el('div', { class: "'sl-loading'", role: "'status'", 'aria-label': 'loadingLabel' }, skeleton('100%'), skeleton('100%'), skeleton('60%'));
const busy = "loading ? 'true' : undefined";

/** Error, carga y vacío, en ese orden; si no toca ninguno, el contenido. */
const states = (empty, ...content) => [
  when('error', failure),
  when('!error && loading', loading),
  ...(empty ? [when(`!error && !loading && ${empty}`, el('Empty', { title: 'emptyTitle' }, outlet('empty')))] : []),
  when(`!error && !loading${empty ? ` && !(${empty})` : ''}`, ...content),
];

const heading = el('h2', {}, text('title'));
const blockTitle = el('div', { class: "'sl-block-title'" }, heading, when('text', el('p', {}, text('text'))));

/** Tarjeta con título, acciones y un cuerpo con sus estados. */
const panel = (empty, ...content) => el('div', { 'aria-busy': busy }, el('Card', {}, into('header', heading, actions), ...states(empty, ...content), slot()));

const form = (...fields) =>
  el('form', { method: "'post'", action: 'action || undefined', 'aria-busy': "busy ? 'true' : undefined" },
    when('success', el('Alert', { tone: "'success'" }, text('success'))),
    when('!success', notice, ...fields, el('SubmitButton', { busy: 'busy' }, text('button'))));

/** Un campo del formulario: su id, su error y su nombre salen de la clave. */
const field = (tag, key, label, attrs = {}) => el(tag, { id: `\`\${id}-${key}\``, ...(label && { label }), error: `errors.${key} ?? ''`, name: `'${key}'`, ...attrs });
const required = 'true';
const email = (label, attrs = { autocomplete: "'email'", required }) => field('EmailInput', 'email', label, attrs);
const person = field('Input', 'name', 'nameLabel', { autocomplete: "'name'", required });
const password = (key, label, fill) => field('PasswordInput', key, label, { autocomplete: `'${fill}'`, required });
const textarea = (key, label, attrs) => field('Textarea', key, label, attrs);

const intro = (level) =>
  el('div', { class: "'sl-intro'" }, when('eyebrow', el('Kicker', {}, text('eyebrow'))), when('title', el(level, {}, text('title'))), when('text', el('Lead', {}, text('text'))));
/** Todas las sections comparten encabezado, alineación y hueco de acciones. */
const section = (...body) => el('section', { 'data-align': 'align' }, intro('h2'), ...body, actions);
/** Las que muestran una lista suman carga, error y vacío. */
const listing = (empty, ...content) => section(el('div', { class: "'sl-section-body'", 'aria-busy': busy }, ...states(empty, ...content)));
const grid = (min, ...children) => el('Grid', min ? { min: `'${min}'` } : {}, ...children);
const fields = (...children) => el('div', { class: "'sl-fields'" }, ...children);

/** Una tarjeta o section que repite un componente por cada elemento. */
const listed = (type, row) => ({ types: { items: type }, tree: panel('!items.length', row) });
const tiles = (type, min, row) => ({ types: { items: type }, tree: listing('!items.length', grid(min, row)) });
const stacked = (type, row) => ({ types: { items: type }, tree: listing('!items.length', fields(row)) });

const items = (tag, key, keys, ...children) => each('items', 'item', `item.${key}`, el(tag, from('item', ...keys), ...children));
const device = ['name', 'text', 'current'];
const secret = ['label', 'preview', 'value'];
const achievement = ['title', 'text', 'icon', 'unlocked'];
const post = ['author', 'time', 'src', 'likes', 'comments', 'liked'];
const result = ['title', 'href', 'path', 'kind'];
const uptime = ['name', 'uptime', 'days'];
const event = ['title', 'day', 'month', 'place', 'href'];
const stat = ['label', 'value', 'change', 'tone'];

const chart = (kind, tag) => when(kind === 'columns' ? "!['bars', 'line', 'area', 'donut'].includes(kind)" : `kind === '${kind}'`, el(tag, { data: 'data', label: 'title' }));
const current = '[tracks.find((track) => track.current) ?? tracks[0]].filter(Boolean)';
const title = (name) => el('h2', {}, text(name));

const metric = '{ label: string; value: string; change?: string; tone?: string }';
const file = '{ name: string; size?: string; href?: string }';
const provider = '{ id: string; label: string; icon?: string; href?: string }';
const choice = '{ value: string; label: string; text?: string; icon?: string }';

export default {
  // ---- blocks
  AppShell: {
    tree: el('div', {},
      el('header', { class: "'sl-app-bar'" },
        el('button', { type: "'button'", class: "'sl-app-menu'", popovertarget: '`${id}-nav`', 'aria-label': 'menuLabel' }, el('Icon', { name: "'menu'", pixels: '18' })),
        outlet('header'),
        el('button', { type: "'button'", class: "'sl-app-toggle'", popovertarget: '`${id}-panel`', 'aria-label': 'panelLabel' }, el('Icon', { name: "'settings'", pixels: '18' }))),
      el('div', { id: '`${id}-nav`', class: "'sl-app-nav'", popover: "'auto'" }, outlet('nav')),
      el('main', { id: "'main'" }, slot()),
      el('aside', { id: '`${id}-panel`', class: "'sl-app-panel'", popover: "'auto'", 'aria-label': 'panelLabel' }, outlet('panel'))),
  },
  PageHeader: {
    types: { crumbs: '{ label: string; href?: string; current?: boolean }' },
    tree: el('div', {}, when('crumbs.length > 0', el('Breadcrumbs', { items: 'crumbs' })), el('Header', { title: 'title', text: 'text' }, forward('actions'))),
  },
  FilterBar: {
    tree: el('div', {},
      el('SearchInput', { id: '`${id}-search`', label: 'searchLabel' }),
      el('div', { role: "'group'", 'aria-label': 'label', class: "'sl-filter-bar-chips'" }, each('filters', 'filter', 'filter', el('Chip', {}, text('filter')))),
      actions),
  },
  FormSection: { tree: el('section', {}, blockTitle, fields(notice, slot(), actions)) },
  SettingsGroup: {
    types: { settings: '{ name: string; title: string; text?: string; checked?: boolean }' },
    tree: el('Card', {}, into('header', heading),
      ...states('!settings.length', each('settings', 'setting', 'setting.name', el('SettingRow', from('setting', 'title', 'text'), el('Switch', { 'aria-label': 'setting.title', name: 'setting.name', checked: 'setting.checked' })))),
      slot()),
  },
  AuthCard: { tree: el('div', {}, el('Card', {}, into('header', blockTitle), notice, slot(), forward('footer'))) },
  SocialLogin: {
    types: { providers: provider },
    tree: el('div', {}, el('Card', {}, into('header', el('div', { class: "'sl-block-title'" }, heading)), notice, slot(), forward('footer')), el('Divider', { label: 'separator' }), el('SocialButtons', { providers: 'providers' })),
  },
  LoginForm: { tree: form(email('emailLabel'), password('password', 'passwordLabel', 'current-password'), slot()) },
  SignupForm: { tree: form(person, email('emailLabel'), password('password', 'passwordLabel', 'new-password'), slot()) },
  SubscribeForm: { tree: form(email('label')) },
  ContactForm: { tree: form(person, email('emailLabel'), textarea('message', 'messageLabel', { required }), slot()) },
  ResetPasswordForm: { tree: form(password('password', 'passwordLabel', 'new-password'), password('repeat', 'repeatLabel', 'new-password'), slot()) },
  ForgotPasswordForm: { tree: form(email('label'), slot()) },
  OtpForm: { tree: form(field('Input', 'code', 'label', { inputmode: "'numeric'", autocomplete: "'one-time-code'", required }), slot()) },
  FeedbackForm: { tree: form(el('Rating', { label: 'ratingLabel' }), textarea('message', 'messageLabel'), slot()) },
  InviteForm: {
    types: { roles: 'string' },
    tree: form(email('label', { required }), when('roles.length > 0', el('Select', { id: '`${id}-role`', label: 'roleLabel', name: "'role'", options: 'roles.map((role) => ({ value: role, label: role }))' })), slot()),
  },
  ProfileForm: {
    tree: form(el('NameFields', { id: '`${id}-name`' }), field('UsernameInput', 'username', 'usernameLabel'), textarea('bio', 'bioLabel'), slot()),
  },
  CheckoutForm: {
    types: { shipping: choice, payments: choice },
    tree: form(email('emailLabel'), person, field('Input', 'address', 'addressLabel', { autocomplete: "'street-address'", required }),
      when('shipping.length > 0', el('ShippingOptions', { options: 'shipping', value: 'shipping[0]?.value' })),
      when('payments.length > 0', el('PaymentMethods', { options: 'payments', value: 'payments[0]?.value' })),
      slot()),
  },
  StatGrid: {
    types: { stats: metric },
    tree: el('div', { 'aria-busy': busy }, ...states('!stats.length', grid('12rem', each('stats', 'stat', 'stat.label', el('Card', {}, el('Stat', from('stat', ...stat))))))),
  },
  TableCard: {
    types: { columns: 'string', rows: 'string[]' },
    tree: el('Card', {}, into('header', heading, actions), ...states('!rows.length', el('Table', { columns: 'columns', rows: 'rows', sortable: 'sortable' }))),
  },
  UserCard: {
    tree: el('div', { 'aria-busy': busy }, ...states('', el('Avatar', { name: 'name', src: 'src', size: "'lg'" }), el('div', { class: "'sl-row-main'" }, el('b', {}, text('name')), when('role', el('span', {}, text('role')))), slot(), actions)),
  },
  ProfileHeader: {
    types: { stats: '{ label: string; value: string }' },
    tree: el('header', { 'aria-busy': busy }, ...states('',
      el('Avatar', { name: 'name', src: 'src', size: "'lg'" }),
      el('div', { class: "'sl-row-main'" }, el('h1', {}, text('name')), when('bio', el('p', {}, text('bio'))), el('dl', {}, each('stats', 'stat', 'stat.label', el('div', {}, el('dt', {}, text('stat.label')), el('dd', {}, text('stat.value')))))),
      actions)),
  },
  MediaCard: {
    tree: el('article', { 'aria-busy': busy }, ...states('', when('image', el('img', { src: 'image', alt: 'alt', loading: "'lazy'" })), el('div', {}, el('h3', {}, text('title')), when('text', el('p', {}, text('text'))), slot(), actions))),
  },
  ArticleCard: {
    types: { tags: 'string' },
    tree: el('article', { 'aria-busy': busy }, ...states('',
      el('h3', {}, el('a', { href: 'href' }, text('title'))),
      el('p', { class: "'sl-meta'" }, text("[author, date].filter(Boolean).join(' · ')")),
      el('p', {}, slot()),
      el('div', { class: "'sl-actions'" }, each('tags', 'tag', 'tag', el('Tag', {}, text('tag')))))),
  },
  ActivityFeed: {
    types: { items: '{ name: string; action: string; time?: string }' },
    tree: el('div', { 'aria-busy': busy }, ...states('!items.length', el('ol', { 'aria-label': 'label' }, each('items', 'item', 'item.name + item.action',
      el('li', {}, el('Avatar', { name: 'item.name', size: "'sm'" }), el('p', {}, el('b', {}, text('item.name')), text("' '"), text('item.action')), when('item.time', el('time', {}, text('item.time')))))))),
  },
  Checklist: {
    types: { items: '{ label: string; done?: boolean }' },
    tree: el('Card', {}, into('header', heading),
      ...states('!items.length',
        el('Progress', { value: 'items.filter((item) => item.done).length', max: 'items.length', label: 'title' }),
        el('ul', {}, each('items', 'item', 'item.label', el('li', { 'data-done': "item.done ? 'true' : undefined" }, el('Icon', { name: "item.done ? 'check' : 'minus'", pixels: '16' }), text('item.label'))))),
      slot()),
  },
  DangerZone: { tree: el('section', {}, blockTitle, slot(), el('ConfirmButton', { confirmLabel: 'confirmLabel' }, text('button'))) },
  ChartCard: {
    types: { data: '{ label: string; value: number }' },
    tree: panel('!data.length', chart('columns', 'ColumnChart'), chart('bars', 'BarChart'), chart('line', 'LineChart'), chart('area', 'AreaChart'), chart('donut', 'DonutChart')),
  },
  KpiCard: {
    types: { trend: 'number' },
    tree: el('div', { 'aria-busy': busy }, el('Card', {}, ...states('!value', el('Stat', { label: 'label', value: 'value', change: 'change', tone: 'tone' }), when('trend.length > 1', el('Sparkline', { values: 'trend', label: 'label' }))))),
  },
  ChatPanel: {
    types: { messages: '{ author: string; text: string; time?: string; own?: boolean }' },
    tree: el('div', { 'aria-busy': busy }, el('Card', {}, into('header', heading, actions),
      ...states('!messages.length', el('ChatThread', { messages: 'messages', label: 'title' })),
      into('footer', el('form', { method: "'post'", action: 'action || undefined' },
        el('input', { class: "'sl-control'", id: '`${id}-message`', name: "'message'", 'aria-label': 'inputLabel', placeholder: 'inputLabel', autocomplete: "'off'", required }),
        el('SubmitButton', {}, text('button')))))),
  },
  CartPanel: {
    types: { lines: '{ title: string; text?: string; price: string; quantity?: number; image?: string }', subtotals: '{ label: string; value: string }' },
    tree: panel('!lines.length',
      each('lines', 'line', 'line.title', el('CartLine', from('line', 'title', 'text', 'price', 'quantity', 'image'))),
      el('OrderSummary', { lines: 'subtotals', total: 'total' }),
      el('Button', { href: 'href' }, text('button'))),
  },
  NotificationCenter: {
    types: { items: '{ title: string; text?: string; time?: string; unread?: boolean }' },
    tree: panel('!items.length', el('NotificationList', { items: 'items', label: 'title' })),
  },
  FileManager: {
    types: { files: file },
    tree: el('div', { 'aria-busy': busy }, el('Card', {}, into('header', heading, actions), el('FileDrop', { label: 'dropLabel', name: 'name' }), ...states('!files.length', el('FileList', { files: 'files' })), slot())),
  },
  LeaderboardCard: { types: { people: '{ name: string; value?: string }' }, tree: panel('!people.length', el('Leaderboard', { items: 'people', label: 'title' })) },
  AgendaCard: { types: { events: '{ time: string; title: string; place?: string; tone?: string }' }, tree: panel('!events.length', el('Agenda', { events: 'events', label: 'title' })) },
  OrderStatusCard: { types: { stages: '{ label: string; time?: string }' }, tree: panel('!stages.length', el('OrderTracker', { stages: 'stages', current: 'current', label: 'title' })) },
  ReviewsPanel: {
    types: { counts: 'number', reviews: '{ author: string; rating: number; text: string; title?: string; date?: string }' },
    tree: panel('!reviews.length',
      when('counts.length > 0', el('RatingBreakdown', { counts: 'counts' })),
      each('reviews', 'review', 'review.author + review.text', el('ReviewCard', from('review', 'author', 'rating', 'title', 'date'), text('review.text')))),
  },
  WishlistPanel: { types: { items: '{ title: string; price: string; image?: string }' }, tree: panel('!items.length', items('WishlistItem', 'title', ['title', 'price', 'image'])) },
  PlayerCard: {
    types: { tracks: '{ title: string; by?: string; length?: string; current?: boolean; image?: string }' },
    tree: panel('!tracks.length',
      each(current, 'now', 'now.title', el('NowPlaying', { ...from('now', 'title', 'by', 'image', 'length'), value: 'value', elapsed: 'elapsed' })),
      el('MediaControls', { playing: 'playing' }),
      el('Playlist', { tracks: 'tracks' })),
  },
  UsageCard: { types: { meters: '{ label: string; used: number; limit: number; unit?: string }' }, tree: panel('!meters.length', each('meters', 'meter', 'meter.label', el('UsageBar', from('meter', 'label', 'used', 'limit', 'unit')))) },
  BillingCard: {
    tree: panel('!plan',
      el('p', { class: "'sl-plan'" }, el('b', {}, text('plan')), el('span', {}, text('amount'))),
      when('renews', el('p', { class: "'sl-meta'" }, text('`${renewsLabel} ${renews}`'))),
      el('Button', { href: 'href', variant: "'outline'" }, text('button'))),
  },
  InvoiceList: { types: { invoices: file }, tree: panel('!invoices.length', el('FileList', { files: 'invoices' })) },
  SessionsCard: listed('{ name: string; text?: string; current?: boolean }', items('DeviceRow', 'name', device)),
  ApiKeysCard: listed('{ label: string; preview: string; value?: string }', items('SecretValue', 'label', secret)),
  MembersCard: { types: { members: '{ name: string; text?: string; value?: string }' }, tree: panel('!members.length', el('UserList', { items: 'members' })) },
  AchievementsCard: listed('{ title: string; text?: string; icon?: string; unlocked?: boolean }', items('Achievement', 'title', achievement)),
  PostFeed: listed('{ author: string; time?: string; text: string; src?: string; likes?: number; comments?: number; liked?: boolean }', each('items', 'item', 'item.author + item.text', el('Post', from('item', ...post), text('item.text')))),
  ResultsCard: listed('{ title: string; href?: string; path?: string; text?: string; kind?: string }', items('SearchResult', 'title', result, text('item.text'))),
  StatusBoard: listed("{ name: string; uptime?: string; days: ('up' | 'slow' | 'down')[] }", items('UptimeBar', 'name', uptime)),
  EventsCard: listed('{ title: string; day: string; month: string; place?: string; href?: string }', items('EventCard', 'title', event)),
  CommentsPanel: {
    types: { comments: '{ author: string; text: string; time?: string }' },
    tree: el('div', { 'aria-busy': busy }, el('Card', {}, into('header', heading, actions),
      ...states('!comments.length', el('CommentThread', { comments: 'comments', label: 'title' })),
      el('Composer', { id: '`${id}-write`', action: 'action' }))),
  },
  PollCard: {
    types: { options: '{ id: string; label: string; votes: number }' },
    tree: el('Card', {}, el('form', { method: "'post'", action: 'action || undefined' }, el('Poll', { question: 'question', options: 'options', voted: 'voted' }), when('!voted', el('SubmitButton', {}, text('button'))))),
  },

  // ---- sections
  Hero: {
    tree: el('section', { 'data-align': 'align' }, el('div', { class: "'sl-hero-body'" }, intro('h1'), slot(), actions), area('media', 'sl-hero-media')),
  },
  CallToAction: { tree: section(slot()) },
  FeatureGrid: {
    types: { features: '{ title: string; text: string; icon?: string }' },
    tree: listing('!features.length', grid('', each('features', 'feature', 'feature.title', el('FeatureCard', from('feature', 'title', 'icon'), text('feature.text'))))),
  },
  FeatureSplit: {
    types: { points: 'string' },
    tree: section(el('div', { class: "'sl-feature-split-body'", 'data-reverse': "reverse ? 'true' : undefined" }, el('ul', {}, each('points', 'point', 'point', el('li', {}, text('point')))), el('div', {}, slot()))),
  },
  PricingSection: {
    types: { plans: '{ plan: string; amount: string; period?: string; features: string[]; featured?: boolean; cta: string; href?: string }' },
    tree: listing('!plans.length', grid('15rem', each('plans', 'option', 'option.plan',
      el('Price', from('option', 'plan', 'amount', 'period', 'features', 'featured'), el('Button', { href: "option.href ?? '#'", variant: "option.featured ? 'solid' : 'outline'" }, text('option.cta')))))),
  },
  TestimonialWall: {
    types: { quotes: '{ quote: string; author: string; role?: string }' },
    tree: listing('!quotes.length', el('Masonry', {}, each('quotes', 'quote', 'quote.quote', el('Testimonial', from('quote', 'author', 'role'), text('quote.quote'))))),
  },
  FaqSection: {
    types: { questions: '{ question: string; answer: string }' },
    tree: listing('!questions.length', el('Accordion', { id: '`${id}-faq`', items: 'questions.map((entry, at) => ({ id: String(at), label: entry.question, content: entry.answer }))' })),
  },
  LogoCloud: {
    types: { logos: '{ name: string; src: string; href?: string }' },
    tree: listing('!logos.length', el('ul', {}, each('logos', 'logo', 'logo.name', el('li', {},
      when('logo.href', el('a', { href: 'logo.href' }, el('img', { src: 'logo.src', alt: 'logo.name', loading: "'lazy'" }))),
      when('!logo.href', el('span', {}, el('img', { src: 'logo.src', alt: 'logo.name', loading: "'lazy'" }))))))),
  },
  StatsBand: { types: { stats: metric }, tree: listing('!stats.length', grid('10rem', each('stats', 'stat', 'stat.label', el('Stat', from('stat', ...stat))))) },
  TeamSection: {
    types: { people: '{ name: string; role?: string; src?: string }' },
    tree: listing('!people.length', grid('16rem', each('people', 'person', 'person.name', el('UserCard', from('person', 'name', 'role', 'src'))))),
  },
  StepsSection: {
    types: { steps: '{ title: string; text: string }' },
    tree: listing('!steps.length', el('ol', {}, each('steps', 'step', 'step.title', el('li', {}, el('h3', {}, text('step.title')), el('p', {}, text('step.text')))))),
  },
  GallerySection: { types: { images: '{ src: string; alt: string }' }, tree: listing('!images.length', el('Gallery', { images: 'images' })) },
  TimelineSection: { types: { entries: '{ label: string; value?: string; text?: string }' }, tree: listing('!entries.length', el('Timeline', { items: 'entries' })) },
  BlogSection: {
    types: { articles: '{ title: string; href?: string; date?: string; author?: string; excerpt?: string; tags?: string[] }' },
    tree: listing('!articles.length', grid('', each('articles', 'article', 'article.title', el('ArticleCard', from('article', 'title', 'href', 'date', 'author', 'tags'), text('article.excerpt'))))),
  },
  ContactSection: { tree: section(el('ContactForm', { id: '`${id}-contact`', action: 'action', busy: 'busy', error: 'error', success: 'success', errors: 'errors' })) },
  NewsletterSection: { tree: section(el('SubscribeForm', { id: '`${id}-news`', action: 'action', busy: 'busy', error: 'error', success: 'success', errors: 'errors' })) },
  ChangelogSection: { types: { releases: '{ version: string; date: string; changes: string[] }' }, tree: listing('!releases.length', el('Changelog', { releases: 'releases' })) },
  ComparisonSection: {
    types: { plans: 'string', features: '{ name: string; values: (string | boolean)[] }' },
    tree: listing('!features.length', el('ComparisonTable', { plans: 'plans', features: 'features' })),
  },
  ScheduleSection: {
    types: { days: '{ day: string; events: { time: string; title: string; place?: string }[] }' },
    tree: listing('!days.length', grid('16rem', each('days', 'entry', 'entry.day', el('div', {}, el('h3', {}, text('entry.day')), el('Agenda', { events: 'entry.events', label: 'entry.day' }))))),
  },
  DashboardSection: {
    types: { stats: metric, charts: "{ title: string; kind?: 'columns' | 'bars' | 'line' | 'area' | 'donut'; data: { label: string; value: number }[] }" },
    tree: listing('!(stats.length + charts.length)', fields(
      when('stats.length > 0', el('StatGrid', { stats: 'stats' })),
      grid('18rem', each('charts', 'entry', 'entry.title', el('ChartCard', from('entry', 'title', 'kind', 'data')))))),
  },
  DownloadSection: { types: { files: file }, tree: listing('!files.length', el('FileList', { files: 'files' })) },
  RankingSection: { types: { people: '{ name: string; value?: string }' }, tree: listing('!people.length', el('Leaderboard', { items: 'people' })) },
  ProductSection: tiles('{ title: string; price: string; image?: string; href?: string; original?: string; rating?: number }', '15rem', items('ProductCard', 'title', ['title', 'price', 'image', 'href', 'original', 'rating'])),
  ReviewsSection: tiles('{ author: string; text: string; rating: number; title?: string; date?: string }', '15rem', each('items', 'item', 'item.author + item.text', el('ReviewCard', from('item', 'author', 'rating', 'title', 'date'), text('item.text')))),
  VideoSection: tiles('{ title: string; href?: string; image?: string; length?: string; by?: string }', '15rem', items('VideoCard', 'title', ['title', 'href', 'image', 'length', 'by'])),
  AlbumSection: tiles('{ title: string; by?: string; href?: string; image?: string }', '10rem', items('AlbumCard', 'title', ['title', 'by', 'href', 'image'])),
  EpisodeSection: {
    types: { episodes: '{ title: string; text: string; number?: string; date?: string; length?: string }' },
    tree: listing('!episodes.length', fields(each('episodes', 'episode', 'episode.title', el('EpisodeCard', from('episode', 'title', 'number', 'date', 'length'), text('episode.text'))))),
  },
  GlossarySection: { types: { terms: '{ term: string; meaning: string }' }, tree: listing('!terms.length', el('Glossary', { terms: 'terms' })) },
  EventsSection: tiles('{ title: string; day: string; month: string; place?: string; href?: string }', '18rem', items('EventCard', 'title', event)),
  AchievementSection: tiles('{ title: string; text?: string; icon?: string; unlocked?: boolean }', '14rem', items('Achievement', 'title', achievement)),
  ShowcaseSection: tiles('{ title: string; href?: string; image?: string; tags?: string[] }', '15rem', items('ProjectCard', 'title', ['title', 'href', 'image', 'tags'])),
  CommunitySection: tiles('{ author: string; text: string; time?: string; src?: string; likes?: number; comments?: number; liked?: boolean }', '18rem', each('items', 'item', 'item.author + item.text', el('Post', from('item', ...post), text('item.text')))),
  PeopleSection: tiles('{ name: string; handle?: string; src?: string; following?: boolean }', '16rem', items('FollowCard', 'name', ['name', 'handle', 'src', 'following'])),
  JobsSection: stacked('{ title: string; place?: string; kind?: string; href?: string }', items('JobRow', 'title', ['title', 'place', 'kind', 'href'])),
  ApiSection: stacked("{ method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; path: string; summary?: string }", each('items', 'item', 'item.method + item.path', el('ApiEndpoint', from('item', 'method', 'path', 'summary')))),
  StatusSection: stacked("{ name: string; uptime?: string; days: ('up' | 'slow' | 'down')[] }", items('UptimeBar', 'name', uptime)),
  InstallSection: {
    types: { requirements: 'string' },
    tree: section(fields(when('requirements.length > 0', el('Requirements', { items: 'requirements' })), when('packageName', el('PackageTabs', { id: '`${id}-install`', name: 'packageName' })), slot())),
  },
  RoadmapSection: { types: { columns: '{ title: string; cards: { title: string; text?: string }[] }' }, tree: listing('!columns.length', el('KanbanBoard', { columns: 'columns' })) },
};
