// La entrada para componentes de servidor: cada uso pide cliente solo si le hace falta.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import * as nodeModule from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const { registerHooks } = nodeModule;

test('react server components only reach for the client when a use needs it', { skip: !registerHooks && 'needs Node 22.15 or later' }, () => {
  const script = fileURLToPath(new URL('./server.fixture.mjs', import.meta.url));
  const out = execFileSync(process.execPath, ['--conditions=react-server', script], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out), {
    plainTable: 'server',
    sortableTable: 'client',
    plainAlert: 'server',
    dismissibleAlert: 'client',
    loadingCard: 'server',
    listening: 'client',
    copyButton: 'client',
  });
});

test('the static entry never reaches a client module', () => {
  const seen = new Set();
  const walk = (url) => {
    if (seen.has(url.href)) return;
    seen.add(url.href);
    const source = readFileSync(url, 'utf8');
    assert.doesNotMatch(source, /^'use client'/, url.pathname);
    for (const [, path] of source.matchAll(/(?:from|import) '(\.[^']+)'/g)) walk(new URL(path, url));
  };
  walk(new URL('../packages/react/dist/static-only.js', import.meta.url));
  assert.ok(seen.size > 2);
});
