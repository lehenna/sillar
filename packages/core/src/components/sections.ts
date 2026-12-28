/* Secciones de página: un encabezado común y un cuerpo hecho con otros componentes. */
import { define, use, type Example } from '../component.js';
import { h, region, slot, type Child } from '../node.js';
import { Button } from './actions.js';
import { ArticleCard, ContactForm, SubscribeForm, UserCard, type Metric } from './blocks.js';
import { FeatureCard, Gallery, Price, Stat, Testimonial, Timeline, type Entry } from './data.js';
import { Grid, Masonry } from './layout.js';
import { Accordion } from './navigation.js';
import { stateful, states, type States } from './states.js';
import { Kicker, Lead } from './typography.js';

const intro = { eyebrow: '', title: '', text: '', align: 'start' as 'start' | 'center' };
type Intro = typeof intro;

const header = (p: Intro, level: 'h1' | 'h2' = 'h2') =>
  h('div', { class: 'sl-intro' }, p.eyebrow && use(Kicker, {}, p.eyebrow), p.title && h(level, {}, p.title), p.text && use(Lead, {}, p.text));

/** Las que muestran una lista suman carga, error y vacío. */
const listing = <P extends object>(name: string, own: P, list: (props: P) => unknown[], body: (props: P & Intro & States, id: string) => Child, example: Example) =>
  section(name, { ...states, ...own }, (p, id) => {
    const props = p as unknown as P & Intro & States;
    return h('div', { class: 'sl-section-body', 'aria-busy': props.loading ? 'true' : undefined }, stateful(props, !list(props).length, () => body(props, id)));
  }, example);

/** Todas comparten encabezado, alineación y hueco de acciones. */
const section = <P extends object>(name: string, own: P, body: (props: P & Intro, id: string) => Child, example: Example) =>
  define(name, { ...intro, ...own }, (p, id) => h('section', { 'data-align': p.align }, header(p), body(p, id), region('actions', 'div', { class: 'sl-actions' })), example);

const image = [] as { src: string; alt: string }[];

export const Hero = define(
  'Hero',
  { ...intro },
  (p) => h('section', { 'data-align': p.align }, h('div', { class: 'sl-hero-body' }, header(p, 'h1'), slot(), region('actions', 'div', { class: 'sl-actions' })), region('media', 'div', { class: 'sl-hero-media' })),
  { props: { eyebrow: 'New', title: 'Build once, use everywhere', text: 'One component for React, Vue and Astro.' }, slots: { actions: 'Get started' } },
);

export const CallToAction = section('CallToAction', { align: 'center' as Intro['align'] }, () => slot(), { props: { title: 'Ready to start?', text: 'It takes a minute.' }, slots: { actions: 'Create account' } });

export const FeatureGrid = listing(
  'FeatureGrid',
  { features: [] as { title: string; text: string; icon?: string }[] },
  (p) => p.features,
  (p) => use(Grid, {}, p.features.map((f) => use(FeatureCard, { title: f.title, icon: f.icon ?? 'star' }, f.text))),
  { props: { title: 'Features', features: [{ title: 'Fast', text: 'HTML from the server.', icon: 'bolt' }, { title: 'Safe', text: 'Checked on every change.', icon: 'shield' }] } },
);

export const FeatureSplit = section(
  'FeatureSplit',
  { points: [] as string[], reverse: false },
  (p) => h('div', { class: 'sl-feature-split-body', 'data-reverse': p.reverse ? 'true' : undefined }, h('ul', {}, p.points.map((point) => h('li', {}, point))), h('div', {}, slot())),
  { props: { title: 'Made to compose', points: ['Small pieces', 'One source of truth'] }, children: 'Picture' },
);

export const PricingSection = listing(
  'PricingSection',
  { plans: [] as { plan: string; amount: string; period?: string; features: string[]; featured?: boolean; cta: string; href?: string }[] },
  (p) => p.plans,
  (p) => use(Grid, { min: '15rem' }, p.plans.map(({ cta, href, ...plan }) => use(Price, { ...plan }, use(Button, { href: href ?? '#', variant: plan.featured ? 'solid' : 'outline' }, cta)))),
  { props: { title: 'Pricing', plans: [{ plan: 'Free', amount: '$0', features: ['One project'], cta: 'Start' }, { plan: 'Pro', amount: '$9', features: ['Unlimited projects'], featured: true, cta: 'Upgrade' }] } },
);

