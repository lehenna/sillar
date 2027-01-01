// Sillar UI styles, with only the rules for what the application uses.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import classes from './classes.js';

const sources = ['.js', '.jsx', '.ts', '.tsx', '.vue', '.astro', '.mjs'];
const skipped = ['node_modules', 'dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.astro', '.output', '.svelte-kit', '.git'];

function filesIn(path, skip = skipped) {
  if (!statSync(path).isDirectory()) return sources.includes(extname(path)) ? [path] : [];
  return readdirSync(path).filter((name) => !skip.includes(name)).flatMap((name) => filesIn(join(path, name), skip));
}

/**
 * The components some code imports, and the "sl-" classes it writes by hand.
 * "libraries": own packages that re-export Sillar UI; "library": the code belongs to one.
 */
export function used(code, { libraries = [], library = false } = {}) {
  const names = new Set();
  let everything = false;
  const from = ['@sillarui/(?:react|react/static|vue|astro|core)', ...libraries.map((name) => `${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:/[^'"]*)?`)].join('|');
  for (const [, verb, clause, source] of code.matchAll(new RegExp(`(import|export)\\s+(?:type\\s+)?([^;'"]*?)\\s*from\\s*['"](${from})['"]`, 'g'))) {
    // An own package that passes everything through (export *) uses nothing: what counts is what is asked of it.
    const passes = library && verb === 'export' && clause.trim() === '*';
    // With "* as" it is unknown which are used: all of them go in.
    if (clause.includes('*') && source !== '@sillarui/core' && !passes) everything = true;
    for (const part of clause.match(/\{([^}]*)\}/)?.[1]?.split(',') ?? []) {
      const name = part.trim().split(/\s+as\s+/)[0];
      if (Object.hasOwn(classes.components, name)) names.add(name);
    }
  }
  return { names, everything, written: code.match(/(?<![\w-])sl-[a-z0-9-]+/g) ?? [] };
}

/** Top-level chunks of a sheet: "prelude { body }" rules and statements. */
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

/** Splits on commas that are not inside parentheses. */
export function split(selector) {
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

const DEPTH = { '(': 1, ')': -1 };

/** Can this selector reach something, if only these classes exist? */
export function reachable(selector, present) {
  let plain = '';
  for (let i = 0; i < selector.length; i++) {
    const group = selector.slice(i).match(/^:(is|where|has|not)\(/);
    if (!group) {
      plain += selector[i];
      continue;
    }
    let depth = 1;
    let end = i + group[0].length;
    for (; depth && end < selector.length; end++) depth += DEPTH[selector[end]] ?? 0;
    const inside = selector.slice(i + group[0].length, end - 1);
    // A negation requires nothing; for a list one possible case is enough.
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
      // @keyframes, @font-face and @property stay.
      if (prelude.startsWith('@')) return `${prelude} {${body}}`;
      const kept = split(prelude).filter((selector) => reachable(selector, present));
      return kept.length ? `${kept.join(', ')} {${body}}` : '';
    })
    .filter(Boolean)
    .join('\n');
}

/** The full sheet, following the @import of styles.css from the project. */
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

/** The classes that can exist with those components. */
export function classesOf(names, extra = []) {
  const unknown = [...names].filter((name) => !Object.hasOwn(classes.components, name));
  if (unknown.length) throw new Error(`Unknown component: ${unknown.join(', ')}.`);
  return new Set([...classes.shared, ...extra, ...[...names].flatMap((name) => classes.components[name])]);
}

/** The rules those components and classes need. */
export function purge(css, names, extra = []) {
  return `${filter(css, classesOf(names, extra))}\n`;
}

/** What those files use, together. */
function usedIn(files, options = () => ({})) {
  const found = files.map((file) => used(readFileSync(file, 'utf8'), options(file)));
  const names = new Set(found.some((f) => f.everything) ? Object.keys(classes.components) : found.flatMap((f) => [...f.names]));
  return { names, written: found.flatMap((f) => f.written) };
}

const readManifest = (folder) => {
  try {
    return JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
  } catch {
    return {};
  }
};

/** The dependencies that in turn use Sillar UI (an own interface package). */
function librariesUsingIt(folder) {
  const { dependencies = {}, devDependencies = {} } = readManifest(folder);
  return Object.keys({ ...dependencies, ...devDependencies })
    .filter((name) => !name.startsWith('@sillarui/'))
    .flatMap((name) => {
      // Searches upward like Node, without requiring the package to export its package.json.
      for (let at = resolve(folder); ; at = dirname(at)) {
        const candidate = join(at, 'node_modules', name);
        if (existsSync(candidate)) {
          const { dependencies: own = {}, peerDependencies = {} } = readManifest(candidate);
          return Object.keys({ ...own, ...peerDependencies }).some((d) => /^@sillarui\/(core|react|vue|astro)$/.test(d)) ? [{ name, path: realpathSync(candidate) }] : [];
        }
        if (dirname(at) === at) return [];
      }
    });
}

/**
 * What a whole application uses: its folder, its dependencies that use Sillar UI
 * and the "include" folders. With no components it returns null: nothing is trimmed blindly.
 */
export function appUsage(folder = process.cwd(), include = []) {
  const libraries = librariesUsingIt(folder);
  // In a published package the code is in "dist".
  const theirs = new Set(libraries.flatMap(({ path }) => filesIn(path, ['node_modules', '.git'])));
  const files = [...filesIn(resolve(folder)), ...include.flatMap((path) => filesIn(resolve(folder, path))), ...theirs];
  const { names, written } = usedIn(files, (file) => ({ libraries: libraries.map(({ name }) => name), library: theirs.has(file) }));
  return names.size ? { names, written, files } : null;
}

/** Looks at the given code and builds its stylesheet. */
export function stylesFor(paths, { folder = process.cwd() } = {}) {
  const missing = paths.filter((path) => !existsSync(path));
  if (missing.length) throw new Error(`Not found: ${missing.join(', ')}.`);
  const { names, written } = usedIn(paths.flatMap((path) => filesIn(path)));
  if (!names.size) throw new Error('No Sillar UI component is imported in those files.');
  return { css: purge(fullStyles(folder), names, written), names: [...names].sort() };
}
