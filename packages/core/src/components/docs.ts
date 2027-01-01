/* Pieces for documenting: commands, routes, parameters and the status of a service. */
import { define, use, part } from '../component.js';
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
export const ShortcutListRoot = part('ShortcutList', 'ShortcutListRoot', {}, () => h('dl', { class: 'sl-shortcut-list' }, slot()));
export const ShortcutItem = part('ShortcutList', 'ShortcutItem', { label: '', keys: [] as string[] }, (p) => h('div', {}, h('dt', {}, p.label), h('dd', {}, p.keys.map((k) => h('kbd', { class: 'sl-kbd' }, k)), slot())), { props: { label: 'Search', keys: ['Ctrl', 'K'] }, children: '' });
export const ShortcutList = define('ShortcutList', { shortcuts: [] as { label: string; keys: string[] }[] }, (p) =>
  use(ShortcutListRoot, {}, p.shortcuts.map((s) => use(ShortcutItem, { label: s.label, keys: s.keys }))),
  { props: { shortcuts: [{ label: 'Search', keys: ['Ctrl', 'K'] }, { label: 'Close', keys: ['Esc'] }] } });
export const EnvListRoot = part('EnvList', 'EnvListRoot', {}, () => h('dl', { class: 'sl-env-list' }, slot()));
export const EnvListItem = part('EnvList', 'EnvListItem', { name: '', example: '' }, (p) => h('div', {}, h('dt', {}, h('code', {}, p.name)), h('dd', {}, slot(), p.example && h('code', {}, p.example))), { props: { name: 'SITE_BASE' }, children: 'Path the site is served from.' });
export const EnvList = define('EnvList', { variables: [] as { name: string; text?: string; example?: string }[] }, (p) =>
  use(EnvListRoot, {}, p.variables.map((v) => use(EnvListItem, { name: v.name, example: v.example ?? '' }, v.text ?? ''))),
  { props: { variables: [{ name: 'SITE_BASE', text: 'Path the site is served from.', example: '/sillarui/' }] } });
export const DocHeader = define('DocHeader', { title: '', text: '', version: '', updated: '', updatedLabel: 'Updated' }, (p) =>
  h('header', {}, h('h1', {}, p.title, p.version && h('small', {}, p.version)), p.text && h('p', {}, p.text), p.updated && h('p', { class: 'sl-meta' }, `${p.updatedLabel} ${p.updated}`), region('actions', 'div', { class: 'sl-actions' })),
  { props: { title: 'Theming', text: 'Change the look with tokens.', version: 'v1.3', updated: '2027-01-12' } });
export const RequirementsRoot = part('Requirements', 'RequirementsRoot', { title: 'Before you start' }, (p) => h('aside', { class: 'sl-requirements' }, h('b', {}, p.title), h('ul', {}, slot())));
export const RequirementsItem = part('Requirements', 'RequirementsItem', { icon: 'check' }, (p) => h('li', {}, icon(p.icon, 14), slot()), { children: 'Node 22 or newer' });
export const Requirements = define('Requirements', { title: 'Before you start', items: [] as string[] }, (p) =>
  use(RequirementsRoot, { title: p.title }, p.items.map((i) => use(RequirementsItem, {}, i))),
  { props: { items: ['Node 22 or newer', 'A package manager'] } });
export const HelpfulPrompt = define('HelpfulPrompt', { question: 'Was this helpful?', yesLabel: 'Yes', noLabel: 'No' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.question }, h('span', {}, p.question), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'data-size': 'sm', value: 'yes' }, p.yesLabel), h('button', { type: 'button', class: 'sl-button', 'data-variant': 'outline', 'data-size': 'sm', value: 'no' }, p.noLabel)));
export const UptimeBar = define('UptimeBar', { name: '', days: [] as ('up' | 'slow' | 'down')[], uptime: '', upLabel: 'Up', slowLabel: 'Slow', downLabel: 'Down' }, (p) => {
  const names = { up: p.upLabel, slow: p.slowLabel, down: p.downLabel };
  const count = (kind: keyof typeof names) => `${names[kind]} ${p.days.filter((d) => d === kind).length}`;
  return h('div', {}, h('header', {}, h('b', {}, p.name), h('span', {}, p.uptime)), h('div', { role: 'img', 'aria-label': `${p.name}: ${count('up')}, ${count('slow')}, ${count('down')}` }, p.days.map((d) => h('i', { 'data-state': d }))), slot());
}, { props: { name: 'API', uptime: '99.9%', days: ['up', 'up', 'slow', 'up', 'up', 'down', 'up', 'up'] } });
