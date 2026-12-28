// Componentes definidos fuera de la librería, con lo que exporta cada paquete.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dom } from './dom.mjs';

// Los comportamientos se cargan al usarse; aquí se traen antes para probarlos al momento.
await (await import('@sillarui/core')).loadBehaviors();

const { define, h, slot, mountAll, register, start } = await import('@sillarui/core');
const react = await import('@sillarui/react');
const vue = await import('@sillarui/vue');
const { renderToString } = await import('@vue/server-renderer');
const { createElement } = await import('react');
const { renderToStaticMarkup } = await import('react-dom/server');
const { createSSRApp, h: vueH } = await import('vue');

const OwnNote = define('OwnNote', { tone: 'accent' }, (p) => h('p', { 'data-tone': p.tone }, slot()));
const expected = '<p data-tone="accent" class="sl-own-note extra">Hello</p>';

const parse = (html) => {
  const box = dom.window.document.createElement('div');
  box.innerHTML = html.replace(/<!--.*?-->/gs, '');
  return box.firstElementChild;
};
const same = (html) => assert.ok(parse(html).isEqualNode(parse(expected)), html);

test('react renders a component of your own', () => {
  same(renderToStaticMarkup(createElement(react.createStatic(OwnNote), { className: 'extra' }, 'Hello')));
  same(renderToStaticMarkup(createElement(react.create(OwnNote), { className: 'extra' }, 'Hello')));
});

test('vue renders a component of your own', async () => {
  const Note = vue.create(OwnNote);
  same(await renderToString(createSSRApp({ render: () => vueH(Note, { class: 'extra' }, { default: () => 'Hello' }) })));
});

test('astro renders a component of your own', () => {
  const page = readFileSync(new URL('../examples/showcase/dist/own/index.html', import.meta.url), 'utf8');
  assert.match(page, /<p data-tone="accent" data-sl="own-note" class="sl-own-note extra">Hello<\/p>/);
});

test('a behavior registered after the page starts still mounts, once', () => {
  document.body.innerHTML = '<p data-sl="late-one"></p>';
  const element = document.body.firstElementChild;
  let mounts = 0;
  start();
  register('late-one', () => void mounts++);
  mountAll(element);
  assert.equal(mounts, 1);
});

test('unmounting undoes a behavior and lets it mount again', () => {
  const seen = [];
  register('undone', () => {
    seen.push('on');
    return () => seen.push('off');
  });
  // Se crea después de registrar: así lo activa la llamada que luego lo deshace.
  document.body.innerHTML = '<p data-sl="undone"></p>';
  const element = document.body.firstElementChild;
  mountAll(element)();
  mountAll(element);
  assert.deepEqual(seen, ['on', 'off', 'on']);
});
