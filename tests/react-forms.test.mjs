// Los controles de Sillar UI dentro de un formulario de React. Requiere "pnpm build".
import assert from 'node:assert/strict';
import test from 'node:test';
import { dom } from './dom.mjs';

const { createElement: h, act, useState } = await import('react');
const { createRoot } = await import('react-dom/client');
const { Field, Form, NumberStepper, Switch } = await import('@sillarui/react');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function mount(node) {
  document.body.innerHTML = '<div></div>';
  const root = createRoot(document.body.firstChild);
  await act(async () => root.render(node));
  return root;
}
const press = (element) => act(async () => element.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })));

test('a controlled switch follows the application', async () => {
  const seen = [];
  const App = ({ on }) => h(Switch, { label: 'Read', checked: on, onChange: (e) => seen.push(e.target.checked) });
  const root = await mount(h(App, { on: false }));
  const input = document.querySelector('input');
  await act(async () => root.render(h(App, { on: true })));
  assert.equal(input.checked, true);
  await act(async () => root.render(h(App, { on: false })));
  assert.equal(input.checked, false);
  await act(async () => root.unmount());
});

test('the stepper tells react about its changes', async () => {
  let latest;
  function App() {
    const [value, set] = useState(3);
    latest = value;
    return h(NumberStepper, { label: 'Uploads', value, onChange: (e) => set(Number(e.target.value)) });
  }
  const root = await mount(h(App));
  await press(document.querySelector('[data-step="1"]'));
  assert.equal(latest, 4);
  assert.equal(document.querySelector('input').value, '4');
  await act(async () => root.unmount());
});

test('validation messages sit beside the field and stop the submit', async () => {
  let sent = 0;
  const root = await mount(h(Form, { onSubmit: (e) => (e.preventDefault(), sent++) }, h(Field, { label: 'Name', required: true }), h('button', { type: 'submit' }, 'Go')));
  await press(document.querySelector('button[type=submit]'));
  await act(async () => document.querySelector('form').requestSubmit());
  const note = document.querySelector('[data-validation]');
  assert.ok(note.parentElement.hasAttribute('data-field'));
  assert.equal(note.parentElement.querySelector('input').getAttribute('aria-invalid'), 'true');
  assert.equal(sent, 0);
  await act(async () => root.unmount());
});
