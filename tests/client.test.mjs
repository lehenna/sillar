// Mounts everything in the browser with React and Vue: no warning or error.
import assert from 'node:assert/strict';
import test from 'node:test';
import { dom } from './dom.mjs';

const messages = [];
for (const level of ['error', 'warn']) console[level] = (...args) => messages.push(args.join(' ').slice(0, 300));

const { registry } = await import('@sillarui/core');
const react = await import('@sillarui/react');
const vue = await import('@sillarui/vue');
const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { createApp, h, nextTick } = await import('vue');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// A loose piece (a row without a table) is not valid HTML: it is mounted inside its set.
const wholes = registry.filter((c) => !c.example.part);
const propsOf = ({ name, example, usesId }) => (usesId ? { ...example.props, id: `demo-${name}` } : { ...example.props });
const host = () => {
  document.body.innerHTML = '<div></div>';
  return document.body.firstElementChild;
};

test('react mounts every component without warnings', async () => {
  const root = createRoot(host());
  await act(async () => root.render(wholes.map((c) => createElement(react[c.name], { key: c.name, ...propsOf(c), slots: c.example.slots }, c.example.children))));
  await act(async () => root.unmount());
  assert.deepEqual(messages.splice(0), []);
});

test('vue mounts every component without warnings', async () => {
  const slots = ({ example }) => Object.fromEntries(Object.entries({ ...example.slots, ...(example.children && { default: example.children }) }).map(([name, text]) => [name, () => text]));
  const app = createApp({ render: () => wholes.map((c) => h(vue[c.name], propsOf(c), slots(c))) });
  app.mount(host());
  await nextTick();
  app.unmount();
  assert.deepEqual(messages.splice(0), []);
});

test('react: controlled inputs, events and behaviors', async () => {
  const seen = [];
  const root = createRoot(host());
  await act(async () => root.render(createElement(react.Chip, { onSlChange: (e) => seen.push(e.detail) }, 'x')));
  await act(async () => document.querySelector('.sl-chip').dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })));
  assert.deepEqual(seen, [true]);
  await act(async () => root.render(createElement(react.Input, { label: 'Name', value: 'fixed', onChange: () => {} })));
  assert.equal(document.querySelector('input').value, 'fixed');
  await act(async () => root.unmount());
  assert.deepEqual(messages.splice(0), []);
});
