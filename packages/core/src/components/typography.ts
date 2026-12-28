import { define } from '../component.js';
import { icon } from '../icons.js';
import { h, slot } from '../node.js';

export const Heading = define('Heading', { level: 2 as 1 | 2 | 3 | 4 | 5 | 6 }, (p) => h(`h${p.level}`, { 'data-level': p.level }, slot()), { children: 'Heading' });
export const Text = define('Text', { size: 'md' as 'xs' | 'sm' | 'md' | 'lg', tone: 'default' as 'default' | 'muted' | 'accent' | 'danger' }, (p) => h('p', { 'data-size': p.size, 'data-tone': p.tone }, slot()), {
  children: 'Body text',
  choices: { size: ['xs', 'sm', 'md', 'lg'], tone: ['default', 'muted', 'accent', 'danger'] },
});
export const Lead = define('Lead', {}, () => h('p', {}, slot()), { children: 'A larger introduction.' });
export const Kicker = define('Kicker', { index: '' }, (p) => h('p', {}, p.index && h('b', {}, p.index), slot()), { props: { index: '01' }, children: 'Philosophy' });
export const Link = define('Link', { href: '#', external: false, arrow: false }, (p) => h('a', { href: p.href, target: p.external ? '_blank' : undefined, rel: p.external ? 'noreferrer' : undefined }, slot(), p.arrow && icon(p.external ? 'external' : 'arrowRight', 14)), {
  props: { arrow: true },
  children: 'Read more',
});
export const Code = define('Code', {}, () => h('code', {}, slot()), { children: 'pnpm add' });
export const Kbd = define('Kbd', {}, () => h('kbd', {}, slot()), { children: 'Ctrl K' });
export const Blockquote = define('Blockquote', { cite: '' }, (p) => h('figure', {}, h('blockquote', {}, slot()), p.cite && h('figcaption', {}, p.cite)), { props: { cite: 'Someone' }, children: 'A quote worth keeping.' });
export const Mark = define('Mark', {}, () => h('mark', {}, slot()), { children: 'highlighted' });
export const Prose = define('Prose', {}, () => h('div', {}, slot()), { children: 'Long form content' });
export const GradientText = define('GradientText', {}, () => h('span', {}, slot()), { children: 'Gradient' });
export const ShimmerText = define('ShimmerText', {}, () => h('span', {}, slot()), { children: 'Shimmer' });
export const OutlineText = define('OutlineText', {}, () => h('span', {}, slot()), { children: 'LEHENNA' });
export const Signature = define('Signature', {}, () => h('span', {}, slot()), { children: 'Lehenna' });
export const VisuallyHidden = define('VisuallyHidden', {}, () => h('span', {}, slot()), { children: 'For screen readers' });
