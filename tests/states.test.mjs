// Loading, error, empty and submit: same properties wherever they exist, and accessible.
import assert from 'node:assert/strict';
import test from 'node:test';
import { define, html, registry, use, LoginForm, TableCard } from '@sillarui/core';
import axe from 'axe-core';
import { JSDOM } from 'jsdom';

const has = (key) => registry.filter((c) => key in c.defaults);
const render = (c, extra) => html(c, { ...c.example.props, ...extra }, {}, `s-${c.name}`);

async function violations(markup) {
  const dom = new JSDOM(`<!doctype html><html lang="en"><title>t</title><body><main>${markup}</main></body></html>`, { runScripts: 'outside-only' });
  dom.window.eval(axe.source);
  const result = await dom.window.axe.run(dom.window.document.querySelector('main'), { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  // They are copied: the list comes from the jsdom environment and would not compare equal.
  return Array.from(result.violations, (v) => v.id);
}

test('loading shows a named placeholder', async () => {
  assert.ok(has('loading').length > 15);
  for (const c of has('loading')) {
    const markup = render(c, { loading: true });
    assert.match(markup, /role="status" aria-label="Loading"/, c.name);
    assert.deepEqual(await violations(markup), [], c.name);
  }
});

test('an error is announced', async () => {
  for (const c of has('error').filter((c) => c.defaults.error === '' && !('hint' in c.defaults))) {
    const markup = render(c, { error: 'It failed' });
    assert.match(markup, /role="alert"[\s\S]*It failed/, c.name);
    assert.deepEqual(await violations(markup), [], c.name);
  }
});

test('without data it says so', () => {
  const lists = has('emptyTitle');
  for (const c of lists) assert.match(html(c, {}, {}, 'e'), /class="sl-empty"/, c.name);
});

test('a form reports sending, field errors and success', async () => {
  const busy = render(LoginForm, { busy: true, errors: { email: 'Not valid' } });
  assert.match(busy, /<form[^>]*aria-busy="true"/);
  assert.match(busy, /aria-invalid="true"[\s\S]*Not valid/);
  assert.match(busy, /<button type="submit"[^>]*disabled/);
  assert.deepEqual(await violations(busy), []);
  const done = render(LoginForm, { success: 'Welcome' });
  assert.match(done, /Welcome/);
  assert.doesNotMatch(done, /<input/);
});

test('nested components follow the locale of the outer one', () => {
  assert.match(render(LoginForm, { locale: 'es' }), /Mostrar contraseña/);
  assert.match(render(TableCard, { locale: 'es', loading: true }), /aria-label="Cargando"/);
  // One's language does not carry over to the next.
  assert.match(render(LoginForm, {}), /Show password/);
  const Outer = define('Outer', {}, () => use(LoginForm, { id: 'o' }));
  assert.match(html(Outer, { locale: 'es' }), /Iniciar sesión/);
});

test('react keeps what was typed when an error appears', async () => {
  await import('./dom.mjs');
  const react = await import('@sillarui/react');
  const { act, createElement } = await import('react');
  const { createRoot } = await import('react-dom/client');
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  document.body.innerHTML = '<div></div>';
  const root = createRoot(document.body.firstElementChild);
  const show = (props) => act(async () => root.render(createElement(react.LoginForm, { id: 'r', ...props })));
  await show({});
  document.querySelector('input[name=email]').value = 'ada@example.com';
  await show({ error: 'Wrong password' });
  assert.equal(document.querySelector('input[name=email]').value, 'ada@example.com');
  await show({ error: 'Wrong password', busy: true });
  // Unmounting the behavior does not erase the application's "busy".
  const button = document.querySelector('.sl-submit-button');
  assert.equal(button.getAttribute('aria-busy'), 'true');
  await act(async () => root.unmount());
  assert.equal(button.getAttribute('aria-busy'), 'true');
});

const sortable = { title: 'Files', columns: ['Name'], rows: [['b'], ['a']], sortable: true };
const firstAfterSorting = () => {
  document.querySelector('th button').click();
  return document.querySelector('tbody td').textContent;
};

test('react wakes up behaviors that appear after loading', async () => {
  const react = await import('@sillarui/react');
  const { act, createElement } = await import('react');
  const { createRoot } = await import('react-dom/client');
  document.body.innerHTML = '<div></div>';
  const root = createRoot(document.body.firstElementChild);
  await act(async () => root.render(createElement(react.TableCard, { ...sortable, loading: true })));
  await act(async () => root.render(createElement(react.TableCard, sortable)));
  await new Promise((done) => setTimeout(done));
  assert.equal(firstAfterSorting(), 'a');
  await act(async () => root.unmount());
});

test('vue wakes up behaviors that appear after loading', async () => {
  const vue = await import('@sillarui/vue');
  const { createApp, h, nextTick, ref } = await import('vue');
  document.body.innerHTML = '<div></div>';
  const loading = ref(true);
  const app = createApp({ render: () => h(vue.TableCard, { ...sortable, loading: loading.value }) });
  app.mount(document.body.firstElementChild);
  loading.value = false;
  await nextTick();
  await new Promise((done) => setTimeout(done));
  assert.equal(firstAfterSorting(), 'a');
  app.unmount();
});
