// "sillarui init" y "sillarui add", sobre proyectos de mentira.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import ts from 'typescript';
import * as core from '@sillarui/core';
import { add, blockFiles, blocks } from '../packages/cli/add.js';
import { detectManager, init, withImports } from '../packages/cli/init.js';

function project(files) {
  const folder = mkdtempSync(join(tmpdir(), 'sillar-'));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    writeFileSync(join(folder, file), content);
  }
  return folder;
}
const read = (folder, file) => readFileSync(join(folder, file), 'utf8');

test('init writes the theme and imports it once', (t) => {
  const folder = project({ 'package.json': '{"dependencies":{"react":"19"}}', 'pnpm-lock.yaml': '', 'src/main.tsx': "import App from './App';\n\nApp();\n" });
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const done = init(folder, { theme: '{"options":{"sounds":false}}' });
  assert.deepEqual(done.install.slice(0, 2), ['pnpm', 'add']);
  assert.ok(done.install.includes('@sillarui/react'));
  assert.match(read(folder, 'src/main.tsx'), /^import App from '\.\/App';\nimport '@sillarui\/styles\/styles\.css';\nimport '\.\/theme\/theme\.css';\nimport '\.\/theme\/theme\.js';\n/);
  const first = read(folder, 'src/main.tsx');
  init(folder);
  assert.equal(read(folder, 'src/main.tsx'), first);
  // Volver a correrlo no borra el tema del proyecto.
  assert.match(read(folder, 'src/theme/sillarui.theme.json'), /"sounds": false/);
});

test('init puts astro imports in the frontmatter', (t) => {
  const folder = project({ 'package.json': '{"dependencies":{"astro":"5","react":"19"}}', 'src/layouts/Layout.astro': '---\nconst a = 1;\n---\n<slot />\n' });
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.equal(init(folder).framework, 'astro');
  assert.match(read(folder, 'src/layouts/Layout.astro'), /^---\nimport '@sillarui\/styles\/styles\.css';\nimport '\.\.\/theme\/theme\.css';\nconst a = 1;\n---/);
});

test('init says what it cannot do', (t) => {
  const folder = project({ 'package.json': '{}' });
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.throws(() => init(folder), /--framework/);
  const done = init(folder, { framework: 'vue' });
  assert.equal(done.entry, undefined);
  assert.match(done.notes[0], /theme\.css/);
  assert.equal(withImports("'use client';\nexport default 1;", ['x']), "'use client';\nimport 'x';\nexport default 1;");
});

test('a lock file outside the repository does not count', (t) => {
  const folder = project({ 'pnpm-lock.yaml': '', 'repo/.git/HEAD': '', 'repo/app/package.json': '{}' });
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.deepEqual(detectManager(join(folder, 'repo', 'app')), ['npm', 'install']);
});

test('every copied block renders like the original', async (t) => {
  // Dentro del repositorio, para que la copia encuentre @sillarui/core.
  const folder = mkdtempSync(join(dirname(fileURLToPath(import.meta.url)), '.blocks-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.ok(blocks.includes('PageHeader') && blocks.includes('Hero'));
  for (const [file, source] of Object.entries(blockFiles(blocks))) {
    const target = join(folder, file.replace('.ts', '.mjs'));
    writeFileSync(target, ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText);
    const [[name, copy]] = Object.entries(await import(pathToFileURL(target).href)).filter(([, value]) => value?.render);
    const { props = {}, slots, children } = core[name].example;
    const content = { ...slots, ...(children && { default: children }) };
    assert.equal(core.html(copy, props, content), core.html(core[name], props, content), name);
  }
});

test('every copied block passes a strict type check', (t) => {
  const folder = mkdtempSync(join(dirname(fileURLToPath(import.meta.url)), '.types-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const paths = Object.entries(blockFiles(blocks)).map(([file, source]) => {
    writeFileSync(join(folder, file), source);
    return join(folder, file);
  });
  const program = ts.createProgram(paths, { strict: true, noEmit: true, skipLibCheck: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' ')), []);
});

test('add does not replace a copy unless asked', (t) => {
  const folder = project({});
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.deepEqual(add(['LoginForm'], folder), ['login-form.ts']);
  assert.ok(existsSync(join(folder, 'login-form.ts')));
  assert.throws(() => add(['LoginForm'], folder), /Already there/);
  add(['LoginForm'], folder, { force: true });
  assert.throws(() => add(['Button'], folder), /Not a block/);
});
