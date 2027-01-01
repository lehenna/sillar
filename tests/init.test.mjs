// "sillarui init" and "sillarui add", on fake projects.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import ts from 'typescript';
import * as core from '@sillarui/core';
import { registry } from '@sillarui/core';
import { add, blockFiles, components } from '../packages/cli/add.js';
import { used } from '../packages/cli/styles.js';
import { detectManager, init, withImports } from '../packages/cli/init.js';
import { appUsage } from '../packages/cli/styles.js';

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
  // Running it again does not erase the project's theme.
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

test('add does not replace a copy unless asked', (t) => {
  const folder = project({});
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.deepEqual(add(['LoginForm'], folder, { framework: 'react' }), ['login-form.jsx']);
  assert.ok(existsSync(join(folder, 'login-form.jsx')));
  assert.throws(() => add(['LoginForm'], folder, { framework: 'react' }), /Already there/);
  add(['LoginForm'], folder, { framework: 'react', force: true });
  assert.throws(() => add(['Button'], folder, { framework: 'react' }), /Not a component or a block/);
});

test('init adds the style plugin to the build it knows', (t) => {
  const cases = [
    ['{"dependencies":{"react":"19"}}', 'vite.config.ts', "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()],\n});\n", /plugins: \[sillarui\(\), react\(\)\]/],
    ['{"dependencies":{"astro":"7"}}', 'astro.config.mjs', 'export default defineConfig({ base: "/" });\n', /integrations: \[sillarui\(\)\]/],
    ['{"dependencies":{"next":"16","react":"19"}}', 'next.config.ts', 'const nextConfig = {};\n\nexport default nextConfig;\n', /export default withSillarui\(nextConfig\);/],
    ['{"dependencies":{"next":"16"}}', 'next.config.js', 'module.exports = withMDX(config);\n', /require\('@sillarui\/cli\/next'\)\(withMDX\(config\)\);/],
  ];
  for (const [manifest, config, before, after] of cases) {
    const folder = project({ 'package.json': manifest, [config]: before });
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    const done = init(folder);
    assert.equal(done.plugin, config);
    assert.ok(done.devInstall.includes('@sillarui/cli'));
    const first = read(folder, config);
    assert.match(first, after);
    init(folder);
    assert.equal(read(folder, config), first);
  }
  const bare = project({ 'package.json': '{"dependencies":{"next":"16"}}' });
  t.after(() => rmSync(bare, { recursive: true, force: true }));
  const next = init(bare);
  assert.equal(next.plugin, 'next.config.mjs');
  assert.ok(!next.devInstall.includes('-D'));
  const unknown = project({ 'package.json': '{"dependencies":{"vue":"3"}}' });
  t.after(() => rmSync(unknown, { recursive: true, force: true }));
  assert.match(init(unknown).notes.join(' '), /@sillarui\/cli\/vite/);
});

test('the whole application is read, with its own libraries that use Sillar UI', (t) => {
  const folder = project({
    'package.json': '{"dependencies":{"my-ui":"1"}}',
    'src/a.tsx': "import { Button } from '@sillarui/react';",
    'node_modules/my-ui/package.json': '{"name":"my-ui","peerDependencies":{"@sillarui/react":"1"}}',
    'node_modules/my-ui/dist/b.js': "import { Calendar } from '@sillarui/react';",
    'dist/old.js': "import { Card } from '@sillarui/react';",
  });
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.deepEqual([...appUsage(folder).names].sort(), ['Button', 'Calendar']);
  const empty = project({ 'package.json': '{}', 'src/a.js': '1;' });
  t.after(() => rmSync(empty, { recursive: true, force: true }));
  assert.equal(appUsage(empty), null);
});

test('add copies a component built from its pieces, in the framework of the app', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'sillarui-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.deepEqual(add(['tabs', 'DropdownMenu'], folder, { framework: 'react', typescript: true }), ['tabs.tsx', 'dropdown-menu.tsx']);
  assert.deepEqual(add(['Dialog'], folder, { framework: 'vue' }), ['Dialog.vue']);
  for (const name of components) {
    for (const framework of ['react', 'vue', 'astro']) {
      const [source] = Object.values(blockFiles([name], { framework, typescript: true }));
      // Only pieces that exist.
      for (const piece of source.match(/import \{([^}]*)\} from '@sillarui\/\w+'/)[1].split(',')) assert.ok(registry.some((c) => c.name === piece.trim().split(' as ')[0]), `${framework} ${name}: ${piece}`);
      // And that compiles in its framework.
      if (framework === 'react') for (const code of [source, blockFiles([name], { framework }) && Object.values(blockFiles([name], { framework }))[0]]) assert.deepEqual(ts.transpileModule(code, { reportDiagnostics: true, fileName: 'c.tsx', compilerOptions: { jsx: ts.JsxEmit.ReactJSX } }).diagnostics, [], `${name}\n${code}`);
    }
    const [plain] = Object.values(blockFiles([name], { framework: 'react' }));
    assert.doesNotMatch(plain, /^type |import type|Props\)/m, name);
  }
  // A field has no JavaScript: the event is listened for on the piece that emits it.
  assert.match(Object.values(blockFiles(['Select'], { framework: 'react' }))[0], /<SelectRoot onSlChange=\{onSlChange\}>/);
  assert.throws(() => add(['Tabs'], folder, {}), /--framework/);
});

test('a package of your own that passes Sillar UI through does not bring every style', () => {
  assert.equal(used("export * from '@sillarui/react';", { library: true }).everything, false);
  assert.equal(used("export * from '@sillarui/react';").everything, true);
  assert.deepEqual([...used("import { Button } from 'my-ui';", { libraries: ['my-ui'] }).names], ['Button']);
});
