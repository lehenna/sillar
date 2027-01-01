// Copy a component, block or section into the application, to change it.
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
/** The ones copied assembled with their pieces: the handwritten ones and the recipe ones. */
export const components = [...written, ...Object.keys(recipes)].sort();

/** A React project without TypeScript has no use for types: "type"s and their annotations are removed. */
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

/** The files it would write; fails if a name does not exist. "DropdownMenu" or "dropdown-menu" both work. */
export function blockFiles(names, options = {}) {
  const all = [...components, ...blocks];
  const find = (name) => all.find((item) => item === name || kebab(item) === name);
  const unknown = names.filter((name) => !find(name));
  if (unknown.length) throw new Error(`Not a component or a block: ${unknown.join(', ')}. Components: ${components.join(', ')}. Blocks: ${blocks.join(', ')}.`);
  return Object.fromEntries(names.map((name) => componentFile(find(name), options)));
}

export function add(names, out, { force = false, ...options } = {}) {
  const output = blockFiles(names, options);
  // The copy may contain changes by the application: it is not overwritten without asking.
  const taken = Object.keys(output).filter((file) => existsSync(join(out, file)));
  if (taken.length && !force) throw new Error(`Already there: ${taken.join(', ')}. Use --force to replace.`);
  mkdirSync(out, { recursive: true });
  for (const [file, content] of Object.entries(output)) writeFileSync(join(out, file), content);
  return Object.keys(output);
}
