// Diálogos: mover, redimensionar, maximizar y su voz. Requiere "pnpm build".
import assert from 'node:assert/strict';
import test from 'node:test';
import { dom } from './dom.mjs';

// Los comportamientos se cargan al usarse; aquí se traen antes para probarlos al momento.
await (await import('@sillarui/core')).loadBehaviors();

const core = await import('@sillarui/core');
dom.window.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
dom.window.HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new dom.window.Event('close'));
};
globalThis.requestAnimationFrame = (fn) => (fn(), 0);
globalThis.localStorage = dom.window.localStorage;

const mount = (component, props) => {
  document.body.innerHTML = core.renderToString(core.resolve(component, { id: 'w', title: 'T', ...props }, 'w'));
  core.mountAll(document.body);
  return document.querySelector('dialog');
};
const fire = (element, type, init) => element.dispatchEvent(new dom.window.MouseEvent(type, { bubbles: true, ...init }));
const key = (element, name) => element.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: name, bubbles: true }));
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

test('a plain dialog has no window tools', () => {
  const dialog = mount(core.Dialog, {});
  assert.equal(dialog.dataset.sl, 'dialog');
  assert.equal(dialog.querySelectorAll('[data-move], [data-resize], [data-maximize]').length, 0);
});

test('it moves and resizes with the keyboard and remembers', () => {
  const dialog = mount(core.Dialog, { movable: true, resizable: true, remember: 'test' });
  dialog.getBoundingClientRect = () => ({ left: 200, top: 200, width: 400, height: 300 });
  key(dialog.querySelector('[data-move]'), 'ArrowRight');
  assert.equal(dialog.style.translate, '16px 0px');
  key(dialog.querySelector('[data-resize]'), 'ArrowDown');
  assert.equal(dialog.style.height, '316px');
  assert.equal(JSON.parse(localStorage.getItem('sl-window:test')).height, 316);
  key(dialog.querySelector('[data-move]'), 'Home');
  assert.equal(dialog.style.translate, '');
  assert.equal(dialog.style.height, '');
});

test('it maximizes and restores', () => {
  const dialog = mount(core.Dialog, { maximizable: true });
  const button = dialog.querySelector('[data-maximize]');
  fire(button, 'click');
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  fire(button, 'click');
  assert.equal(dialog.hasAttribute('data-maximized'), false);
});

test('side panels stay anchored', () => {
  const drawer = mount(core.Drawer, { movable: true, resizable: true, maximizable: true });
  assert.equal(drawer.querySelector('[data-move], [data-maximize]'), null);
  assert.ok(drawer.querySelector('[data-resize]'));
});

test('every surface announces itself', async () => {
  const events = [];
  for (const name of ['sl-open', 'sl-close']) document.addEventListener(name, () => events.push(name));
  const dialog = mount(core.Dialog, {});
  dialog.showModal();
  await settle();
  dialog.close();
  assert.deepEqual(events, ['sl-open', 'sl-close']);
  const names = core.soundNames();
  for (const kind of ['dialog', 'drawer', 'sheet', 'confirm', 'command']) for (const moment of ['open', 'close']) assert.ok(names.includes(`${kind}-${moment}`), kind);
});

test('a click outside shakes a confirmation instead of closing it', () => {
  const dialog = mount(core.ConfirmDialog, {});
  dialog.showModal();
  fire(dialog, 'pointerdown');
  fire(dialog, 'click');
  assert.equal(dialog.open, true);
  assert.equal(dialog.getAttribute('data-animating'), 'shake');
});
