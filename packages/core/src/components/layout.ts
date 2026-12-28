import { define } from '../component.js';
import { h, region, slot } from '../node.js';

type Gap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
const gap = 'md' as Gap;
const items = 'A · B · C';

export const Container = define('Container', { size: 'md' as 'sm' | 'md' | 'lg' | 'full' }, (p) => h('div', { 'data-size': p.size }, slot()), { children: 'Centered content', choices: { size: ['sm', 'md', 'lg', 'full'] } });
export const Stack = define('Stack', { gap }, (p) => h('div', { 'data-gap': p.gap }, slot()), { children: items });
export const Cluster = define('Cluster', { gap, justify: 'start' as 'start' | 'center' | 'between' | 'end' }, (p) => h('div', { 'data-gap': p.gap, 'data-justify': p.justify }, slot()), { children: items });
export const Grid = define('Grid', { gap, min: '16rem' }, (p) => h('div', { 'data-gap': p.gap, style: { '--sl-grid-min': p.min } }, slot()), { children: items });
export const Split = define('Split', { ratio: '1fr 1fr' }, (p) => h('div', { style: { '--sl-split': p.ratio } }, slot(), region('aside', 'div')), { children: 'Main', slots: { aside: 'Aside' } });
export const Center = define('Center', {}, () => h('div', {}, slot()), { children: 'Centered' });
export const Spacer = define('Spacer', { size: '1rem' }, (p) => h('div', { style: { height: p.size }, 'aria-hidden': 'true' }), { choices: { size: [] } });
export const Divider = define('Divider', { label: '' }, (p) => h('div', { role: 'separator' }, p.label && h('span', {}, p.label)), { props: { label: 'or' } });
export const Section = define('Section', { eyebrow: '', title: '' }, (p) => h('section', {}, p.eyebrow && h('p', { class: 'sl-kicker' }, p.eyebrow), p.title && h('h2', {}, p.title), slot()), {
  props: { eyebrow: '01 / Work', title: 'Projects' },
  children: 'Section body',
});
export const AspectRatio = define('AspectRatio', { ratio: '16 / 9' }, (p) => h('div', { style: { 'aspect-ratio': p.ratio } }, slot()), { children: '16:9' });
export const ScrollArea = define('ScrollArea', { height: '12rem' }, (p) => h('div', { style: { 'max-height': p.height }, tabindex: '0' }, slot()), { children: 'Long content' });
export const SidebarLayout = define('SidebarLayout', { side: 'left' as 'left' | 'right' }, (p) => h('div', { 'data-side': p.side }, region('sidebar', 'aside'), h('div', { class: 'sl-main' }, slot())), {
  children: 'Content',
  slots: { sidebar: 'Menu' },
});
export const Masonry = define('Masonry', { min: '14rem' }, (p) => h('div', { style: { '--sl-masonry-min': p.min } }, slot()), { children: items });
export const Frame = define('Frame', {}, () => h('div', {}, slot()), { children: 'Framed' });
export const Toolbar = define('Toolbar', { label: 'Toolbar' }, (p) => h('div', { role: 'toolbar', 'aria-label': p.label }, slot()), { children: items });
export const Header = define('Header', { title: '', text: '' }, (p) => h('header', {}, h('div', {}, h('h1', {}, p.title), p.text && h('p', {}, p.text)), region('actions', 'div', { class: 'sl-actions' })), {
  props: { title: 'Settings', text: 'Options that apply at once.' },
});

export const Bento = define('Bento', { gap, row: '8rem' }, (p) => h('div', { 'data-gap': p.gap, style: { '--sl-bento-row': p.row } }, slot()), { children: items });
export const Columns = define('Columns', { gap, width: '18rem', count: 3 }, (p) => h('div', { 'data-gap': p.gap, style: { '--sl-column-width': p.width, '--sl-column-count': p.count } }, slot()), { children: items });
export const Cover = define('Cover', { height: '70vh' }, (p) => h('div', { style: { '--sl-cover-height': p.height } }, region('header', 'header'), h('div', { class: 'sl-main' }, slot()), region('footer', 'footer')), { children: 'Centered in the height', slots: { header: 'Top', footer: 'Bottom' } });
export const Reel = define('Reel', { gap, item: '16rem', label: 'Scroll' }, (p) => h('div', { 'data-gap': p.gap, role: 'group', 'aria-label': p.label, tabindex: '0', style: { '--sl-reel-item': p.item } }, slot()), { children: items });
export const Switcher = define('Switcher', { gap, limit: '30rem' }, (p) => h('div', { 'data-gap': p.gap, style: { '--sl-switcher': p.limit } }, slot()), { children: items });
export const Overlay = define('Overlay', { align: 'end' as 'start' | 'center' | 'end' }, (p) => h('div', { 'data-align': p.align }, slot(), region('over', 'div', { class: 'sl-over' })), { children: 'Picture', slots: { over: 'Caption' }, choices: { align: ['start', 'center', 'end'] } });
export const PageLayout = define('PageLayout', {}, () => h('div', {}, region('header', 'header'), h('main', {}, slot()), region('footer', 'footer')), { children: 'Page', slots: { header: 'Header', footer: 'Footer' } });
export const Panel = define('Panel', { title: '' }, (p) => h('section', {}, p.title && h('header', {}, h('h2', {}, p.title), region('actions', 'div', { class: 'sl-actions' })), h('div', {}, slot())), { props: { title: 'Details' }, children: 'Panel body' });
export const Inset = define('Inset', { size: 'md' as 'sm' | 'md' | 'lg' }, (p) => h('div', { 'data-size': p.size }, slot()), { children: 'Inset content', choices: { size: ['sm', 'md', 'lg'] } });
