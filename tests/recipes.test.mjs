// Each "sillarui add" copy paints the same as the package component, with the same data.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { html, registry } from '@sillarui/core';
import { JSDOM } from 'jsdom';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { createSSRApp, h } from 'vue';
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc';
import { renderToString } from 'vue/server-renderer';
import { blockFiles, blocks } from '../packages/cli/add.js';
import recipes from '../packages/cli/recipes.js';

const here = dirname(fileURLToPath(import.meta.url));

/** The recipes that ask for different data than the component, or none in the example. */
const samples = {
  Card: { props: { title: 'Plan', description: 'Monthly' }, core: ['Plan', 'Monthly', 'Card body'] },
  Pagination: { props: { pages: [{ label: '1', href: '?page=1', current: true }, { label: '2', href: '?page=2' }] }, core: ['1', '2'] },
  Poll: { props: { question: 'Next?', voted: 'a', options: [{ id: 'a', label: 'Charts', percent: 70 }, { id: 'b', label: 'Maps', percent: 30 }] }, core: ['Next?', 'Charts', '70%', 'Maps'] },
  Popover: { props: { label: 'Open', id: 'pop' }, core: ['Open'] },
  Select: { props: { id: 'f', label: 'Name', options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }], value: 'a' }, core: ['Name', 'Alpha', 'Beta'] },
  Combobox: { props: { id: 'f', label: 'Name', options: [{ value: 'a', label: 'Alpha' }] }, core: ['Name', 'Alpha'] },
};

/** The visible text and the tags, without classes or ids. */
const shape = (markup) => {
  const { body } = new JSDOM(`<body>${markup.replace(/<!--.*?-->/g, '')}</body>`).window.document;
  return { tags: [...body.querySelectorAll('*')].filter((e) => !e.closest('svg') || e.tagName === 'svg').map((e) => e.tagName.toLowerCase()), text: body.textContent.replace(/\s+/g, '') };
};

const expected = (name, extra = {}) => {
  const component = registry.find((c) => c.name === name);
  const { props = {}, slots, children } = component.example;
  const given = { ...props, ...extra };
  return { component, slots: slots ?? {}, props: { ...given, ...samples[name]?.props }, markup: html(component, given, { ...slots, ...(children && { default: children }) }, 'x') };
};

/** Blocks are also tested loading, with an error and with nothing to show. */
const states = (name) => {
  const { defaults, example } = registry.find((c) => c.name === name);
  if (!('loading' in defaults)) return 'error' in defaults ? [{}, { error: 'Failed.' }, ...('success' in defaults ? [{ success: 'Sent.' }] : [])] : [{}];
  const lists = Object.entries(example.props ?? {}).filter(([, value]) => Array.isArray(value));
  return [{}, { loading: true }, { error: 'Failed.' }, ...(lists.length ? [Object.fromEntries(lists.map(([prop]) => [prop, []]))] : [])];
};

function check(name, markup, core) {
  const own = shape(markup);
  if (samples[name]) return samples[name].core.forEach((piece) => assert.ok(markup.includes(piece), `${name}: ${piece} missing in ${markup.slice(0, 300)}`));
  const theirs = shape(core);
  assert.deepEqual(own.tags, theirs.tags, name);
  assert.equal(own.text, theirs.text, name);
}

test('every copy draws the same as its component, in React and in Vue', async (t) => {
  const folder = mkdtempSync(join(here, '.recipes-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const warnings = [];
  t.mock.method(console, 'error', (...args) => warnings.push(args.join(' ').slice(0, 200)));
  t.mock.method(console, 'warn', (...args) => warnings.push(args.join(' ').slice(0, 200)));
  const load = async (file, code) => {
    writeFileSync(join(folder, file), code);
    return import(pathToFileURL(join(folder, file)).href);
  };
  const failures = [];
  const loaded = new Map();
  const once = async (file, code) => loaded.get(file) ?? loaded.set(file, await load(file, code())).get(file);
  const one = async (name, extra) => {
    const { props, slots, markup } = expected(name, extra);
    const children = registry.find((c) => c.name === name).example.children;

    const react = await once(`${name}.mjs`, () => {
      const [tsx] = Object.values(blockFiles([name], { framework: 'react', typescript: true }));
      return ts.transpileModule(tsx, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext } }).outputText;
    });
    check(name, renderToStaticMarkup(createElement(react[name], { ...props, ...slots }, children)), markup);

    const vue = await once(`${name}.vue.mjs`, () => {
      const [sfc] = Object.values(blockFiles([name], { framework: 'vue' }));
      const { descriptor } = parse(sfc, { filename: `${name}.vue` });
      const script = compileScript(descriptor, { id: name });
      const template = compileTemplate({ source: descriptor.template.content, filename: `${name}.vue`, id: name, compilerOptions: { bindingMetadata: script.bindings } });
      assert.deepEqual(template.errors, [], name);
      return `${script.content.replace('export default', 'const component =')}\n${template.code.replace('export function render', 'function render')}\ncomponent.render = render;\nexport default component;\n`;
    });
    check(name, await renderToString(createSSRApp({ render: () => h(vue.default, props, Object.fromEntries(Object.entries({ ...slots, ...(children && { default: children }) }).map(([slot, content]) => [slot, () => content]))) })), markup);
    assert.deepEqual(warnings.splice(0), [], name);
  };
  // All of them, to see at once which fail.
  const cases = [...Object.keys(recipes).map((name) => [name]), ...blocks.flatMap((name) => states(name).map((extra) => [name, extra]))];
  for (const [name, extra] of cases) await one(name, extra).catch((error) => failures.push(`${name} ${JSON.stringify(extra ?? {})}: ${error.message.slice(0, 300)}`));
  assert.deepEqual(failures, []);
});

test('every TypeScript copy of a block passes a strict type check', (t) => {
  // Inside the React package, where its types are and it can find itself.
  const folder = mkdtempSync(join(here, '../packages/react/.types-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const paths = Object.entries(blockFiles(blocks, { framework: 'react', typescript: true })).map(([file, source]) => {
    writeFileSync(join(folder, file), source);
    return join(folder, file);
  });
  const program = ts.createProgram(paths, { strict: true, noEmit: true, skipLibCheck: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map((d) => `${d.file?.fileName.split('/').pop()}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`), []);
});
