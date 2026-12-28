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

export function init(folder, { theme, framework, out, force = false } = {}) {
  const manifest = join(folder, 'package.json');
  if (!existsSync(manifest)) throw new Error('No package.json here: run it in the folder of your project.');
  const target = framework ?? detectFramework(JSON.parse(readFileSync(manifest, 'utf8')));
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

  const notes = [
    !entry && `Import these in your entry point:\n${imports.map((s) => `  import '${s}';`).join('\n')}`,
    output['theme.js'] && !runsInBrowser && `Import ${from('theme.js')} in code that runs in the browser.`,
  ].filter(Boolean);
  const [command, verb] = detectManager(folder);
  return { framework: target, entry, files: Object.keys(output), notes, install: [command, verb, '@sillarui/core', '@sillarui/styles', `@sillarui/${target}`] };
}
