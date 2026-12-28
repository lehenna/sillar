import { define, use } from '../component.js';
import { Button } from './actions.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';
import { particles, type Season } from '../season.js';

/** La puerta de Blobgate: arcos concéntricos que respiran. */
export const Arches = define('Arches', { count: 9 }, (p) =>
  h('div', { 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 2000 2000' }, Array.from({ length: p.count }, (_, i) => {
    const r = 960 - i * (774 / p.count);
    return h('path', { d: `M${1000 - r} 2000V940a${r} ${r} 0 0 1 ${2 * r} 0V2000`, style: { '--sl-i': i } });
  }))),
);
export const Aurora = define('Aurora', {}, () => h('div', { 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {})));
export const GridBackground = define('GridBackground', {}, () => h('div', {}, slot()), { children: 'Blueprint' });
export const DotsBackground = define('DotsBackground', {}, () => h('div', {}, slot()), { children: 'Dots' });
export const Grain = define('Grain', {}, () => h('div', { 'aria-hidden': 'true' }));
export const Glow = define('Glow', {}, () => h('div', {}, slot()), { children: 'Glowing' });
export const SeasonAtmosphere = define('SeasonAtmosphere', { season: '' as Season, count: 24 }, (p) => h('div', { 'data-season': p.season || undefined, 'data-sl': p.season ? undefined : 'season', 'aria-hidden': 'true' }, particles(p.count).map((style) => h('i', { style }))), {
  props: { season: 'winter', count: 6 },
});
export const CustomCursor = define('CustomCursor', {}, () => h('div', { 'data-sl': 'cursor', 'aria-hidden': 'true' }, h('i', {}), h('b', {})));
export const Marquee = define('Marquee', { seconds: 20 }, (p) => h('div', { style: { '--sl-marquee': `${p.seconds}s` } }, h('div', {}, slot()), h('div', { 'aria-hidden': 'true' }, slot())), { children: 'Go · Rust · TypeScript' });
export const Reveal = define('Reveal', { delay: 0, from: 'up' as 'up' | 'down' | 'left' | 'right' | 'zoom' }, (p) => h('div', { 'data-sl': 'reveal', 'data-from': p.from, style: { '--sl-delay': `${p.delay}ms` } }, slot()), { children: 'Appears on scroll' });
export const Pop = define('Pop', {}, () => h('div', {}, slot()), { children: 'Pops in' });
export const Rise = define('Rise', { delay: 0 }, (p) => h('div', { style: { '--sl-delay': `${p.delay}ms` } }, slot()), { children: 'Rises' });
export const Float = define('Float', {}, () => h('div', {}, slot()), { children: 'Floats' });
export const Typewriter = define('Typewriter', { words: [] as string[] }, (p) => h('span', { 'data-sl': 'typewriter', 'data-words': JSON.stringify(p.words), 'aria-label': p.words.join(', ') }, p.words[0] ?? ''), { props: { words: ['fast', 'typed'] } });
export const CountUp = define('CountUp', { to: 100, suffix: '' }, (p) => h('span', { 'data-sl': 'count-up', 'data-to': p.to, 'data-suffix': p.suffix }, `${p.to}${p.suffix}`), { props: { to: 1200, suffix: '+' } });
export const Tilt = define('Tilt', {}, () => h('div', { 'data-sl': 'tilt' }, slot()), { children: 'Tilts' });
export const Spotlight = define('Spotlight', {}, () => h('div', { 'data-sl': 'spotlight' }, slot()), { children: 'Follows the pointer' });
export const Magnetic = define('Magnetic', {}, () => h('span', { 'data-sl': 'magnetic' }, slot()), { children: 'Magnetic' });
export const Ripple = define('Ripple', {}, () => h('span', { 'data-sl': 'ripple' }, slot()), { children: 'Ripple' });
export const Parallax = define('Parallax', { speed: 0.2 }, (p) => h('div', { 'data-sl': 'parallax', 'data-speed': p.speed }, slot()), { children: 'Parallax' });
export const Confetti = define('Confetti', {}, () => h('span', { 'data-sl': 'confetti' }, slot()), { children: 'Celebrate' });
export const BorderBeam = define('BorderBeam', {}, () => h('div', {}, slot()), { children: 'Animated border' });
export const Carousel = define('Carousel', { previousLabel: 'Previous', nextLabel: 'Next', label: 'Carousel' }, (p) =>
  h('div', { 'data-sl': 'carousel', role: 'region', 'aria-label': p.label }, h('div', { class: 'sl-track', tabindex: '0' }, slot()), h('button', { type: 'button', 'data-move': '-1', 'aria-label': p.previousLabel }, icon('chevronLeft', 16)), h('button', { type: 'button', 'data-move': '1', 'aria-label': p.nextLabel }, icon('chevronRight', 16))),
  { children: 'Slides' });
export const CodeBox = define('CodeBox', { text: '', label: 'Copy' }, (p) => h('div', {}, h('pre', {}, p.text), use(Button, { variant: 'ghost', size: 'sm', 'data-sl': 'copy', 'data-text': p.text }, h('span', {}, p.label))), { props: { text: 'pnpm add @sillarui/vue' } });
export const Terminal = define('Terminal', { title: 'bash', lines: [] as string[] }, (p) => h('div', {}, h('header', {}, h('i', {}), h('i', {}), h('i', {}), h('span', {}, p.title)), h('pre', {}, p.lines.map((line, i) => h('span', { style: { '--sl-i': i } }, line)), h('b', {}))), {
  props: { lines: ['$ pnpm check', 'ok'] },
});
export const BrowserFrame = define('BrowserFrame', { url: '' }, (p) => h('figure', {}, h('header', {}, h('i', {}), h('i', {}), h('i', {}), h('span', {}, p.url)), h('div', {}, slot())), { props: { url: 'lehenna.com' }, children: 'Preview' });
export const PhoneFrame = define('PhoneFrame', {}, () => h('div', {}, region('status', 'header'), h('div', {}, slot())), { children: 'Screen' });

const wrap = (name: string, text: string) => define(name, {}, () => h('div', {}, slot()), { children: text });
const scene = (name: string, parts: number) => define(name, {}, () => h('div', { 'aria-hidden': 'true' }, Array.from({ length: parts }, (_, n) => h('i', { style: { '--sl-i': n } }))));

export const Shine = wrap('Shine', 'Shines on hover');
export const Halo = wrap('Halo', 'Halo');
export const Pulse = wrap('Pulse', 'Pulse');
export const Breathe = wrap('Breathe', 'Breathes');
export const Wiggle = wrap('Wiggle', 'Wiggles on hover');
export const Lift = wrap('Lift', 'Lifts on hover');
export const Scanlines = wrap('Scanlines', 'Retro');
export const Waves = scene('Waves', 3);
export const Blobs = scene('Blobs', 3);
export const Starfield = scene('Starfield', 40);
export const Orbit = define('Orbit', { seconds: 12 }, (p) => h('div', { style: { '--sl-orbit': `${p.seconds}s` } }, region('center', 'div', { class: 'sl-orbit-center' }), h('div', { class: 'sl-orbit-ring' }, slot())), { children: '●', slots: { center: 'Core' } });
export const Ribbon = define('Ribbon', { label: 'New' }, (p) => h('div', {}, slot(), h('span', {}, p.label)), { children: 'Card' });
