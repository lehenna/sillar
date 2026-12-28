// Poner Sillar UI en un proyecto: paquetes, tema e imports.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { themeFiles } from './index.js';

const entries = {
  react: ['src/main.tsx', 'src/main.jsx', 'src/index.tsx', 'app/layout.tsx', 'app/layout.jsx', 'src/app/layout.tsx', 'pages/_app.tsx', 'src/pages/_app.tsx'],
  vue: ['src/main.ts', 'src/main.js'],
  astro: ['src/layouts/Layout.astro', 'src/layouts/BaseLayout.astro'],
};

const managers = [
  ['pnpm-lock.yaml', 'pnpm', 'add'],
  ['yarn.lock', 'yarn', 'add'],
  ['bun.lock', 'bun', 'add'],
  ['bun.lockb', 'bun', 'add'],
  ['package-lock.json', 'npm', 'install'],
];

export function detectFramework({ dependencies = {}, devDependencies = {} }) {
  const all = { ...dependencies, ...devDependencies };
  // Astro va primero: un proyecto suyo puede tener además React o Vue.
  if (all.astro) return 'astro';
  if (all.next || all.react) return 'react';
  if (all.nuxt || all.vue) return 'vue';
  return undefined;
}

/** En un monorepo el archivo de bloqueo está más arriba. */
export function detectManager(folder) {
  let current = resolve(folder);
  for (;;) {
    const found = managers.find(([file]) => existsSync(join(current, file)));
    if (found) return found.slice(1);
    // Más allá del repositorio, o en la carpeta personal, un archivo de bloqueo es de otra cosa.
    const parent = dirname(current);
    if (existsSync(join(current, '.git')) || parent === current || parent === homedir()) return ['npm', 'install'];
    current = parent;
  }
}