export const TestimonialWall = listing(
  'TestimonialWall',
  { quotes: [] as { quote: string; author: string; role?: string }[] },
  (p) => p.quotes,
  (p) => use(Masonry, {}, p.quotes.map((q) => use(Testimonial, { author: q.author, role: q.role ?? '' }, q.quote))),
  { props: { title: 'What people say', quotes: [{ quote: 'It just works.', author: 'Ada', role: 'Engineer' }, { quote: 'We shipped in a week.', author: 'Grace' }] } },
);

export const FaqSection = listing(
  'FaqSection',
  { questions: [] as { question: string; answer: string }[] },
  (p) => p.questions,
  (p, id) => use(Accordion, { id: `${id}-faq`, items: p.questions.map((q, n) => ({ id: String(n), label: q.question, content: q.answer })) }),
  { props: { id: 'faq-section', title: 'Questions', questions: [{ question: 'Is it free?', answer: 'Yes, MIT.' }, { question: 'Which frameworks?', answer: 'React, Vue and Astro.' }] } },
);

export const LogoCloud = listing(
  'LogoCloud',
  { logos: [] as { name: string; src: string; href?: string }[] },
  (p) => p.logos,
  (p) => h('ul', {}, p.logos.map((l) => h('li', {}, h(l.href ? 'a' : 'span', { href: l.href }, h('img', { src: l.src, alt: l.name, loading: 'lazy' }))))),
  { props: { title: 'Used by', logos: [{ name: 'Blobgate', src: 'a.png', href: '#' }, { name: 'bbxlang', src: 'b.png' }] } },
);

export const StatsBand = listing(
  'StatsBand',
  { stats: [] as Metric[] },
  (p) => p.stats,
  (p) => use(Grid, { min: '10rem' }, p.stats.map((s) => use(Stat, { ...s }))),
  { props: { title: 'In numbers', stats: [{ label: 'Components', value: '200+' }, { label: 'Frameworks', value: '3' }] } },
);

export const TeamSection = listing(
  'TeamSection',
  { people: [] as { name: string; role?: string; src?: string }[] },
  (p) => p.people,
  (p) => use(Grid, { min: '16rem' }, p.people.map((person) => use(UserCard, { ...person }))),
  { props: { title: 'Team', people: [{ name: 'Ada', role: 'Engineer' }, { name: 'Grace', role: 'Admiral' }] } },
);

export const StepsSection = listing(
  'StepsSection',
  { steps: [] as { title: string; text: string }[] },
  (p) => p.steps,
  (p) => h('ol', {}, p.steps.map((s) => h('li', {}, h('h3', {}, s.title), h('p', {}, s.text)))),
  { props: { title: 'How it works', steps: [{ title: 'Install', text: 'Add the package.' }, { title: 'Use', text: 'Import a component.' }] } },
);

export const GallerySection = listing('GallerySection', { images: image }, (p) => p.images, (p) => use(Gallery, { images: p.images }), { props: { title: 'Gallery', images: [{ src: 'a.png', alt: 'A' }] } });

export const TimelineSection = listing('TimelineSection', { entries: [] as Entry[] }, (p) => p.entries, (p) => use(Timeline, { items: p.entries }), {
  props: { title: 'History', entries: [{ label: 'First release', value: '2026', text: 'It begins.' }] },
});

export const BlogSection = listing(
  'BlogSection',
  { articles: [] as { title: string; href?: string; date?: string; author?: string; excerpt?: string; tags?: string[] }[] },
  (p) => p.articles,
  (p) => use(Grid, {}, p.articles.map(({ excerpt, ...article }) => use(ArticleCard, { ...article }, excerpt ?? ''))),
  { props: { title: 'From the blog', articles: [{ title: 'Layers', author: 'Ada', excerpt: 'Why they matter.' }] } },
);

export const ContactSection = section('ContactSection', { action: '', busy: false, error: '', success: '', errors: {} as Record<string, string> }, (p, id) => use(ContactForm, { id: `${id}-contact`, action: p.action, busy: p.busy, error: p.error, success: p.success, errors: p.errors }), { props: { id: 'contact-section', title: 'Write to us' } });

export const NewsletterSection = section('NewsletterSection', { action: '', align: 'center' as Intro['align'], busy: false, error: '', success: '', errors: {} as Record<string, string> }, (p, id) => use(SubscribeForm, { id: `${id}-news`, action: p.action, busy: p.busy, error: p.error, success: p.success, errors: p.errors }), {
  props: { id: 'news-section', title: 'Stay up to date' },
});
