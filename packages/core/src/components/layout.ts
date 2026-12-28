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
