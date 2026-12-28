// El generador para componentes propios: lo que escribe funciona con cada framework.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { audit, files } from '../packages/cli/index.js';

const work = new URL('./.generated/', import.meta.url);
const source = `import { behavior, Button, define, extend, h, slot } from '@sillarui/core';
behavior('wave', ({ on }) => on('click', () => {}));
export const Note = define('Note', { tone: 'accent' }, (p) => h('p', { 'data-tone': p.tone }, slot()), { children: 'Hi' });
export const WaveButton = extend(Button, 'WaveButton', {}, (_, parent) => { const b = parent(); b.attrs['data-sl'] = 'wave'; return b; });
`;

mkdirSync(work, { recursive: true });
writeFileSync(new URL('own.mjs', work), source);
const own = await import(new URL('own.mjs', work).href);
test.after(() => rmSync(work, { recursive: true, force: true }));

test('markup only goes to the server file, behaviors to the client one', () => {
  const out = files(own, { from: '../own.mjs' });
  assert.match(out['react/static.ts'], /from '@sillarui\/react\/static'[\s\S]*Note = .*createStatic\(own\.Note\)/);
  assert.match(out['react/client.ts'], /^'use client';[\s\S]*WaveButton = .*create\(own\.WaveButton\)/);
  assert.match(out['vue/index.ts'], /Note = .*createStatic\(own\.Note\)[\s\S]*WaveButton = .*create\(own\.WaveButton\)/);
  assert.doesNotMatch(out['astro/Note.astro'], /<script>/);
  assert.match(out['astro/WaveButton.astro'], /<Client \/>[\s\S]*import '\.\.\/own\.mjs';/);
});

test('the command writes files that run', async () => {
  const bin = fileURLToPath(new URL('../packages/cli/bin.js', import.meta.url));
  execFileSync(process.execPath, [bin, 'generate', 'own.mjs', '--out', 'ui', '--vue'], { cwd: fileURLToPath(work) });
  const written = new URL('ui/vue/index.ts', work);
  const runnable = new URL('ui/vue/index.mjs', work);
  writeFileSync(runnable, readFileSync(written, 'utf8'));
  const vue = await import(pathToFileURL(fileURLToPath(runnable)).href);
  assert.equal(vue.Note.name, 'Note');
  assert.equal(vue.WaveButton.name, 'WaveButton');
});

test('the audit finds broken rules and missing styles', () => {
  assert.deepEqual(audit(own, { css: '.sl-note {} .sl-wave-button {}' }), []);
  assert.deepEqual(audit(own, { css: '.sl-note {}' }), ['WaveButton: has no .sl-wave-button style']);
});

test('a theme code becomes the files of a project', async () => {
  const { themeFiles } = await import('../packages/cli/index.js');
  const { encodeTheme } = await import('@sillarui/core');
  const out = themeFiles(encodeTheme({ tokens: { shape: { radius: '0px' } }, options: { sounds: false } }));
  assert.match(out['theme.css'], /--sl-radius: 0px;/);
  assert.match(out['theme.js'], /sounds: false/);
  assert.deepEqual(Object.keys(themeFiles('{}')), ['sillarui.theme.json', 'theme.css']);
  const themed = themeFiles('{"components":{"button":{"defaults":{"variant":"ghost"}}}}', { targets: ['react'] });
  assert.match(themed['components.ts'], /variant/);
  assert.match(themed['react/static.ts'] + themed['react/client.ts'], /own\.Button/);
});
