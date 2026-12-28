// El código de uso que enseña el sitio tiene que poder pegarse: se comprueba con todos.
import assert from 'node:assert/strict';
import test from 'node:test';
import { registry } from '@sillarui/core';
import ts from 'typescript';
import { compileTemplate, parse } from 'vue/compiler-sfc';
import { usage } from '../apps/site/src/lib/usage.mjs';

const listed = registry.filter((component) => !component.example.part);
const errors = (code) => ts.transpileModule(code, { reportDiagnostics: true, fileName: 'example.tsx', compilerOptions: { jsx: ts.JsxEmit.ReactJSX } }).diagnostics;

test('the React example of every component is valid code', () => {
  const broken = listed.filter((component) => errors(usage(component, 'react')).length).map((component) => component.name);
  assert.deepEqual(broken, []);
});

test('the Vue example of every component compiles', () => {
  const broken = listed.filter((component) => {
    const { descriptor, errors: parsing } = parse(usage(component, 'vue'));
    return parsing.length || compileTemplate({ source: descriptor.template.content, filename: 'Example.vue', id: component.name }).errors.length;
  });
  assert.deepEqual(broken.map((component) => component.name), []);
});
