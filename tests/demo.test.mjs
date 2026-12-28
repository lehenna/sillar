// La demo del sitio usa todos los componentes. Requiere "pnpm build".
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { registry } from '@sillarui/core';
import { JSDOM } from 'jsdom';

const demo = new URL('../apps/site/dist/demo/', import.meta.url);
const pages = readdirSync(demo, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => readFileSync(new URL(`${entry.name}/index.html`, demo), 'utf8'));

test('the demo shows every component', () => {
  const shown = new Set(pages.flatMap((page) => [...page.matchAll(/data-piece="(\w+)"/g)].map((match) => match[1])));
  assert.deepEqual(registry.filter((c) => !c.example.part).map((c) => c.name).filter((name) => !shown.has(name)), []);
});

test('no demo screen repeats an id', () => {
  for (const page of pages) {
    const ids = [...page.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
  }
});

// Dos grupos de opciones con el mismo nombre fuera de un formulario se desmarcan entre sí.
test('no demo screen lets one group of options uncheck another', () => {
  for (const page of pages) {
    const { document } = new JSDOM(page).window;
    const checked = [...document.querySelectorAll('input[type="radio"][checked]')].filter((input) => !input.form).map((input) => input.name);
    assert.deepEqual(checked.filter((name, index) => checked.indexOf(name) !== index), []);
  }
});
