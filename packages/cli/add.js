// Copiar un block o una section a la aplicación, para cambiarlo.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { kebab } from '@sillarui/core';
import sources from './blocks.js';

export const blocks = Object.keys(sources).sort();

/** Los archivos que escribiría; falla si un nombre no existe. */
export function blockFiles(names) {
  const unknown = names.filter((name) => !Object.hasOwn(sources, name));
  if (unknown.length) throw new Error(`Not a block: ${unknown.join(', ')}. Choose from: ${blocks.join(', ')}.`);
  return Object.fromEntries(names.map((name) => [`${kebab(name)}.ts`, sources[name]]));
}

export function add(names, out, { force = false } = {}) {
  const output = blockFiles(names);
  // La copia puede tener cambios de la aplicación: no se pisa sin pedirlo.
  const taken = Object.keys(output).filter((file) => existsSync(join(out, file)));
  if (taken.length && !force) throw new Error(`Already there: ${taken.join(', ')}. Use --force to replace.`);
  mkdirSync(out, { recursive: true });
  for (const [file, content] of Object.entries(output)) writeFileSync(join(out, file), content);
  return Object.keys(output);
}
