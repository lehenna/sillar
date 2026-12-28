// Cada componente debe dar el mismo marcado en React, Vue y Astro. Requiere "pnpm build".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { registry } from '@sillarui/core';
import * as react from '@sillarui/react';
import * as vue from '@sillarui/vue';
import { renderToString } from '@vue/server-renderer';
import { JSDOM } from 'jsdom';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSSRApp, h } from 'vue';

const page = readFileSync(new URL('../examples/showcase/dist/index.html', import.meta.url), 'utf8');
const { document } = new JSDOM('').window;

/** Árbol canónico: sin comentarios, atributos ordenados y sin lo que añade cada framework. */
function canonical(html) {
  const box = document.createElement('template');
  box.innerHTML = html.replace(/<!--.*?-->/gs, '');
  const walk = (node) => {
    if (node.nodeType === 3) return node.textContent.trim() || null;
    if (['SCRIPT', 'STYLE', 'LINK'].includes(node.nodeName)) return null;
    const attrs = [...(node.attributes ?? [])].map(({ name, value }) => [name, name === 'style' ? value.split(';').map((r) => r.replace(/\s*:\s*/, ':').trim()).filter(Boolean).sort().join(';') : value]);
    return [node.nodeName.toLowerCase(), attrs.sort(([a], [b]) => a.localeCompare(b)), [...node.childNodes].map(walk).filter(Boolean)];
  };
  box.content.normalize();
  return [...box.content.childNodes].map(walk).filter(Boolean);
}

const demo = (name) => page.match(new RegExp(`<!--demo:${name}-->(.*?)<!--/demo-->`, 's'))?.[1];

for (const { name, example, usesId } of registry) {
  test(name, async () => {
    const props = usesId ? { ...example.props, id: `demo-${name}` } : { ...example.props };
    const { children, slots = {} } = example;
    const fromReact = renderToStaticMarkup(createElement(react[name], { ...props, slots }, children));
    const fromVue = await renderToString(createSSRApp({ render: () => h(vue[name], props, Object.fromEntries(Object.entries({ ...slots, ...(children && { default: children }) }).map(([slot, text]) => [slot, () => text]))) }));
    const fromAstro = demo(name);
    assert.ok(fromAstro, 'missing in the showcase');
    const expected = canonical(fromAstro);
    assert.deepEqual(canonical(fromReact), expected, 'React differs from Astro');
    assert.deepEqual(canonical(fromVue), expected, 'Vue differs from Astro');
  });
}
