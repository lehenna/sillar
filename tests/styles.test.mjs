// Ningún componente puede quedarse sin estilo.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { className, registry } from '@sillarui/core';

const parts = new URL('../packages/styles/parts/', import.meta.url);
const css = readdirSync(parts).map((file) => readFileSync(new URL(file, parts), 'utf8')).join('\n');

test('every component has styles', () => {
  const missing = registry.filter((c) => !c.example.part && !new RegExp(`\\.${className(c)}(?![\\w-])`).test(css)).map((c) => c.name);
  assert.deepEqual(missing, []);
});
