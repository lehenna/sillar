// El código fuente de cada block y section, listo para copiarse a una aplicación:
// su definición, lo que usa de su módulo, y lo demás importado de @sillarui/core.
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import * as core from '../packages/core/dist/index.js';

const modules = new Map();
// Un tipo solo se puede importar si su módulo sale por el índice de core.
const index = readFileSync(new URL('../packages/core/src/components/index.ts', import.meta.url), 'utf8');
const published = (name) => index.includes(`'./${name}.js'`);

function parse(name) {
  if (modules.has(name)) return modules.get(name);
  const file = new URL(`../packages/core/src/components/${name}.ts`, import.meta.url);
  const tree = ts.createSourceFile(name, readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), ts.ScriptTarget.Latest, true);
  const declared = new Map();
  const imported = new Map();
  for (const node of tree.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text;
      for (const spec of node.importClause?.namedBindings?.elements ?? []) {
        imported.set(spec.name.text, { from, type: spec.isTypeOnly || node.importClause.isTypeOnly });
      }
    } else if (ts.isVariableStatement(node)) {
      for (const item of node.declarationList.declarations) declared.set(item.name.text, node);
    } else if (node.name) declared.set(node.name.text, node);
  }
  const module = { tree, declared, imported };
  modules.set(name, module);
  return module;
}

/** Los nombres que un trozo de código toma de fuera (o de sí mismo). */
function references(node, found = new Set()) {
  const parent = node.parent;
  const isMember = parent && ((ts.isPropertyAccessExpression(parent) && parent.name === node) || (ts.isPropertyAssignment(parent) && parent.name === node) || (ts.isPropertySignature(parent) && parent.name === node));
  if (ts.isIdentifier(node) && !isMember) found.add(node.text);
  ts.forEachChild(node, (child) => void references(child, found));
  return found;
}

const isExported = (node) => ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;
const isType = (node) => ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node);
const local = (from) => from.match(/^\.\/(\w+)\.js$/)?.[1];

function source(moduleName, name) {
  const values = new Set();
  const types = new Set();
  const body = [];
  const seen = new Set();

  function include(node, from) {
    if (seen.has(node)) return;
    seen.add(node);
    for (const reference of references(node)) resolve(reference, from);
    body.push(node.getFullText().trim());
  }

  function resolve(reference, from) {
    const { declared, imported } = parse(from);
    const own = declared.get(reference);
    if (own) {
      // Lo público de otro módulo se importa; lo interno se copia.
      if (from !== moduleName && reference in core) return values.add(reference);
      if (from !== moduleName && isType(own) && isExported(own) && published(from)) return types.add(reference);
      return include(own, from);
    }
    const origin = imported.get(reference);
    if (!origin) return;
    const other = local(origin.from);
    if (other && parse(other).declared.has(reference)) return resolve(reference, other);
    if (reference in core) return values.add(reference);
    types.add(reference);
  }

  include(parse(moduleName).declared.get(name), moduleName);
  const names = [...[...values].sort(), ...[...types].sort().map((type) => `type ${type}`)];
  return `// Copiado de Sillar UI con "sillarui add": desde aquí es tuyo.\nimport { ${names.join(', ')} } from '@sillarui/core';\n\n${body.join('\n\n')}\n`;
}

/** Nombre del componente → su código. */
export const blockSources = () =>
  Object.fromEntries(
    ['blocks', 'sections'].flatMap((moduleName) =>
      [...parse(moduleName).declared].filter(([name, node]) => isExported(node) && core[name]?.render).map(([name]) => [name, source(moduleName, name)]),
    ),
  );
