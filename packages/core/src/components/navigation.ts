import { define, part, use } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot, type Child, type Element } from '../node.js';

export interface NavItem {
  label: string;
  href?: string;
  current?: boolean;
  icon?: string;
}
const items = [] as NavItem[];
const sample: NavItem[] = [{ label: 'Home', href: '/', current: true }, { label: 'Docs', href: '/docs' }];
const panels = [] as { id: string; label: string; content?: string; icon?: string; count?: string | number; tooltip?: string; disabled?: boolean }[];
const tabs = [{ id: 'one', label: 'One', content: 'First panel' }, { id: 'two', label: 'Two', content: 'Second panel' }];

type Marks = NavItem & { count?: string | number; tooltip?: string };
const counter = (count: string | number) => count !== '' && h('span', { class: 'sl-count' }, String(count));
const linkDefaults = { href: '', current: false, icon: '', count: '' as string | number, tooltip: '' };
const linkExample = { props: { href: '/', icon: 'folder' }, children: 'Home' };

/* Los enlaces que comparten las barras de navegación. */
export const NavLink = part('Navbar', 'NavLink', linkDefaults, (p) =>
  h('li', {}, h('a', { href: p.href || undefined, 'aria-current': p.current ? 'page' : undefined, 'data-tip': p.tooltip || undefined, $rest: true }, p.icon && icon(p.icon, 16), slot(), counter(p.count))), linkExample);
export const IconLink = part('BottomNav', 'IconLink', linkDefaults, (p) =>
  h('a', { href: p.href || undefined, 'aria-current': p.current ? 'page' : undefined, 'data-tip': p.tooltip || undefined }, p.icon && icon(p.icon, 20), h('span', {}, slot()), counter(p.count)), linkExample);

const links = (list: Marks[]) => list.map((i) => use(NavLink, { href: i.href ?? '', current: i.current ?? false, icon: i.icon ?? '', count: i.count ?? '', tooltip: i.tooltip ?? '' }, i.label));
const iconLinksOf = (list: Marks[]) => list.map((i) => use(IconLink, { href: i.href ?? '', current: i.current ?? false, icon: i.icon ?? '', count: i.count ?? '', tooltip: i.tooltip ?? '' }, i.label));