/** Añade los imports que falten, después de los que ya hay. */
export function withImports(content, specifiers, astro = false) {
  const lines = content.split('\n');
  const missing = specifiers.filter((s) => !content.includes(`'${s}'`) && !content.includes(`"${s}"`)).map((s) => `import '${s}';`);
  if (!missing.length) return content;
  const fence = astro ? lines.findIndex((line, i) => i > 0 && line.trim() === '---') : -1;
  if (astro && (lines[0]?.trim() !== '---' || fence < 0)) return ['---', ...missing, '---', ...lines].join('\n');
  const scope = astro ? lines.slice(0, fence) : lines;
  let after = scope.reduce((last, line, i) => (/^(import\s.*['"];?|}\s*from\s+['"].*['"];?|['"]use (client|server)['"];?)\s*$/.test(line) ? i : last), -1);
  if (after < 0 && astro) after = 0;
  return [...lines.slice(0, after + 1), ...missing, ...lines.slice(after + 1)].join('\n');
}

const configs = (name) => ['mjs', 'ts', 'js', 'mts', 'cjs'].map((extension) => `${name}.${extension}`);

/** Mete el plugin en la configuración; lo que no se reconoce no se toca: se explica. */
export function withPlugin(content, kind) {
  if (content.includes('@sillarui/cli/')) return content;
  if (kind === 'next') {
    // Se envuelve lo que se exporta, si es un nombre o una llamada: un objeto suelto no se adivina.
    const esm = /^export default ([\w.]+(?:\([^;{}]*\))?);?[ \t]*$/m;
    const cjs = /^module\.exports\s*=\s*([\w.]+(?:\([^;{}]*\))?);?[ \t]*$/m;
    if (esm.test(content)) return `import withSillarui from '@sillarui/cli/next';\n${content.replace(esm, 'export default withSillarui($1);')}`;
    if (cjs.test(content)) return content.replace(cjs, "module.exports = require('@sillarui/cli/next')($1);");
    return undefined;
  }
  const key = kind === 'astro' ? 'integrations' : 'plugins';
  const list = new RegExp(`(\\b${key}\\s*:\\s*\\[)`);
  const object = /(defineConfig\(\s*\{)/;
  const changed = list.test(content)
    ? content.replace(list, '$1sillarui(), ').replace('sillarui(), ]', 'sillarui()]')
    : object.test(content) ? content.replace(object, `$1\n  ${key}: [sillarui()],`) : undefined;
  return changed && `import sillarui from '@sillarui/cli/${kind}';\n${changed}`;
}

/** "next start" también lee next.config: allí el paquete no puede ser solo de desarrollo. */
const next = ({ dependencies, devDependencies }) => Boolean({ ...dependencies, ...devDependencies }.next);

function addPlugin(folder, target, manifest) {
  const kind = target === 'astro' ? 'astro' : next(manifest) ? 'next' : 'vite';
  const name = `${kind}.config`;
  const found = configs(name).find((file) => existsSync(join(folder, file)));
  if (!found && kind === 'next') {
    writeFileSync(join(folder, 'next.config.mjs'), "import withSillarui from '@sillarui/cli/next';\n\nexport default withSillarui({});\n");
    return { file: 'next.config.mjs' };
  }
  const content = found && readFileSync(join(folder, found), 'utf8');
  const changed = content && withPlugin(content, kind);
  if (!changed) {
    const line = kind === 'next' ? 'wrap the export of your next.config with withSillarui()' : `add sillarui() to your ${name}`;
    return { note: `To ship only the styles you use, ${line}, from '@sillarui/cli/${kind}'.` };
  }
  writeFileSync(join(folder, found), changed);
  return { file: found };
}

export function init(folder, { theme, framework, out, force = false, plugin = true } = {}) {
  const manifest = join(folder, 'package.json');
  if (!existsSync(manifest)) throw new Error('No package.json here: run it in the folder of your project.');
  const project = JSON.parse(readFileSync(manifest, 'utf8'));
  const target = framework ?? detectFramework(project);
  if (!Object.hasOwn(entries, target ?? '')) throw new Error('Tell the framework with --framework react, vue or astro.');

  const themeFolder = join(folder, out ?? (existsSync(join(folder, 'src')) ? 'src/theme' : 'theme'));
  const saved = join(themeFolder, 'sillarui.theme.json');
  // Sin un tema nuevo se respeta el que ya tiene el proyecto.
  const source = theme ?? (existsSync(saved) && !force ? readFileSync(saved, 'utf8') : '{}');
  const output = themeFiles(source, { targets: [target] });
  for (const [file, content] of Object.entries(output)) {
    mkdirSync(dirname(join(themeFolder, file)), { recursive: true });
    writeFileSync(join(themeFolder, file), content);
  }

  const entry = entries[target].find((file) => existsSync(join(folder, file)));
  const from = (file) => {
    const path = relative(dirname(join(folder, entry ?? 'index')), join(themeFolder, file)).replaceAll('\\', '/');
    return path.startsWith('.') ? path : `./${path}`;
  };
  // En el servidor (Astro, layouts de Next) un import no llega al navegador.
  const runsInBrowser = entry && target !== 'astro' && !entry.includes('layout.');
  const styles = ['@sillarui/styles/styles.css', from('theme.css')];
  const imports = [...styles, ...(output['theme.js'] && runsInBrowser ? [from('theme.js')] : [])];
  if (entry) {
    const file = join(folder, entry);
    writeFileSync(file, withImports(readFileSync(file, 'utf8'), imports, entry.endsWith('.astro')));
  }

  const added = plugin ? addPlugin(folder, target, project) : {};

  const notes = [
    !entry && `Import these in your entry point:\n${imports.map((s) => `  import '${s}';`).join('\n')}`,
    output['theme.js'] && !runsInBrowser && `Import ${from('theme.js')} in code that runs in the browser.`,
    added.note,
  ].filter(Boolean);
  const [command, verb] = detectManager(folder);
  return { framework: target, entry, files: Object.keys(output), notes, plugin: added.file, install: [command, verb, '@sillarui/core', '@sillarui/styles', `@sillarui/${target}`], devInstall: plugin ? [command, verb, ...(next(project) ? [] : ['-D']), '@sillarui/cli'] : undefined };
}
