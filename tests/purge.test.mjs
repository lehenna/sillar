// "sillarui styles": la hoja recortada no puede perder una regla que hacía falta.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { choicesOf, html, registry } from '@sillarui/core';
import { JSDOM } from 'jsdom';
import classes from '../packages/cli/classes.js';
import { fullStyles, purge, used } from '../packages/cli/styles.js';

const full = fullStyles(new URL('../examples/showcase', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));

/** Los selectores de una hoja, sin estados ni pseudo elementos, que jsdom no sabe evaluar. */
const selectorsOf = (css) =>
  [...css.matchAll(/(?:^|[{}])\s*([^{}@;]+?)\s*\{/gm)]
    .map((found) => found[1])
    .filter((selector) => selector.includes('.sl-') && !/^(from|to|\d)/.test(selector));

test('every rule that reaches a component survives', () => {
  const all = selectorsOf(full).flatMap((list) => list.split(/,(?![^()]*\))/)).map((s) => s.trim());
  const lost = [];
  for (const component of registry) {
    const kept = new Set(selectorsOf(purge(full, [component.name])).flatMap((list) => list.split(/,(?![^()]*\))/)).map((s) => s.trim()));
    const { props = {}, slots, children } = component.example;
    const variants = [{}, { loading: true }, { error: 'x' }, ...Object.entries(choicesOf(component)).flatMap(([prop, values]) => values.map((v) => ({ [prop]: v })))];
    const markup = variants.map((change) => html(component, { ...props, ...Object.fromEntries(Object.entries(change).filter(([k]) => k in component.defaults)) }, { ...slots, ...(children && { default: children }) }, 'x')).join('');
    const { document } = new JSDOM(`<!doctype html><body>${markup}</body>`).window;
    for (const selector of all) {
      if (kept.has(selector)) continue;
      try {
        if (document.querySelector(selector.replace(/::?(before|after|backdrop|placeholder|marker|hover|focus-visible|focus-within|focus|active|popover-open|-webkit-[\w-]+)(\([^)]*\))?/g, ''))) lost.push(`${component.name}: ${selector}`);
      } catch {
        // Un selector que jsdom no entiende no se puede comprobar aquí.
      }
    }
  }
  assert.deepEqual(lost.slice(0, 20), []);
});

test('one component keeps a fraction of the styles', () => {
  const button = purge(full, ['Button']);
  assert.ok(button.includes('.sl-button'));
  assert.doesNotMatch(button, /\.sl-calendar(?![\w-])/);
  assert.ok(button.length < full.length / 2, `${button.length} of ${full.length}`);
  assert.throws(() => purge(full, ['Nope']), /Unknown/);
});

test('the imports of an application say what it uses', () => {
  const found = used("import { Card, Button as Base } from '@sillarui/react';\nimport type { X } from '@sillarui/core';\nconst a = <div class=\"sl-badge\" />;");
  assert.deepEqual([...found.names], ['Card', 'Button']);
  assert.equal(found.everything, false);
  assert.ok(found.written.includes('sl-badge'));
  assert.equal(used("import * as ui from '@sillarui/astro';").everything, true);
  assert.ok(classes.components.LoginForm.includes('sl-button'));
});
