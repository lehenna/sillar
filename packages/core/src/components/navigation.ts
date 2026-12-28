import { define } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';

export interface NavItem {
  label: string;
  href?: string;
  current?: boolean;
  icon?: string;
}
const items = [] as NavItem[];
const sample: NavItem[] = [{ label: 'Home', href: '/', current: true }, { label: 'Docs', href: '/docs' }];
const panels = [] as { id: string; label: string; content?: string; icon?: string }[];
const tabs = [{ id: 'one', label: 'One', content: 'First panel' }, { id: 'two', label: 'Two', content: 'Second panel' }];
const links = (list: NavItem[]) => list.map((i) => h('li', {}, h('a', { href: i.href, 'aria-current': i.current ? 'page' : undefined }, i.icon && icon(i.icon, 16), i.label)));

export const Navbar = define('Navbar', { items, label: 'Main', menuLabel: 'Menu', collapse: 'sm' as 'sm' | 'md' | 'lg' }, (p, id) =>
  h('header', { 'data-sl': 'navbar', 'data-collapse': p.collapse }, region('brand', 'div', { class: 'sl-brand' }), h('button', { type: 'button', class: 'sl-navbar-toggle', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': p.menuLabel }, icon('menu')), h('nav', { id, 'aria-label': p.label }, h('ul', {}, links(p.items))), region('actions', 'div', { class: 'sl-actions' })),
  { props: { id: 'nav', items: sample }, slots: { brand: 'Sillar UI' } });
export const NavPills = define('NavPills', { items, label: 'Sections' }, (p) => h('nav', { 'aria-label': p.label }, h('ul', {}, links(p.items))), { props: { items: sample } });
export const SideNav = define('SideNav', { items, title: '' }, (p) => h('nav', { 'aria-label': p.title || 'Side' }, p.title && h('b', {}, p.title), h('ul', {}, links(p.items))), { props: { title: 'Guide', items: sample } });
export const Breadcrumbs = define('Breadcrumbs', { items, label: 'Breadcrumb' }, (p) => h('nav', { 'aria-label': p.label }, h('ol', {}, links(p.items))), { props: { items: sample } });
export const Pagination = define('Pagination', { page: 1, pages: 1, href: '?page=', label: 'Pagination', previousLabel: 'Previous', nextLabel: 'Next' }, (p) => {
  const around = [...new Set([1, p.page - 1, p.page, p.page + 1, p.pages])].filter((n) => n >= 1 && n <= p.pages).sort((a, b) => a - b);
  const link = (n: number, content: unknown, label?: string) => h('li', {}, h('a', { href: n >= 1 && n <= p.pages ? `${p.href}${n}` : undefined, 'data-page': n, 'aria-label': label, 'aria-current': n === p.page && !label ? 'page' : undefined }, content as string));
  return h('nav', { 'aria-label': p.label }, h('ul', {}, link(p.page - 1, icon('chevronLeft', 14) as never, p.previousLabel), around.map((n) => link(n, String(n))), link(p.page + 1, icon('chevronRight', 14) as never, p.nextLabel)));
}, { props: { page: 2, pages: 9 } });
export const Tabs = define('Tabs', { tabs: panels, label: 'Tabs' }, (p, id) =>
  h('div', { 'data-sl': 'tabs' }, h('div', { role: 'tablist', 'aria-label': p.label }, p.tabs.map((t, i) => h('button', { type: 'button', role: 'tab', id: `${id}-${t.id}-tab`, 'aria-controls': `${id}-${t.id}`, 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1' }, t.icon && icon(t.icon, 16), t.label))), p.tabs.map((t, i) => h('div', { role: 'tabpanel', id: `${id}-${t.id}`, 'aria-labelledby': `${id}-${t.id}-tab`, hidden: i > 0 || undefined }, slot(t.id, t.content ?? '')))),
  { props: { id: 'tabs', tabs } });
export const CodeTabs = define('CodeTabs', { tabs: panels, label: 'Code' }, (p, id) =>
  h('div', { 'data-sl': 'tabs' }, h('div', { role: 'tablist', 'aria-label': p.label }, p.tabs.map((t, i) => h('button', { type: 'button', role: 'tab', id: `${id}-${t.id}-tab`, 'aria-controls': `${id}-${t.id}`, 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1' }, t.icon && icon(t.icon, 16), t.label))), p.tabs.map((t, i) => h('pre', { role: 'tabpanel', id: `${id}-${t.id}`, 'aria-labelledby': `${id}-${t.id}-tab`, hidden: i > 0 || undefined }, h('code', {}, t.content ?? '')))),
  { props: { id: 'code', tabs } });
export const Accordion = define('Accordion', { items: panels, exclusive: true }, (p, id) =>
  h('div', {}, p.items.map((t) => h('details', { name: p.exclusive ? id : undefined }, h('summary', {}, t.label, icon('chevronDown', 16)), h('div', {}, slot(t.id, t.content ?? ''))))),
  { props: { id: 'faq', items: tabs } });
export const Collapsible = define('Collapsible', { summary: '', open: false }, (p) => h('details', { open: p.open || undefined }, h('summary', {}, p.summary, icon('chevronDown', 16)), h('div', {}, slot())), { props: { summary: 'Details' }, children: 'Hidden until opened.' });
export const Footer = define('Footer', { items, note: '' }, (p) => h('footer', {}, region('brand', 'div', { class: 'sl-brand' }), p.items.length > 0 && h('ul', {}, links(p.items)), slot(), p.note && h('small', {}, p.note)), { props: { items: sample, note: '© Lehenna' } });
export const TableOfContents = define('TableOfContents', { items, title: 'On this page' }, (p) => h('nav', { 'data-sl': 'toc', 'aria-label': p.title }, h('b', {}, p.title), h('ul', {}, links(p.items))), { props: { items: [{ label: 'Intro', href: '#intro' }] } });
export const Dock = define('Dock', { items: [] as { label: string; href: string; icon: string }[], label: 'Dock' }, (p) => h('nav', { 'aria-label': p.label }, p.items.map((i) => h('a', { href: i.href, 'aria-label': i.label, 'data-tip': i.label }, icon(i.icon, 20)))), {
  props: { items: [{ label: 'Home', href: '/', icon: 'folder' }, { label: 'Me', href: '/me', icon: 'user' }] },
});

const iconLinks: NavItem[] = [{ label: 'Home', href: '/', current: true, icon: 'home' }, { label: 'Search', href: '/search', icon: 'search' }, { label: 'Me', href: '/me', icon: 'user' }];
const iconLink = (i: NavItem) => h('a', { href: i.href, 'aria-current': i.current ? 'page' : undefined }, i.icon && icon(i.icon, 20), h('span', {}, i.label));

export const BottomNav = define('BottomNav', { items, label: 'Main' }, (p) => h('nav', { 'aria-label': p.label }, p.items.map(iconLink)), { props: { items: iconLinks } });
export const NavRail = define('NavRail', { items, label: 'Main' }, (p) => h('nav', { 'aria-label': p.label }, region('brand', 'div', { class: 'sl-brand' }), p.items.map(iconLink), region('actions', 'div', { class: 'sl-actions' })), { props: { items: iconLinks } });
export const PrevNext = define('PrevNext', { previous: undefined as NavItem | undefined, next: undefined as NavItem | undefined, label: 'Pages', previousLabel: 'Previous', nextLabel: 'Next' }, (p) =>
  h('nav', { 'aria-label': p.label },
    p.previous && h('a', { href: p.previous.href, rel: 'prev' }, icon('chevronLeft', 16), h('span', {}, h('small', {}, p.previousLabel), p.previous.label)),
    p.next && h('a', { href: p.next.href, rel: 'next' }, h('span', {}, h('small', {}, p.nextLabel), p.next.label), icon('chevronRight', 16))),
  { props: { previous: { label: 'Install', href: '/install' }, next: { label: 'Theming', href: '/theming' } } });
export const StepNav = define('StepNav', { items, label: 'Steps' }, (p) =>
  h('nav', { 'aria-label': p.label }, h('ol', {}, p.items.map((i, n) => h('li', {}, h('a', { href: i.href, 'aria-current': i.current ? 'step' : undefined }, h('b', {}, n + 1), h('span', {}, i.label)))))),
  { props: { items: [{ label: 'General', href: '#general', current: true }, { label: 'Schedule', href: '#schedule' }, { label: 'Colors', href: '#colors' }] } });
export const MegaMenu = define('MegaMenu', { title: '', groups: [] as { title: string; items: NavItem[] }[], label: 'Menu' }, (p) =>
  h('details', { }, h('summary', {}, p.title || p.label, icon('chevronDown', 16)), h('nav', { 'aria-label': p.title || p.label }, p.groups.map((g) => h('div', {}, h('b', {}, g.title), h('ul', {}, links(g.items)))))),
  { props: { title: 'Products', groups: [{ title: 'Build', items: sample }, { title: 'Learn', items: sample }] } });
export const LanguageMenu = define('LanguageMenu', { items, label: 'Language' }, (p) =>
  h('details', {}, h('summary', { 'aria-label': `${p.items.find((i) => i.current)?.label ?? ''} ${p.label}`.trim() }, icon('globe', 16), p.items.find((i) => i.current)?.label ?? p.label), h('ul', {}, links(p.items))),
  { props: { items: [{ label: 'English', href: '/en', current: true }, { label: 'Español', href: '/es' }] } });
export const TagNav = define('TagNav', { items, label: 'Tags' }, (p) => h('nav', { 'aria-label': p.label }, h('ul', {}, links(p.items))), { props: { items: [{ label: 'All', href: '/', current: true }, { label: 'Design', href: '/design' }, { label: 'Code', href: '/code' }] } });
export const LetterIndex = define('LetterIndex', { available: [] as string[], href: '#', label: 'Index' }, (p) =>
  h('nav', { 'aria-label': p.label }, h('ul', {}, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => h('li', {}, h('a', { href: p.available.includes(letter) ? `${p.href}${letter}` : undefined }, letter))))),
  { props: { available: ['A', 'B', 'G', 'S'] } });
