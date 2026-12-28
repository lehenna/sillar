// Dice en qué módulo vive cada comportamiento, para cargarlo solo cuando la
// página lo usa. Corre antes de compilar core.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const folder = new URL('../packages/core/src/behaviors/', import.meta.url);
const modules = readdirSync(folder).filter((file) => !['index.ts', 'dom.ts', 'catalog.ts', 'window.ts'].includes(file)).sort();
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const entries = modules.flatMap((file) => {
  const source = readFileSync(new URL(file, folder), 'utf8');
  const declared = [...source.matchAll(/^export const (\w+): Behavior\b/gm)].map((found) => found[1]);
  const passed = [...source.matchAll(/^export \{ (\w+) \} from/gm)].map((found) => found[1]);
  const module = file.replace('.ts', '');
  return [...declared, ...passed].map((name) => `  '${kebab(name)}': [${module}, '${name}'],`);
});

const output = `// Generado por scripts/catalog.mjs: no editar.
${modules.map((file) => `const ${file.replace('.ts', '')} = () => import('./${file.replace('.ts', '.js')}');`).join('\n')}

export const catalog: Record<string, [() => Promise<object>, string]> = {
${entries.join('\n')}
};
`;

const target = new URL('catalog.ts', folder);
let current = '';
try {
  current = readFileSync(target, 'utf8');
} catch {
  // Primera vez: aún no existe.
}
if (current !== output) writeFileSync(target, output);
