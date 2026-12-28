import assert from 'node:assert/strict';
import test from 'node:test';
import { dom } from './dom.mjs';

// Los comportamientos se cargan al usarse; aquí se traen antes para probarlos al momento.
await (await import('@sillarui/core')).loadBehaviors();

const core = await import('@sillarui/core');
const vue = await import('@sillarui/vue');
const { createApp, h, ref, nextTick } = await import('vue');

function render(component, props) {
  document.body.innerHTML = core.html(component, props);
  const root = document.body.firstElementChild;
  core.mountAll(root);
  return root;
}
const click = (element) => element.dispatchEvent(new Event('click', { bubbles: true }));
const listen = (element, type) => {
  const seen = [];
  element.addEventListener(type, (e) => seen.push(e.detail));
  return seen;
};

test('tabs show one panel at a time', () => {
  const root = render(core.Tabs, core.Tabs.example.props);
  click(root.querySelectorAll('[role=tab]')[1]);
  assert.deepEqual([...root.querySelectorAll('[role=tabpanel]')].map((p) => p.hidden), [true, false]);
});

test('tags are added once and removed', () => {
  const root = render(core.TagsInput, { tags: ['one'] });
  const changes = listen(root, 'sl-change');
  const input = root.querySelector('input');
  for (const value of ['two', 'two']) {
    input.value = value;
    input.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  }
  click(root.querySelector('.sl-tag button'));
  assert.deepEqual(changes.at(-1), ['two']);
  assert.equal(changes.length, 2);
});

test('the stepper changes the value', () => {
  const root = render(core.NumberStepper, { value: 3 });
  click(root.querySelector('[data-step="1"]'));
  assert.equal(root.querySelector('input').value, '4');
});

test('tables sort numbers as numbers', () => {
  const root = render(core.Table, { columns: ['n'], rows: [['10'], ['9']], sortable: true });
  click(root.querySelector('th button'));
  assert.equal(root.querySelector('td').textContent, '9');
});

test('dismiss hides and reports', () => {
  const root = render(core.Alert, { dismissible: true });
  const closed = listen(root, 'sl-close');
  click(root.querySelector('[data-dismiss]'));
  assert.equal(root.hidden, true);
  assert.equal(closed.length, 1);
});

test('a toast reaches the toaster until it is removed', () => {
  const root = render(core.Toaster, {});
  core.toast('Saved', { duration: 5 });
  assert.equal(root.textContent, 'Saved');
  core.mount(root)();
});

test('mounting twice does not double the behavior', () => {
  const root = render(core.Chip, {});
  core.mount(root);
  click(root);
  assert.equal(root.getAttribute('aria-pressed'), 'true');
});

test('vue: v-model, boolean shorthand and events', async () => {
  document.body.innerHTML = '<div id="app"></div>';
  const text = ref('a');
  const on = ref(false);
  const pressed = [];
  createApp({
    render: () => [
      h(vue.Input, { label: 'Name', modelValue: text.value, 'onUpdate:modelValue': (v) => (text.value = v) }),
      h(vue.Switch, { label: 'On', modelValue: on.value, 'onUpdate:modelValue': (v) => (on.value = v) }),
      h(vue.Button, { busy: '' }, () => 'x'),
      h(vue.Chip, { onSlChange: (e) => pressed.push(e.detail) }, () => 'c'),
    ],
  }).mount('#app');
  const [input, check] = document.querySelectorAll('input');
  input.value = 'b';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  check.click();
  await nextTick();
  assert.equal(text.value, 'b');
  assert.equal(on.value, true);
  assert.equal(document.querySelector('button').disabled, true);
  click(document.querySelector('.sl-chip'));
  assert.deepEqual(pressed, [true]);
});
