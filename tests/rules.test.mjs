// Las reglas de docs/ui-rules.md que una máquina puede comprobar. Requiere "pnpm build".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { html, registry } from '@sillarui/core';
import axe from 'axe-core';
import { JSDOM } from 'jsdom';

const rendered = registry.map((c) => [c.name, html(c, { ...c.example.props }, c.example.slots ? { ...c.example.slots, ...(c.example.children && { default: c.example.children }) } : { default: c.example.children ?? '' }, `x-${c.name}`)]);

const offenders = (pattern) => rendered.filter(([, markup]) => pattern.test(markup)).map(([name]) => name);

test('no native control that cannot be styled', () => {
  assert.deepEqual(offenders(/<(select|progress|meter)[\s>]/), []);
  assert.deepEqual(offenders(/<input[^>]* type="(date|time|datetime-local|month|week|color|number)"/), []);
  assert.deepEqual(offenders(/<[a-z-]+[^>]* title="/), []);
});

test('forms can be walked with Tab', () => {
  assert.deepEqual(offenders(/tabindex="[1-9]/), []);
});

test('static components ask for no behavior', () => {
  const client = readFileSync(new URL('../packages/react/src/client.ts', import.meta.url), 'utf8');
  for (const [name, markup] of rendered) if (!client.includes(`export { ${name} }`)) assert.doesNotMatch(markup, /data-sl=/, name);
});

test('every component passes the accessibility checks', async () => {
  const page = readFileSync(new URL('../examples/showcase/dist/index.html', import.meta.url), 'utf8');
  const demos = [...page.matchAll(/<!--demo:(\w+)-->(.*?)<!--\/demo-->/gs)];
  assert.equal(demos.length, registry.length);
  const failures = [];
  // Las piezas se revisan dentro de su conjunto.
  const parts = new Set(registry.filter((c) => c.example.part).map((c) => c.name));
  for (const [, name, markup] of demos) {
    if (parts.has(name)) continue;
    // Una fila suelta se prueba dentro de su lista.
    const piece = name === 'ListRow' ? `<ul>${markup}</ul>` : markup;
    // Quien trae su propio <main> no puede ir dentro de otro.
    const host = piece.includes('<main') ? 'div' : 'main';
    const dom = new JSDOM(`<!doctype html><html lang="en"><title>t</title><body><${host}>${piece}</${host}></body></html>`, { runScripts: 'outside-only' });
    dom.window.eval(axe.source);
    // Contraste y diseño necesitan un navegador; las reglas de página no aplican a una pieza suelta.
    const result = await dom.window.axe.run(dom.window.document.body.firstElementChild, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    for (const v of result.violations) failures.push(`${name}: ${v.id} → ${v.nodes[0].html.slice(0, 90)}`);
  }
  assert.deepEqual(failures, []);
});
