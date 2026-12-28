// Fallos ya corregidos, para que no vuelvan. Requiere "pnpm build".
import assert from 'node:assert/strict';
import test from 'node:test';
import { dom } from './dom.mjs';

const core = await import('@sillarui/core');

const mount = (markup) => {
  document.body.innerHTML = markup;
  core.mountAll(document.body);
  return document.body.firstElementChild;
};

test('reveal hides nothing when motion is reduced', () => {
  assert.ok(mount('<p data-sl="reveal">x</p>').hasAttribute('data-hidden'));
  document.documentElement.dataset.motion = 'minimal';
  assert.equal(mount('<p data-sl="reveal">x</p>').hasAttribute('data-hidden'), false);
  delete document.documentElement.dataset.motion;
});

test('the table of contents says which section is current', () => {
  const Original = globalThis.IntersectionObserver;
  let report;
  globalThis.IntersectionObserver = class { constructor(fn) { report = fn; } observe() {} disconnect() {} };
  const nav = mount('<nav data-sl="toc"><a href="#a">A</a><a href="#b">B</a></nav><h2 id="a"></h2><h2 id="b"></h2>');
  report([{ isIntersecting: true, target: document.getElementById('b') }]);
  assert.deepEqual([...nav.querySelectorAll('a')].map((a) => a.getAttribute('aria-current')), [null, 'location']);
  globalThis.IntersectionObserver = Original;
});

test('the custom cursor shows that it is pressed', () => {
  const original = globalThis.matchMedia;
  globalThis.matchMedia = (query) => ({ matches: query === '(pointer: fine)' });
  document.body.innerHTML = '<div data-sl="cursor"><i></i><b></b></div>';
  const cursor = document.body.firstElementChild;
  // Hay que desmontarlo: su bucle de fotogramas no dejaría acabar la prueba.
  const unmount = core.mountAll(cursor);
  const fire = (type) => window.dispatchEvent(new dom.window.MouseEvent(type));
  fire('pointerdown');
  assert.ok(cursor.hasAttribute('data-pressed'));
  fire('pointerup');
  assert.equal(cursor.hasAttribute('data-pressed'), false);
  unmount();
  globalThis.matchMedia = original;
});

test('the navbar collapses at the chosen width', () => {
  const items = [{ label: 'Home', href: '/' }];
  assert.match(core.html(core.Navbar, { items }), /data-collapse="sm"/);
  assert.match(core.html(core.Navbar, { items, collapse: 'md' }), /data-collapse="md"/);
});

test('the footer takes content of your own', () => {
  const markup = core.html(core.Footer, {}, { default: '<a href="/x">mine</a>' });
  assert.match(markup, /<a href="\/x">mine<\/a>/);
  assert.doesNotMatch(markup, /<ul>/);
});
