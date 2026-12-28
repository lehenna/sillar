import { define, part, use } from '../component.js';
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

export const Display = define('Display', { level: 1 as 1 | 2 | 3 }, (p) => h(`h${p.level}`, {}, slot()), { children: 'Big idea', choices: { level: [1, 2, 3] } });
export const Caption = define('Caption', {}, () => h('span', {}, slot()), { children: 'Figure 1. The quarry.' });
export const Abbr = define('Abbr', { meaning: '' }, (p) => h('abbr', { tabindex: '0', 'data-tip': p.meaning }, slot(), h('span', { class: 'sl-visually-hidden' }, ` (${p.meaning})`)), { props: { meaning: 'Server side rendering' }, children: 'SSR' });
export const Address = define('Address', { name: '', lines: [] as string[], email: '', phone: '' }, (p) =>
  h('address', {}, p.name && h('b', {}, p.name), p.lines.map((l) => h('span', {}, l)), p.email && h('a', { href: `mailto:${p.email}` }, p.email), p.phone && h('a', { href: `tel:${p.phone.replace(/\s/g, '')}` }, p.phone)),
  { props: { name: 'Lehenna', lines: ['Quarry street 1', 'Arequipa'], email: 'hello@example.com' } });
export const NumberedHeading = define('NumberedHeading', { number: '', level: 2 as 2 | 3 }, (p) => h(`h${p.level}`, {}, h('span', {}, p.number), slot()), { props: { number: '01' }, children: 'Install', choices: { level: [2, 3] } });
export const DropCap = define('DropCap', {}, () => h('p', {}, slot()), { children: 'Once upon a time there was one component.' });
export const Truncate = define('Truncate', { lines: 2 }, (p) => h('p', { style: { '--sl-lines': p.lines } }, slot()), { children: 'A long text that is cut after a couple of lines so that cards stay the same height.' });
export const Underline = define('Underline', {}, () => h('span', {}, slot()), { children: 'underlined' });
export const Diff = define('Diff', { before: '', after: '', removedLabel: 'Removed', addedLabel: 'Added' }, (p) =>
  h('span', {}, p.before && h('del', { 'aria-label': `${p.removedLabel} ${p.before}` }, p.before), p.after && h('ins', { 'aria-label': `${p.addedLabel} ${p.after}` }, p.after)),
  { props: { before: 'colour', after: 'color' } });
export const Footnote = define('Footnote', { number: 1, label: 'Note' }, (p, id) => h('sup', {}, h('a', { href: `#note-${p.number}`, id, 'aria-label': `${p.label} ${p.number}` }, p.number)), { props: { number: 1 } });
export const GlossaryRoot = part('Glossary', 'GlossaryRoot', {}, () => h('dl', { class: 'sl-glossary' }, slot()));
export const GlossaryTerm = part('Glossary', 'GlossaryTerm', {}, () => h('dt', {}, slot()), { children: 'Token' });
export const GlossaryMeaning = part('Glossary', 'GlossaryMeaning', {}, () => h('dd', {}, slot()), { children: 'A named design value.' });
export const Glossary = define('Glossary', { terms: [] as { term: string; meaning: string }[] }, (p) => use(GlossaryRoot, {}, p.terms.map((t) => [use(GlossaryTerm, {}, t.term), use(GlossaryMeaning, {}, t.meaning)])), { props: { terms: [{ term: 'Token', meaning: 'A named design value.' }] } });
