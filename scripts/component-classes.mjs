// Qué clases "sl-" puede llegar a pintar cada componente, para que una
// aplicación se quede solo con los estilos de los que usa.
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import * as core from '../packages/core/dist/index.js';

const src = new URL('../packages/core/src/', import.meta.url);
const read = (file) => readFileSync(new URL(file, src), 'utf8').replace(/\r\n/g, '\n');
// Una variable (--sl-x) no es una clase.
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

/** Sigue lo que usa una declaración y junta las clases que nombra. */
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

/** Lo que pinta de verdad, con sus estados y opciones: caza las clases que se arman al vuelo. */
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

/** Las que ponen los comportamientos y demás código fuera de los componentes. */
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
