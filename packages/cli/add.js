// Copiar a la aplicación un componente, un block o una section, para cambiarlo.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kebab, registry } from '@sillarui/core';
import blockRecipes from './block-recipes.js';
import { compose } from './compose.js';
import recipes from './recipes.js';

const templates = fileURLToPath(new URL('./templates/', import.meta.url));
export const blocks = Object.keys(blockRecipes).sort();
const written = readdirSync(join(templates, 'react')).map((file) => file.split('.')[0]);
/** Los que se copian armados con sus piezas: los escritos a mano y los de una receta. */
export const components = [...written, ...Object.keys(recipes)].sort();

/** En un proyecto de React sin TypeScript sobran los tipos: se quitan los "type" y sus anotaciones. */
const untyped = (source) => source.replace(/^import type .*\n/gm, '').replace(/^type [\s\S]*?\n\n/gm, '').replace(/\}: \w+Props\)/g, '})');

function source(name, framework) {
  if (recipes[name]) return compose(name, recipes[name], framework);
  if (blockRecipes[name]) return compose(name, blockRecipes[name], framework, registry.find((component) => component.name === name).defaults);
  return readFileSync(join(templates, framework, `${name}.${framework === 'react' ? 'tsx' : framework}`), 'utf8');
}

function componentFile(name, { framework, typescript }) {
  if (!['react', 'vue', 'astro'].includes(framework)) throw new Error('Tell the framework with --framework react, vue or astro.');
  if (framework !== 'react') return [`${name}.${framework}`, source(name, framework)];
  return typescript ? [`${kebab(name)}.tsx`, source(name, framework)] : [`${kebab(name)}.jsx`, untyped(source(name, framework))];
}

/** Los archivos que escribiría; falla si un nombre no existe. Vale "DropdownMenu" o "dropdown-menu". */
export function blockFiles(names, options = {}) {
  const all = [...components, ...blocks];
  const find = (name) => all.find((item) => item === name || kebab(item) === name);
  const unknown = names.filter((name) => !find(name));
  if (unknown.length) throw new Error(`Not a component or a block: ${unknown.join(', ')}. Components: ${components.join(', ')}. Blocks: ${blocks.join(', ')}.`);
  return Object.fromEntries(names.map((name) => componentFile(find(name), options)));
}

export function add(names, out, { force = false, ...options } = {}) {
  const output = blockFiles(names, options);
  // La copia puede tener cambios de la aplicación: no se pisa sin pedirlo.
  const taken = Object.keys(output).filter((file) => existsSync(join(out, file)));
  if (taken.length && !force) throw new Error(`Already there: ${taken.join(', ')}. Use --force to replace.`);
  mkdirSync(out, { recursive: true });
  for (const [file, content] of Object.entries(output)) writeFileSync(join(out, file), content);
  return Object.keys(output);
}
