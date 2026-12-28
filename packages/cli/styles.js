// Los estilos de Sillar UI, con solo las reglas de lo que la aplicación usa.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import classes from './classes.js';

const sources = ['.js', '.jsx', '.ts', '.tsx', '.vue', '.astro', '.mjs'];
const skipped = ['node_modules', 'dist', 'build', '.next', '.nuxt', '.astro', '.git'];

function filesIn(path) {
  if (!statSync(path).isDirectory()) return sources.includes(extname(path)) ? [path] : [];
  return readdirSync(path).filter((name) => !skipped.includes(name)).flatMap((name) => filesIn(join(path, name)));
}

/** Los componentes que un código importa, y las clases "sl-" que escribe a mano. */
export function used(code) {
  const names = new Set();
  let everything = false;
  for (const [, clause, from] of code.matchAll(/(?:import|export)\s+(?:type\s+)?([^;'"]*?)\s*from\s*['"](@sillarui\/(?:react|react\/static|vue|astro|core))['"]/g)) {
    // Con "* as" no se sabe cuáles se usan: entran todos.
    if (clause.includes('*') && from !== '@sillarui/core') everything = true;
    for (const part of clause.match(/\{([^}]*)\}/)?.[1]?.split(',') ?? []) {
      const name = part.trim().split(/\s+as\s+/)[0];
      if (Object.hasOwn(classes.components, name)) names.add(name);
    }
  }
  return { names, everything, written: code.match(/(?<![\w-])sl-[a-z0-9-]+/g) ?? [] };
}

/** Trozos de primer nivel de una hoja: reglas "preludio { cuerpo }" y sentencias. */
function blocks(css) {
  const list = [];
  let start = 0;
  let depth = 0;
  let open = 0;
  let quote = '';
  for (let i = 0; i < css.length; i++) {
    const char = css[i];
    if (quote) {
      if (char === '\\') i++;
      else if (char === quote) quote = '';
    } else if (char === '"' || char === "'") quote = char;
    else if (char === '{') {
      if (depth++ === 0) open = i;
    } else if (char === '}') {
      if (--depth === 0) {
        list.push({ prelude: css.slice(start, open).trim(), body: css.slice(open + 1, i) });
        start = i + 1;
      }
    } else if (char === ';' && depth === 0) {
      list.push({ prelude: css.slice(start, i + 1).trim() });
      start = i + 1;
    }
  }
  return list;
}

/** Corta por comas que no estén dentro de paréntesis. */
function split(selector) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < selector.length; i++) {
    if (selector[i] === '(') depth++;
    else if (selector[i] === ')') depth--;
    else if (selector[i] === ',' && depth === 0) {
      parts.push(selector.slice(from, i));
      from = i + 1;
    }
  }
  return [...parts, selector.slice(from)].map((part) => part.trim());
}

/** ¿Puede este selector alcanzar algo, si solo existen estas clases? */
function reachable(selector, present) {
  let plain = '';
  for (let i = 0; i < selector.length; i++) {
    const group = selector.slice(i).match(/^:(is|where|has|not)\(/);
    if (!group) {
      plain += selector[i];
      continue;
    }
    let depth = 1;
    let end = i + group[0].length;
    for (; depth && end < selector.length; end++) depth += selector[end] === '(' ? 1 : selector[end] === ')' ? -1 : 0;
    const inside = selector.slice(i + group[0].length, end - 1);
    // Lo negado no exige nada; de una lista basta con que un caso sea posible.
    if (group[1] !== 'not' && !split(inside).some((option) => reachable(option, present))) return false;
    i = end - 1;
  }
  return (plain.replace(/\[[^\]]*\]/g, '').match(/\.sl-[a-z0-9-]+/g) ?? []).every((name) => present.has(name.slice(1)));
}

const nested = /^@(layer|media|supports|container|starting-style)\b/;

function filter(css, present) {
  return blocks(css)
    .map(({ prelude, body }) => {
      if (body === undefined) return prelude;
      if (nested.test(prelude)) {
        const inner = filter(body, present);
        return inner && `${prelude} {\n${inner}\n}`;
      }
      // @keyframes, @font-face y @property se quedan.
      if (prelude.startsWith('@')) return `${prelude} {${body}}`;
      const kept = split(prelude).filter((selector) => reachable(selector, present));
      return kept.length ? `${kept.join(', ')} {${body}}` : '';
    })
    .filter(Boolean)
    .join('\n');
}

/** La hoja completa, siguiendo los @import de styles.css desde el proyecto. */
export function fullStyles(folder = process.cwd()) {
  let entry;
  try {
    entry = createRequire(join(resolve(folder), 'package.json')).resolve('@sillarui/styles/styles.css');
  } catch {
    throw new Error('Install @sillarui/styles in this project first.');
  }
  const load = (file) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import\s+['"]([^'"]+)['"];/g, (_, path) => load(path.startsWith('.') ? join(dirname(file), path) : createRequire(file).resolve(path)));
  return load(entry);
}

/** Las reglas que necesitan esos componentes y esas clases. */
export function purge(css, names, extra = []) {
  const unknown = [...names].filter((name) => !Object.hasOwn(classes.components, name));
  if (unknown.length) throw new Error(`Unknown component: ${unknown.join(', ')}.`);
  const present = new Set([...classes.shared, ...extra, ...[...names].flatMap((name) => classes.components[name])]);
  return `${filter(css, present)}\n`;
}

/** Mira el código de la aplicación y arma su hoja de estilos. */
export function stylesFor(paths, { folder = process.cwd() } = {}) {
  const missing = paths.filter((path) => !existsSync(path));
  if (missing.length) throw new Error(`Not found: ${missing.join(', ')}.`);
  const found = paths.flatMap(filesIn).map((file) => used(readFileSync(file, 'utf8')));
  const names = new Set(found.some((f) => f.everything) ? Object.keys(classes.components) : found.flatMap((f) => [...f.names]));
  if (!names.size) throw new Error('No Sillar UI component is imported in those files.');
  return { css: purge(fullStyles(folder), names, found.flatMap((f) => f.written)), names: [...names].sort() };
}
