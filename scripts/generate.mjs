// Crea los componentes de cada framework a partir del registro de core.
//   node scripts/generate.mjs          escribe
//   node scripts/generate.mjs --check  falla si algo quedó sin generar
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { needsClient as requiresClient, registry } from '../packages/core/dist/index.js';
import { blockSources } from './block-sources.mjs';
import { componentClasses } from './component-classes.mjs';

const banner = '// Generado por scripts/generate.mjs: no editar.';
const path = (file) => new URL(`../packages/${file}`, import.meta.url);
const needsClient = new Set(registry.filter(requiresClient).map((c) => c.name));

const module = (list, factory, directive = '') =>
  `${directive}${banner}\nimport * as core from '@sillarui/core';\nimport { create } from './${factory}.js';\n\n${list.map((c) => `export const ${c.name} = /* @__PURE__ */ create(core.${c.name});`).join('\n')}\n`;

const interactive = registry.filter((c) => needsClient.has(c.name));
const passive = registry.filter((c) => !needsClient.has(c.name));
const exported = (list, factory) => list.map((c) => `export const ${c.name} = /* @__PURE__ */ ${factory}(core.${c.name});`).join('\n');
const vue = `${banner}\nimport * as core from '@sillarui/core';\nimport { create, createStatic } from './create.js';\n\n${exported(passive, 'createStatic')}\n${exported(interactive, 'create')}\n`;
// Para componentes de servidor: cada uso decide si hace falta la parte de cliente.
const server = `${banner}\nimport * as core from '@sillarui/core';\nimport { ${interactive.map((c) => `${c.name} as ${c.name}Client`).join(', ')} } from './client.js';\nimport { perUse } from './per-use.js';\n\n${interactive.map((c) => `export const ${c.name} = /* @__PURE__ */ perUse(core.${c.name}, ${c.name}Client);`).join('\n')}\n`;

const astro = (name) => `---
// Generado por scripts/generate.mjs: no editar.
import { ${name} } from '@sillarui/core';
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
  import '@sillarui/core/auto';
</script>
`;

const astroIndex = [...registry.map((c) => c.name), 'ThemeScript', 'Feedback'].map((name) => `export { default as ${name} } from './${name}.astro';`).join('\n');

const files = {
  'react/src/components.ts': module(registry.filter((c) => !needsClient.has(c.name)), 'static'),
  // Un archivo por componente: así un framework de servidor envía solo los que usa.
  'react/src/client.ts': `${banner}\n${interactive.map((c) => `export { ${c.name} } from './client/${c.name}.js';`).join('\n')}\n`,
  ...Object.fromEntries(interactive.map((c) => [`react/src/client/${c.name}.ts`, `'use client';\n\n${banner}\nimport { ${c.name} as component } from '@sillarui/core';\nimport { create } from '../create.js';\n\nexport const ${c.name} = /* @__PURE__ */ create(component);\n`])),
  'vue/src/components.ts': vue,
  'react/src/server-components.ts': server,
  'cli/blocks.js': `${banner}\nexport default ${JSON.stringify(blockSources(), null, 2)};\n`,
  'cli/classes.js': `${banner}\nexport default ${JSON.stringify(componentClasses())};\n`,
  'astro/src/Client.astro': client,
  'astro/src/index.ts': `${banner}\n${astroIndex}\n`,
  ...Object.fromEntries(registry.map((c) => [`astro/src/${c.name}.astro`, astro(c.name)])),
};

const stale = Object.entries(files).filter(([file, content]) => !existsSync(path(file)) || readFileSync(path(file), 'utf8') !== content);

if (process.argv.includes('--check') && stale.length) {
  console.error(`Sin generar: ${stale.map(([file]) => file).join(', ')}. Ejecuta "pnpm generate".`);
  process.exit(1);
}
for (const [file, content] of stale) {
  mkdirSync(new URL('.', path(file)), { recursive: true });
  writeFileSync(path(file), content);
}
console.log(`${registry.length} componentes (${needsClient.size} con cliente), ${stale.length} archivos escritos`);
