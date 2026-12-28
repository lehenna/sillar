#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { add, blocks } from './add.js';
import { audit, files, frameworks, themeFiles } from './index.js';
import { init } from './init.js';
import { stylesFor } from './styles.js';

const usage = `sillarui init [--theme <file or code>] [--framework <name>] [--out <folder>] [--no-install] [--force]
sillarui add <block...> --out <folder> [--force]
sillarui styles <folder or file...> --out <file>
sillarui theme <file or code> --out <folder> [--react] [--vue] [--astro]
sillarui generate <module> --out <folder> [--react] [--vue] [--astro] [--from <specifier>]
sillarui audit <module> [--css <file>]`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' }, from: { type: 'string' }, css: { type: 'string', multiple: true }, theme: { type: 'string' }, framework: { type: 'string' }, force: { type: 'boolean' }, 'no-install': { type: 'boolean' }, react: { type: 'boolean' }, vue: { type: 'boolean' }, astro: { type: 'boolean' } },
});
const [command, entry] = positionals;
if (!['init', 'add', 'styles', 'generate', 'audit', 'theme'].includes(command)) fail(usage);
if (command !== 'init' && !entry) fail(command === 'add' ? `${usage}\n\nBlocks: ${blocks.join(', ')}` : usage);

function write(folder, output) {
  for (const [file, content] of Object.entries(output)) {
    const target = join(folder, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  console.log(`${Object.keys(output).length} files written to ${folder}`);
}

/** Un tema llega como archivo o como el código que da el sitio. */
const read = (source) => (source && existsSync(source) ? readFileSync(source, 'utf8') : source);

if (command === 'init') {
  try {
    const done = init(process.cwd(), { theme: read(values.theme), framework: values.framework, out: values.out, force: values.force });
    console.log(`Theme written (${done.files.join(', ')})${done.entry ? ` and imported in ${done.entry}` : ''}.`);
    for (const note of done.notes) console.log(note);
    const [manager, ...args] = done.install;
    if (values['no-install']) console.log(`Install: ${done.install.join(' ')}`);
    // Con shell: en Windows los gestores son archivos .cmd. Los argumentos son fijos.
    else if (spawnSync(done.install.join(' '), { stdio: 'inherit', shell: true }).status !== 0) fail(`Could not install with ${manager} ${args.join(' ')}`);
  } catch (error) {
    fail(error.message);
  }
  process.exit(0);
}

if (command === 'add') {
  if (!values.out) fail(usage);
  try {
    const written = add(positionals.slice(1), values.out, { force: values.force });
    console.log(`${written.join(', ')} written to ${values.out}`);
    console.log(`For your framework: npx sillarui generate ${join(values.out, written[0])} --out ${values.out}/ui --react`);
  } catch (error) {
    fail(error.message);
  }
  process.exit(0);
}

if (command === 'styles') {
  if (!values.out) fail(usage);
  try {
    const { css, names } = stylesFor(positionals.slice(1));
    mkdirSync(dirname(values.out), { recursive: true });
    writeFileSync(values.out, css);
    console.log(`Styles of ${names.length} components written to ${values.out} (${Math.round(css.length / 1024)} KB)`);
  } catch (error) {
    fail(error.message);
  }
  process.exit(0);
}

if (command === 'theme') {
  if (!values.out) fail(usage);
  const source = read(entry);
  try {
    write(values.out, themeFiles(source, { targets: frameworks.filter((name) => values[name]) }));
  } catch (error) {
    fail(error.message);
  }
  process.exit(0);
}

const module = await import(pathToFileURL(resolve(entry)).href);

if (command === 'audit') {
  const css = values.css?.map((file) => readFileSync(file, 'utf8')).join('\n');
  const problems = audit(module, { css });
  if (problems.length) fail(problems.join('\n'));
  console.log('No problems found.');
  process.exit(0);
}

if (!values.out) fail(usage);
const chosen = frameworks.filter((name) => values[name]);
// Cada framework vive en su carpeta: la ruta al módulo se mide desde ahí.
const path = relative(join(resolve(values.out), 'framework'), resolve(entry)).split(sep).join('/').replace(/\.ts$/, '.js');
const from = values.from ?? (path.startsWith('.') ? path : `./${path}`);
const output = files(module, { from, targets: chosen.length ? chosen : frameworks });

write(values.out, output);
