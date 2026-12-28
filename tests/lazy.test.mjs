// Cada aplicación carga solo los comportamientos que su página usa.
import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><body></body>');
Object.assign(globalThis, { window, document: window.document, HTMLElement: window.HTMLElement, CustomEvent: window.CustomEvent, Element: window.Element, MutationObserver: window.MutationObserver });
const core = await import('@sillarui/core');
const { catalog } = await import('../packages/core/dist/behaviors/catalog.js');

const element = (names) => {
  const node = document.createElement('div');
  node.dataset.sl = names;
  node.innerHTML = '<button type="button" data-dismiss>x</button>';
  return document.body.appendChild(node);
};
const settled = () => new Promise((done) => setTimeout(done, 20));

test('every behavior is in the catalog and loads', async () => {
  for (const [name, [source, key]] of Object.entries(catalog)) assert.equal(typeof (await source())[key], 'function', name);
  assert.ok('dismiss' in catalog && 'movable' in catalog);
});

test('a behavior arrives after mounting, and not if the element left first', async () => {
  const kept = element('dismiss');
  const left = element('dismiss');
  core.mount(kept);
  core.mount(left)();
  await settled();
  kept.querySelector('button').click();
  left.querySelector('button').click();
  await settled();
  assert.ok(!kept.isConnected || kept.hidden);
  assert.ok(left.isConnected && !left.hidden);
});
