// Compose and extend: nested parts keep their own and do not take over foreign slots.
import assert from 'node:assert/strict';
import test from 'node:test';
import { dom } from './dom.mjs';

// Behaviors load on use; here they are brought in beforehand to test them at once.
await (await import('@sillarui/core')).loadBehaviors();

const core = await import('@sillarui/core');
const { behavior, Button, Card, define, extend, h, html, mountAll, slot, use } = core;

test('a nested component keeps its class and does not take the outer content', () => {
  const Outer = define('Outer', {}, () => h('div', {}, use(Card), slot()));
  assert.equal(html(Outer, {}, { default: 'mine' }), '<div class="sl-outer"><div class="sl-card"></div>mine</div>');
});

test('a forwarded slot leaves no wrapper when it is empty', () => {
  const Framed = define('Framed', {}, () => h('div', {}, use(Card, {}, { header: slot('heading'), default: slot() })));
  assert.equal(html(Framed), '<div class="sl-framed"><div class="sl-card"></div></div>');
  assert.equal(html(Framed, {}, { heading: 'T' }), '<div class="sl-framed"><div class="sl-card"><header>T</header></div></div>');
});

test('an extension keeps the parent classes, options and can be extended again', () => {
  const Danger = extend(Button, 'DangerButton', { variant: 'danger' });
  const Big = extend(Danger, 'BigDangerButton', { size: 'lg' });
  assert.equal(html(Big, {}, { default: 'x' }), '<button type="button" data-variant="danger" data-size="lg" class="sl-big-danger-button sl-danger-button sl-button">x</button>');
});

const click = (element) => element.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }));
function mounted(component, props, slots) {
  document.body.innerHTML = html(component, props, slots);
  const root = document.body.firstElementChild;
  const undo = mountAll(root);
  return { root, undo };
}
const heard = (root, type) => {
  const seen = [];
  root.addEventListener(type, (e) => seen.push(e.detail));
  return seen;
};

test('a confirm button asks twice', () => {
  const { root, undo } = mounted(core.ConfirmButton, {}, { default: 'Delete' });
  const seen = heard(root, 'sl-confirm');
  assert.equal(click(root), false);
  assert.equal(seen.length, 0);
  assert.equal(root.querySelector('[data-armed]').hidden, false);
  click(root);
  assert.equal(seen.length, 1);
  assert.equal(root.querySelector('[data-armed]').hidden, true);
  undo();
});

test('a toggle group presses one option', () => {
  const { root, undo } = mounted(core.ToggleGroup, { options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], value: 'a' });
  const seen = heard(root, 'sl-change');
  click(root.querySelector('[data-option=b]'));
  assert.deepEqual([...root.children].map((b) => b.getAttribute('aria-pressed')), ['false', 'true']);
  assert.deepEqual(seen, ['b']);
  undo();
});

test('a submit button is busy only while the browser sends the form', async () => {
  const send = async (cancel) => {
    document.body.innerHTML = `<form>${html(core.SubmitButton, {}, { default: 'Send' })}</form>`;
    const form = document.body.firstElementChild;
    mountAll(form);
    form.addEventListener('submit', (e) => cancel && e.preventDefault());
    const sent = new dom.window.Event('submit', { bubbles: true, cancelable: true });
    // jsdom does not submit forms: its warning is avoided without counting as cancelled by the application.
    form.dispatchEvent(sent);
    await new Promise((done) => setTimeout(done, 5));
    return form.firstElementChild.getAttribute('aria-busy');
  };
  assert.equal(await send(false), 'true');
  assert.equal(await send(true), null);
});

test('behavior() undoes what it asked for', () => {
  let count = 0;
  behavior('counted', ({ on }) => on('click', () => count++));
  document.body.innerHTML = '<p data-sl="counted"></p>';
  const element = document.body.firstElementChild;
  const undo = mountAll(element);
  click(element);
  undo();
  click(element);
  assert.equal(count, 1);
});
