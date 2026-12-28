/* Piezas para documentar: comandos, rutas, parámetros y estado de un servicio. */
import { define, use } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';
import { CodeTabs } from './navigation.js';

const copy = (text: string, label: string) => h('button', { type: 'button', 'data-sl': 'copy', 'data-text': text, 'aria-label': label }, icon('copy', 14));

export const InstallCommand = define('InstallCommand', { command: '', copyLabel: 'Copy' }, (p) =>
  h('div', {}, h('code', {}, p.command), copy(p.command, p.copyLabel)), { props: { command: 'pnpm add @sillarui/react' } });
export const PackageTabs = define('PackageTabs', { name: '', label: 'Package manager' }, (p, id) =>
  h('div', {}, use(CodeTabs, { id, label: p.label, tabs: [['npm', 'npm install'], ['pnpm', 'pnpm add'], ['yarn', 'yarn add'], ['bun', 'bun add']].map(([tool, verb]) => ({ id: tool!, label: tool!, content: `${verb} ${p.name}` })) })),
  { props: { id: 'install', name: '@sillarui/react' } });
export const Snippet = define('Snippet', { file: '', code: '', copyLabel: 'Copy' }, (p) =>
  h('figure', {}, h('figcaption', {}, icon('code', 14), h('span', {}, p.file), copy(p.code, p.copyLabel)), h('pre', { tabindex: '0' }, h('code', {}, p.code))),
  { props: { file: 'app.tsx', code: "import '@sillarui/styles/styles.css';" } });
export const ApiEndpoint = define('ApiEndpoint', { method: 'GET' as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: '', summary: '' }, (p) =>
  h('div', { 'data-method': p.method }, h('b', {}, p.method), h('code', {}, p.path), p.summary && h('span', {}, p.summary)),
  { props: { path: '/api/themes', summary: 'List themes' } });
export const ParamTable = define('ParamTable', { params: [] as { name: string; type: string; text?: string; required?: boolean }[], nameLabel: 'Name', typeLabel: 'Type', textLabel: 'Description', requiredLabel: 'Required' }, (p) =>
  h('div', { tabindex: '0' }, h('table', {}, h('thead', {}, h('tr', {}, [p.nameLabel, p.typeLabel, p.textLabel].map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, p.params.map((x) => h('tr', {}, h('th', { scope: 'row' }, h('code', {}, x.name), x.required && h('small', {}, p.requiredLabel)), h('td', {}, h('code', {}, x.type)), h('td', {}, x.text ?? '')))))),
  { props: { params: [{ name: 'locale', type: 'string', text: 'Language of the built-in texts.' }, { name: 'id', type: 'string', required: true }] } });
export const ShortcutList = define('ShortcutList', { shortcuts: [] as { label: string; keys: string[] }[] }, (p) =>
  h('dl', {}, p.shortcuts.map((s) => h('div', {}, h('dt', {}, s.label), h('dd', {}, s.keys.map((k) => h('kbd', { class: 'sl-kbd' }, k)))))),
  { props: { shortcuts: [{ label: 'Search', keys: ['Ctrl', 'K'] }, { label: 'Close', keys: ['Esc'] }] } });
export const EnvList = define('EnvList', { variables: [] as { name: string; text?: string; example?: string }[] }, (p) =>
  h('dl', {}, p.variables.map((v) => h('div', {}, h('dt', {}, h('code', {}, v.name)), h('dd', {}, v.text ?? '', v.example && h('code', {}, v.example))))),
  { props: { variables: [{ name: 'SITE_BASE', text: 'Path the site is served from.', example: '/sillarui/' }] } });
export const DocHeader = define('DocHeader', { title: '', text: '', version: '', updated: '', updatedLabel: 'Updated' }, (p) =>
  h('header', {}, h('h1', {}, p.title, p.version && h('small', {}, p.version)), p.text && h('p', {}, p.text), p.updated && h('p', { class: 'sl-meta' }, `${p.updatedLabel} ${p.updated}`), region('actions', 'div', { class: 'sl-actions' })),
  { props: { title: 'Theming', text: 'Change the look with tokens.', version: 'v1.3', updated: '2027-01-12' } });
export const Requirements = define('Requirements', { title: 'Before you start', items: [] as string[] }, (p) =>
  h('aside', {}, h('b', {}, p.title), h('ul', {}, p.items.map((i) => h('li', {}, icon('check', 14), i)))),
  { props: { items: ['Node 22 or newer', 'A package manager'] } });
export const HelpfulPrompt = define('HelpfulPrompt', { question: 'Was this helpful?', yesLabel: 'Yes', noLabel: 'No' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.question }, h('span', {}, p.question), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'data-size': 'sm', value: 'yes' }, p.yesLabel), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'data-size': 'sm', value: 'no' }, p.noLabel)));
export const UptimeBar = define('UptimeBar', { name: '', days: [] as ('up' | 'slow' | 'down')[], uptime: '', upLabel: 'Up', slowLabel: 'Slow', downLabel: 'Down' }, (p) => {
  const names = { up: p.upLabel, slow: p.slowLabel, down: p.downLabel };
  const count = (kind: keyof typeof names) => `${names[kind]} ${p.days.filter((d) => d === kind).length}`;
  return h('div', {}, h('header', {}, h('b', {}, p.name), h('span', {}, p.uptime)), h('div', { role: 'img', 'aria-label': `${p.name}: ${count('up')}, ${count('slow')}, ${count('down')}` }, p.days.map((d) => h('i', { 'data-state': d }))), slot());
}, { props: { name: 'API', uptime: '99.9%', days: ['up', 'up', 'slow', 'up', 'up', 'down', 'up', 'up'] } });
