// Crea los componentes de cada framework a partir del registro de core.
//   node scripts/generate.mjs          escribe
//   node scripts/generate.mjs --check  falla si algo quedó sin generar
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { html, registry } from '../packages/core/dist/index.js';

const banner = '// Generado por scripts/generate.mjs: no editar.';
const path = (file) => new URL(`../packages/${file}`, import.meta.url);
/** Necesita navegador si con alguna combinación de sus opciones pide un comportamiento. */
function interactive(component) {
  const flags = Object.fromEntries(Object.entries(component.defaults).filter(([, v]) => typeof v === 'boolean').map(([k]) => [k, true]));
  const { props = {}, slots } = component.example;
  return [{}, props, { ...props, ...flags }].some((input) => html(component, input, slots).includes('data-sl='));
}
const needsClient = new Set(registry.filter(interactive).map((c) => c.name));

const module = (list, factory, directive = '') =>
  `${directive}${banner}\nimport * as core from '@lehenna/core';\nimport { create } from './${factory}.js';\n\n${list.map((c) => `export const ${c.name} = /* @__PURE__ */ create(core.${c.name});`).join('\n')}\n`;

const astro = (name) => `---
// Generado por scripts/generate.mjs: no editar.
import { ${name} } from '@lehenna/core';
import { render, type PropsOf } from './render.js';
${needsClient.has(name) ? "import Client from './Client.astro';\n" : ''}
type Props = PropsOf<typeof ${name}>;

const html = await render(${name}, Astro.props, Astro.slots);
---

<Fragment set:html={html} />
${needsClient.has(name) ? '<Client />\n' : ''}`;

// Un solo script para todos: con uno por componente, la página repetía su entrada.
const client = `---
// Generado por scripts/generate.mjs: no editar.
---

<script>
  import '@lehenna/core/auto';
</script>
`;

const astroIndex = [...registry.map((c) => c.name), 'ThemeScript', 'Feedback'].map((name) => `export { default as ${name} } from './${name}.astro';`).join('\n');

const files = {
  'react/src/components.ts': module(registry.filter((c) => !needsClient.has(c.name)), 'static'),
  'react/src/client.ts': module(registry.filter((c) => needsClient.has(c.name)), 'create', "'use client';\n\n"),
  'vue/src/components.ts': module(registry, 'create'),
  'astro/src/Client.astro': client,
  'astro/src/index.ts': `${banner}\n${astroIndex}\n`,
  ...Object.fromEntries(registry.map((c) => [`astro/src/${c.name}.astro`, astro(c.name)])),
};

const stale = Object.entries(files).filter(([file, content]) => !existsSync(path(file)) || readFileSync(path(file), 'utf8') !== content);

if (process.argv.includes('--check') && stale.length) {
  console.error(`Sin generar: ${stale.map(([file]) => file).join(', ')}. Ejecuta "pnpm generate".`);
  process.exit(1);
}
for (const [file, content] of stale) writeFileSync(path(file), content);
console.log(`${registry.length} componentes (${needsClient.size} con cliente), ${stale.length} archivos escritos`);
