#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { add, blocks, components } from './add.js';
import { audit, files, frameworks, themeFiles } from './index.js';
import { detectFramework, init } from './init.js';
import { stylesFor } from './styles.js';

const usage = `sillarui init [--theme <file or code>] [--framework <name>] [--out <folder>] [--no-install] [--no-plugin] [--force]
sillarui add <component or block...> [--out <folder>] [--framework <name>] [--force]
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
  options: { out: { type: 'string' }, from: { type: 'string' }, css: { type: 'string', multiple: true }, theme: { type: 'string' }, framework: { type: 'string' }, force: { type: 'boolean' }, 'no-install': { type: 'boolean' }, 'no-plugin': { type: 'boolean' }, react: { type: 'boolean' }, vue: { type: 'boolean' }, astro: { type: 'boolean' } },
});
const [command, entry] = positionals;
if (!['init', 'add', 'styles', 'generate', 'audit', 'theme'].includes(command)) fail(usage);
if (command !== 'init' && !entry) fail(command === 'add' ? `${usage}\n\nComponents: ${components.join(', ')}\nBlocks: ${blocks.join(', ')}` : usage);

function write(folder, output) {
  for (const [file, content] of Object.entries(output)) {
    const target = join(folder, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  console.log(`${Object.keys(output).length} files written to ${folder}`);
}

/** A theme arrives as a file or as the code the site gives. */
const read = (source) => (source && existsSync(source) ? readFileSync(source, 'utf8') : source);

if (command === 'init') {
  try {
    const done = init(process.cwd(), { theme: read(values.theme), framework: values.framework, out: values.out, force: values.force, plugin: !values['no-plugin'] });
    console.log(`Theme written (${done.files.join(', ')})${done.entry ? ` and imported in ${done.entry}` : ''}.`);
    if (done.plugin) console.log(`Unused styles are now left out of every build (${done.plugin}).`);
    for (const note of done.notes) console.log(note);
    for (const command of [done.install, done.devInstall].filter(Boolean)) {
      if (values['no-install']) console.log(`Install: ${command.join(' ')}`);
      // With a shell: on Windows package managers are .cmd files. The arguments are fixed.
      else if (spawnSync(command.join(' '), { stdio: 'inherit', shell: true }).status !== 0) fail(`Could not install with ${command.join(' ')}`);
    }
  } catch (error) {
    fail(error.message);
  }
  process.exit(0);
}

if (command === 'add') {
  try {
    const project = existsSync('package.json') ? JSON.parse(readFileSync('package.json', 'utf8')) : {};
    const out = values.out ?? join(existsSync('src') ? 'src' : '', 'components/ui');
    const written = add(positionals.slice(1), out, { force: values.force, framework: values.framework ?? detectFramework(project), typescript: existsSync('tsconfig.json') });
    console.log(`${written.join(', ')} written to ${out}`);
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
// Each framework lives in its own folder: the module path is measured from there.
const path = relative(join(resolve(values.out), 'framework'), resolve(entry)).split(sep).join('/').replace(/\.ts$/, '.js');
const from = values.from ?? (path.startsWith('.') ? path : `./${path}`);
const output = files(module, { from, targets: chosen.length ? chosen : frameworks });

write(values.out, output);
