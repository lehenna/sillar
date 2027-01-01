// Trimming in Next: the sheet is written on every build and takes the place of styles.css.
// It is done when the config is read, which no cache skips.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { appUsage, fullStyles, purge } from './styles.js';

const SHEET = '@sillarui/styles/styles.css';

/** Writes the trimmed sheet and returns its path, or nothing if there is nothing to trim. */
export function writeStyles({ folder = process.cwd(), include = [] } = {}) {
  const found = appUsage(folder, include);
  if (!found) return console.warn('[sillarui] no component is imported: keeping every style.');
  const file = join(resolve(folder), 'node_modules', '.cache', 'sillarui', 'styles.css');
  const css = purge(fullStyles(folder), found.names, found.written);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, css);
  console.log(`[sillarui] styles of ${found.names.size} components: ${Math.round(css.length / 1024)} KB`);
  return file;
}

function withSillarui(config = {}, options = {}) {
  // Always as a function: the phase says whether it is building. "next start" also reads this and must not write.
  return async (phase, context) => {
    // Next allows the config to be a function.
    const own = typeof config === 'function' ? await config(phase, context) : config;
    if (phase !== 'phase-production-build') return own;
    const file = writeStyles(options);
    if (!file) return own;
    const { webpack, turbopack } = own;
    return {
      ...own,
      // Turbopack only accepts paths relative to the project.
      turbopack: { ...turbopack, resolveAlias: { ...turbopack?.resolveAlias, [SHEET]: `./${relative(resolve(options.folder ?? process.cwd()), file).replaceAll('\\', '/')}` } },
      webpack(built, info) {
        built.resolve.alias = { ...built.resolve.alias, [`${SHEET}$`]: file };
        return webpack ? webpack(built, info) : built;
      },
    };
  };
}

// "module.exports": for a next.config that uses require().
export { withSillarui as default, withSillarui as 'module.exports' };
