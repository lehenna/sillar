// Which "sl-" classes each component can end up painting, so an
// application keeps only the styles of the ones it uses.
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import * as core from '../packages/core/dist/index.js';

const src = new URL('../packages/core/src/', import.meta.url);
const read = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\r\n/g, '\n');
// A variable (--sl-x) is not a class.
const literal = /(?<![\w-])sl-[a-z0-9]+(?:-[a-z0-9]+)*/g;
const classesIn = (text) => text.match(literal) ?? [];

const declarations = new Map();
const modules = new Map();
for (const file of readdirSync(new URL('components/', src)).filter((f) => f !== 'index.ts' && f !== 'categories.ts')) {
  const name = file.replace('.ts', '');
  const tree = ts.createSourceFile(name, read(`components/${file}`), ts.ScriptTarget.Latest, true);
  const declared = new Map();
  const imported = new Map();
  for (const node of tree.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text.match(/^\.\/(\w+)\.js$/)?.[1];
      for (const spec of from ? (node.importClause?.namedBindings?.elements ?? []) : []) imported.set(spec.name.text, from);
    } else if (ts.isVariableStatement(node)) {
      for (const item of node.declarationList.declarations) declared.set(item.name.text, node);
    } else if (node.name) declared.set(node.name.text, node);
  }
  modules.set(name, { declared, imported });
  for (const key of declared.keys()) declarations.set(key, name);
}

/** Follows what a declaration uses and gathers the classes it names. */
function walk(name, moduleName, seen, found) {
  const { declared, imported } = modules.get(moduleName);
  if (!declared.has(name)) {
    if (imported.has(name)) walk(name, imported.get(name), seen, found);
    return;
  }
  const node = declared.get(name);
  if (seen.has(node)) return;
  seen.add(node);
  if (core[name]?.render) found.add(core.className(core[name]));
  const visit = (child) => {
    if (ts.isIdentifier(child)) walk(child.text, moduleName, seen, found);
    else if (ts.isStringLiteralLike(child) || ts.isTemplateHead(child) || ts.isTemplateMiddle(child) || ts.isTemplateTail(child)) classesIn(child.text).forEach((c) => found.add(c));
    ts.forEachChild(child, visit);
  };
  visit(node);
}

const states = [{}, { loading: true }, { error: 'x' }, { success: 'x' }, { busy: true }];

/** What it really paints, with its states and options: catches classes built on the fly. */
function rendered(component, found) {
  const { props = {}, slots, children } = component.example;
  const content = { ...slots, ...(children && { default: children }) };
  const variants = Object.entries(core.choicesOf(component)).flatMap(([prop, values]) => values.map((value) => ({ [prop]: value })));
  for (const change of [...states, ...variants]) {
    const known = Object.fromEntries(Object.entries(change).filter(([key]) => key in component.defaults));
    const markup = core.html(component, { ...props, ...known }, content, 'x');
    for (const [, value] of markup.matchAll(/ class="([^"]*)"/g)) classesIn(value).forEach((c) => found.add(c));
  }
}

/** The ones set by behaviors and other code outside the components. */
const runtime = ['', 'behaviors/']
  .flatMap((folder) => readdirSync(new URL(folder || '.', src)).filter((f) => f.endsWith('.ts')).map((f) => folder + f))
  .flatMap((file) => classesIn(read(file)));

export function componentClasses() {
  const list = core.registry.map((component) => {
    const found = new Set();
    walk(component.name, declarations.get(component.name), new Set(), found);
    rendered(component, found);
    return [component.name, [...found].sort()];
  });
  return { shared: [...new Set(runtime)].sort(), components: Object.fromEntries(list) };
}