/* La raíz de cada barra: lleva la clase del componente para verse igual por piezas. */
export const NavbarRoot = part('Navbar', 'NavbarRoot', { label: 'Main', menuLabel: 'Menu', collapse: 'sm' as 'sm' | 'md' | 'lg' }, (p, id) =>
  h('header', { class: 'sl-navbar', 'data-sl': 'navbar', 'data-collapse': p.collapse }, region('brand', 'div', { class: 'sl-brand' }), h('button', { type: 'button', class: 'sl-navbar-toggle', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': p.menuLabel }, icon('menu')), h('nav', { id, 'aria-label': p.label }, h('ul', {}, slot())), region('actions', 'div', { class: 'sl-actions' })), { props: { id: 'nav-parts' } });
export const NavPillsRoot = part('NavPills', 'NavPillsRoot', { label: 'Sections' }, (p) => h('nav', { class: 'sl-nav-pills', 'aria-label': p.label }, h('ul', {}, slot())));
export const SideNavRoot = part('SideNav', 'SideNavRoot', { title: '' }, (p) => h('nav', { class: 'sl-side-nav', 'aria-label': p.title || 'Side' }, p.title && h('b', {}, p.title), h('ul', {}, slot())));
export const BreadcrumbsRoot = part('Breadcrumbs', 'BreadcrumbsRoot', { label: 'Breadcrumb' }, (p) => h('nav', { class: 'sl-breadcrumbs', 'aria-label': p.label }, h('ol', {}, slot())));
export const TagNavRoot = part('TagNav', 'TagNavRoot', { label: 'Tags' }, (p) => h('nav', { class: 'sl-tag-nav', 'aria-label': p.label }, h('ul', {}, slot())));
export const TableOfContentsRoot = part('TableOfContents', 'TableOfContentsRoot', { title: 'On this page' }, (p) => h('nav', { class: 'sl-table-of-contents', 'data-sl': 'toc', 'aria-label': p.title }, h('b', {}, p.title), h('ul', {}, slot())));
export const FooterRoot = part('Footer', 'FooterRoot', { note: '' }, (p) => h('footer', { class: 'sl-footer' }, region('brand', 'div', { class: 'sl-brand' }), region('links', 'ul'), slot(), p.note && h('small', {}, p.note)));
export const BottomNavRoot = part('BottomNav', 'BottomNavRoot', { label: 'Main' }, (p) => h('nav', { class: 'sl-bottom-nav', 'aria-label': p.label }, slot()));
export const NavRailRoot = part('NavRail', 'NavRailRoot', { label: 'Main' }, (p) => h('nav', { class: 'sl-nav-rail', 'aria-label': p.label }, region('brand', 'div', { class: 'sl-brand' }), slot(), region('actions', 'div', { class: 'sl-actions' })));
export const DockRoot = part('Dock', 'DockRoot', { label: 'Dock' }, (p) => h('nav', { class: 'sl-dock', 'aria-label': p.label }, slot()));
export const DockItem = part('Dock', 'DockItem', { href: '', label: '', icon: '', count: '' as string | number }, (p) =>
  h('a', { href: p.href || undefined, 'aria-label': p.label, 'data-tip': p.label }, p.icon && icon(p.icon, 20), slot(), counter(p.count)), { props: { href: '/', label: 'Home', icon: 'folder' }, children: '' });
export const StepNavRoot = part('StepNav', 'StepNavRoot', { label: 'Steps' }, (p) => h('nav', { class: 'sl-step-nav', 'aria-label': p.label }, h('ol', {}, slot())));
export const StepNavItem = part('StepNav', 'StepNavItem', { href: '', current: false, number: '' as string | number }, (p) =>
  h('li', {}, h('a', { href: p.href || undefined, 'aria-current': p.current ? 'step' : undefined }, h('b', {}, p.number), h('span', {}, slot()))), { props: { href: '#one', number: 1 }, children: 'General' });
export const PaginationRoot = part('Pagination', 'PaginationRoot', { label: 'Pagination' }, (p) => h('nav', { class: 'sl-pagination', 'aria-label': p.label }, h('ul', {}, slot())));
export const PaginationItem = part('Pagination', 'PaginationItem', { href: '', current: false, label: '' }, (p) =>
  h('li', {}, h('a', { href: p.href || undefined, 'aria-label': p.label || undefined, 'aria-current': p.current ? 'page' : undefined, $rest: true }, slot())), { props: { href: '?page=1' }, children: '1' });
export const MegaMenuRoot = part('MegaMenu', 'MegaMenuRoot', { title: '', label: 'Menu' }, (p) =>
  h('details', { class: 'sl-mega-menu' }, h('summary', {}, p.title || p.label, icon('chevronDown', 16)), h('nav', { 'aria-label': p.title || p.label }, slot())));
export const MegaMenuGroup = part('MegaMenu', 'MegaMenuGroup', { title: '' }, (p) => h('div', {}, h('b', {}, p.title), h('ul', {}, slot())), { props: { title: 'Build' } });
export const LanguageMenuRoot = part('LanguageMenu', 'LanguageMenuRoot', { label: 'Language', current: '' }, (p) =>
  h('details', { class: 'sl-language-menu' }, h('summary', { 'aria-label': `${p.current} ${p.label}`.trim() }, icon('globe', 16), p.current || p.label), h('ul', {}, slot())));
export const AccordionRoot = part('Accordion', 'AccordionRoot', {}, () => h('div', { class: 'sl-accordion' }, slot()));
/* Con el mismo "name" solo queda abierto uno. */
export const AccordionItem = part('Accordion', 'AccordionItem', { name: '', open: false }, (p) => h('details', { name: p.name || undefined, open: p.open || undefined }, slot()));
export const AccordionTrigger = part('Accordion', 'AccordionTrigger', { icon: '', count: '' as string | number }, (p) =>
  h('summary', {}, p.icon && icon(p.icon, 16), slot(), counter(p.count), icon('chevronDown', 16)));
export const AccordionContent = part('Accordion', 'AccordionContent', {}, () => h('div', {}, slot()));
export const CodeTabsRoot = part('CodeTabs', 'CodeTabsRoot', {}, () => h('div', { class: 'sl-code-tabs', 'data-sl': 'tabs' }, slot()));
export const CodeTabsContent = part('CodeTabs', 'CodeTabsContent', { value: '', selected: false }, (p) =>
  h('pre', { role: 'tabpanel', 'data-value': p.value || undefined, hidden: !p.selected || undefined }, h('code', {}, slot())), { props: { value: 'one', selected: true } });

/** Las marcas y el pie de una barra que llegan de quien la usa. */
const around = (items: Element[]) => ({ default: items, brand: slot('brand'), actions: slot('actions') }) as Record<string, Child>;

export const Navbar = define('Navbar', { items, label: 'Main', menuLabel: 'Menu', collapse: 'sm' as 'sm' | 'md' | 'lg' }, (p, id) =>
  use(NavbarRoot, { id, label: p.label, menuLabel: p.menuLabel, collapse: p.collapse }, around(links(p.items))),
  { props: { id: 'nav', items: sample }, slots: { brand: 'Sillar UI' } });
export const NavPills = define('NavPills', { items, label: 'Sections' }, (p) => use(NavPillsRoot, { label: p.label }, links(p.items)), { props: { items: sample } });
export const SideNav = define('SideNav', { items, title: '' }, (p) => use(SideNavRoot, { title: p.title }, links(p.items)), { props: { title: 'Guide', items: sample } });
export const Breadcrumbs = define('Breadcrumbs', { items, label: 'Breadcrumb' }, (p) => use(BreadcrumbsRoot, { label: p.label }, links(p.items)), { props: { items: sample } });
export const Pagination = define('Pagination', { page: 1, pages: 1, href: '?page=', label: 'Pagination', previousLabel: 'Previous', nextLabel: 'Next' }, (p) => {
  const around = [...new Set([1, p.page - 1, p.page, p.page + 1, p.pages])].filter((n) => n >= 1 && n <= p.pages).sort((a, b) => a - b);
  const link = (n: number, content: Child, label = '') => use(PaginationItem, { href: n >= 1 && n <= p.pages ? `${p.href}${n}` : '', 'data-page': n, label, current: n === p.page && !label }, content);
  return use(PaginationRoot, { label: p.label }, [link(p.page - 1, icon('chevronLeft', 14), p.previousLabel), around.map((n) => link(n, String(n))), link(p.page + 1, icon('chevronRight', 14), p.nextLabel)]);
}, { props: { page: 2, pages: 9 } });
type TabsVariant = 'line' | 'pills';
type Orientation = 'horizontal' | 'vertical';
const tabsLook = { variant: 'line' as TabsVariant, orientation: 'horizontal' as Orientation };
const tabsChoices = { variant: ['line', 'pills'], orientation: ['horizontal', 'vertical'] };

/* Las piezas de las pestañas. Se enlazan por "value"; "selected" dice cuál se ve desde el servidor. */
export const TabsRoot = define('TabsRoot', { ...tabsLook }, (p) => h('div', { class: 'sl-tabs', 'data-sl': 'tabs', 'data-variant': p.variant, 'data-orientation': p.orientation }, slot()), { part: 'Tabs', children: 'Tabs', choices: tabsChoices });
export const TabsList = define('TabsList', { label: 'Tabs', orientation: 'horizontal' as Orientation }, (p) => h('div', { role: 'tablist', 'aria-label': p.label, 'aria-orientation': p.orientation === 'vertical' ? 'vertical' : undefined }, slot()), { part: 'Tabs', children: 'List', choices: { orientation: ['horizontal', 'vertical'] } });
export const TabsTrigger = define('TabsTrigger', { value: '', selected: false, icon: '', count: '' as string | number, tooltip: '', disabled: false }, (p) =>
  h('button', { type: 'button', role: 'tab', 'data-value': p.value || undefined, 'aria-selected': p.selected ? 'true' : 'false', tabindex: p.selected ? '0' : '-1', 'data-tip': p.tooltip || undefined, disabled: p.disabled || undefined }, p.icon && icon(p.icon, 16), slot(), p.count !== '' && h('span', { class: 'sl-count' }, String(p.count))),
  { part: 'Tabs', props: { value: 'one', selected: true, icon: 'file', count: 3 }, children: 'One' });
export const TabsContent = define('TabsContent', { value: '', selected: false }, (p) => h('div', { role: 'tabpanel', 'data-value': p.value || undefined, hidden: !p.selected || undefined }, slot()), { part: 'Tabs', props: { value: 'one', selected: true }, children: 'First panel' });

export const Tabs = define('Tabs', { tabs: panels, label: 'Tabs', value: '', ...tabsLook }, (p, id) => {
  const current = p.tabs.some((t) => t.id === p.value) ? p.value : p.tabs.find((t) => !t.disabled)?.id;
  return use(TabsRoot, { variant: p.variant, orientation: p.orientation }, [
    use(TabsList, { label: p.label, orientation: p.orientation }, p.tabs.map((t) =>
      use(TabsTrigger, { id: `${id}-${t.id}-tab`, 'aria-controls': `${id}-${t.id}`, value: t.id, selected: t.id === current, icon: t.icon, count: t.count, tooltip: t.tooltip, disabled: t.disabled }, t.label))),
    p.tabs.map((t) => use(TabsContent, { id: `${id}-${t.id}`, 'aria-labelledby': `${id}-${t.id}-tab`, value: t.id, selected: t.id === current }, slot(t.id, t.content ?? ''))),
  ]);
}, { props: { id: 'tabs', tabs }, choices: tabsChoices });
export const CodeTabs = define('CodeTabs', { tabs: panels, label: 'Code' }, (p, id) =>
  use(CodeTabsRoot, {}, [
    use(TabsList, { label: p.label }, p.tabs.map((t, i) => use(TabsTrigger, { id: `${id}-${t.id}-tab`, 'aria-controls': `${id}-${t.id}`, value: t.id, selected: i === 0, icon: t.icon, count: t.count, tooltip: t.tooltip, disabled: t.disabled }, t.label))),
    p.tabs.map((t, i) => use(CodeTabsContent, { id: `${id}-${t.id}`, 'aria-labelledby': `${id}-${t.id}-tab`, value: t.id, selected: i === 0 }, t.content ?? '')),
  ]),
  { props: { id: 'code', tabs } });
export const Accordion = define('Accordion', { items: panels, exclusive: true }, (p, id) =>
  use(AccordionRoot, {}, p.items.map((t) => use(AccordionItem, { name: p.exclusive ? id : '' }, [use(AccordionTrigger, { icon: t.icon ?? '', count: t.count ?? '' }, t.label), use(AccordionContent, {}, slot(t.id, t.content ?? ''))]))),
  { props: { id: 'faq', items: tabs } });
export const Collapsible = define('Collapsible', { summary: '', open: false }, (p) => h('details', { open: p.open || undefined }, h('summary', {}, p.summary, icon('chevronDown', 16)), h('div', {}, slot())), { props: { summary: 'Details' }, children: 'Hidden until opened.' });
export const Footer = define('Footer', { items, note: '' }, (p) => use(FooterRoot, { note: p.note }, { links: p.items.length > 0 ? links(p.items) : '', default: slot(), brand: slot('brand') }), { props: { items: sample, note: '© Lehenna' } });
export const TableOfContents = define('TableOfContents', { items, title: 'On this page' }, (p) => use(TableOfContentsRoot, { title: p.title }, links(p.items)), { props: { items: [{ label: 'Intro', href: '#intro' }] } });
export const Dock = define('Dock', { items: [] as { label: string; href: string; icon: string; count?: string | number }[], label: 'Dock' }, (p) => use(DockRoot, { label: p.label }, p.items.map((i) => use(DockItem, { href: i.href, label: i.label, icon: i.icon, count: i.count ?? '' }))), {
  props: { items: [{ label: 'Home', href: '/', icon: 'folder' }, { label: 'Me', href: '/me', icon: 'user' }] },
});

const iconLinks: NavItem[] = [{ label: 'Home', href: '/', current: true, icon: 'home' }, { label: 'Search', href: '/search', icon: 'search' }, { label: 'Me', href: '/me', icon: 'user' }];

export const BottomNav = define('BottomNav', { items, label: 'Main' }, (p) => use(BottomNavRoot, { label: p.label }, iconLinksOf(p.items)), { props: { items: iconLinks } });
export const NavRail = define('NavRail', { items, label: 'Main' }, (p) => use(NavRailRoot, { label: p.label }, around(iconLinksOf(p.items))), { props: { items: iconLinks } });
export const PrevNext = define('PrevNext', { previous: undefined as NavItem | undefined, next: undefined as NavItem | undefined, label: 'Pages', previousLabel: 'Previous', nextLabel: 'Next' }, (p) =>
  h('nav', { 'aria-label': p.label },
    p.previous && h('a', { href: p.previous.href, rel: 'prev' }, icon('chevronLeft', 16), h('span', {}, h('small', {}, p.previousLabel), p.previous.label)),
    p.next && h('a', { href: p.next.href, rel: 'next' }, h('span', {}, h('small', {}, p.nextLabel), p.next.label), icon('chevronRight', 16))),
  { props: { previous: { label: 'Install', href: '/install' }, next: { label: 'Theming', href: '/theming' } } });
export const StepNav = define('StepNav', { items, label: 'Steps' }, (p) =>
  use(StepNavRoot, { label: p.label }, p.items.map((i, n) => use(StepNavItem, { href: i.href ?? '', current: i.current ?? false, number: n + 1 }, i.label))),
  { props: { items: [{ label: 'General', href: '#general', current: true }, { label: 'Schedule', href: '#schedule' }, { label: 'Colors', href: '#colors' }] } });
export const MegaMenu = define('MegaMenu', { title: '', groups: [] as { title: string; items: NavItem[] }[], label: 'Menu' }, (p) =>
  use(MegaMenuRoot, { title: p.title, label: p.label }, p.groups.map((g) => use(MegaMenuGroup, { title: g.title }, links(g.items)))),
  { props: { title: 'Products', groups: [{ title: 'Build', items: sample }, { title: 'Learn', items: sample }] } });
export const LanguageMenu = define('LanguageMenu', { items, label: 'Language' }, (p) => use(LanguageMenuRoot, { label: p.label, current: p.items.find((i) => i.current)?.label ?? '' }, links(p.items)),
  { props: { items: [{ label: 'English', href: '/en', current: true }, { label: 'Español', href: '/es' }] } });
export const TagNav = define('TagNav', { items, label: 'Tags' }, (p) => use(TagNavRoot, { label: p.label }, links(p.items)), { props: { items: [{ label: 'All', href: '/', current: true }, { label: 'Design', href: '/design' }, { label: 'Code', href: '/code' }] } });
export const LetterIndex = define('LetterIndex', { available: [] as string[], href: '#', label: 'Index' }, (p) =>
  h('nav', { 'aria-label': p.label }, h('ul', {}, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => h('li', {}, h('a', { href: p.available.includes(letter) ? `${p.href}${letter}` : undefined }, letter))))),
  { props: { available: ['A', 'B', 'G', 'S'] } });
