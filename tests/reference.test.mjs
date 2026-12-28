// La referencia del sitio no puede quedarse atrás: cada prop descrita y cada evento listado.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { registry } from '@sillarui/core';
import ts from 'typescript';
import { behaviorEvents, behaviorsOf } from '../apps/site/src/lib/events.mjs';
import { describe } from '../apps/site/src/lib/props.mjs';

test('every prop of every component and piece is described', () => {
  const missing = registry.flatMap((component) => Object.keys(component.defaults).filter((prop) => !describe(component.name, prop)).map((prop) => `${component.name}.${prop}`));
  assert.deepEqual(missing, []);
});

/** Los eventos "sl-" que emite cada función exportada de los comportamientos. */
function emitted() {
  const found = {};
  const folder = new URL('../packages/core/src/behaviors/', import.meta.url);
  for (const file of readdirSync(folder)) {
    const tree = ts.createSourceFile(file, readFileSync(new URL(file, folder), 'utf8'), ts.ScriptTarget.Latest, true);
    const visit = (node, name) => {
      const call = ts.isCallExpression(node) && node.expression.getText() === 'emit';
      if (call) {
        const [, event] = node.arguments;
        const names = ts.isConditionalExpression(event) ? [event.whenTrue, event.whenFalse] : [event];
        for (const literal of names) if (ts.isStringLiteral(literal)) (found[name] ??= new Set()).add(literal.text);
      }
      ts.forEachChild(node, (child) => visit(child, name));
    };
    for (const statement of tree.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const item of statement.declarationList.declarations) visit(item, item.name.getText().replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));
    }
  }
  return found;
}

test('the listed events are the ones the behaviors emit', () => {
  const real = emitted();
  const listed = Object.fromEntries(Object.entries(behaviorEvents).filter(([, rows]) => rows.length).map(([name, rows]) => [name, rows.map(([event]) => event).sort()]));
  assert.deepEqual(listed, Object.fromEntries(Object.entries(real).map(([name, events]) => [name, [...events].sort()])));
});

test('every behavior with events is mounted by some component', () => {
  const used = new Set(registry.filter((component) => !component.example.part).flatMap(behaviorsOf));
  assert.deepEqual(Object.keys(behaviorEvents).filter((name) => behaviorEvents[name].length && !used.has(name)), []);
});
