// El buscador de órdenes se maneja entero con el teclado.
import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { CommandPalette, html, mountAll } from '@sillarui/core';

// Los comportamientos se cargan al usarse; aquí se traen antes para probarlos al momento.
await (await import('@sillarui/core')).loadBehaviors();

test('enter opens the first match and arrows walk the list', () => {
  const markup = html(CommandPalette, { items: [{ label: 'Alpha', value: 'a' }, { label: 'Beta', value: 'b' }] });
  const { window } = new JSDOM(`<!doctype html><body>${markup}</body>`);
  Object.assign(globalThis, { window, document: window.document, HTMLElement: window.HTMLElement, CustomEvent: window.CustomEvent, Element: window.Element, MutationObserver: window.MutationObserver });
  const dialog = window.document.querySelector('dialog');
  dialog.close = () => {};
  const stop = mountAll(window.document.body);
  const picked = [];
  dialog.addEventListener('sl-select', (event) => picked.push(event.detail));
  const field = dialog.querySelector('input');
  const press = (target, key) => target.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  field.value = 'bet';
  field.dispatchEvent(new window.Event('input', { bubbles: true }));
  press(field, 'Enter');
  assert.deepEqual(picked, ['Beta']);

  field.value = '';
  field.dispatchEvent(new window.Event('input', { bubbles: true }));
  press(field, 'ArrowDown');
  assert.equal(window.document.activeElement.textContent, 'Alpha');
  press(window.document.activeElement, 'ArrowDown');
  assert.equal(window.document.activeElement.textContent, 'Beta');
  press(window.document.activeElement, 'ArrowUp');
  press(window.document.activeElement, 'ArrowUp');
  assert.equal(window.document.activeElement, field);
  stop?.();
});
