// El recorte en Next: la hoja se escribe en cada compilación y ocupa el sitio de styles.css.
// Se hace al leer la configuración, que ninguna caché se salta.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { appUsage, fullStyles, purge } from './styles.js';

const SHEET = '@sillarui/styles/styles.css';

/** Escribe la hoja recortada y devuelve su ruta, o nada si no hay qué recortar. */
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
  // Siempre como función: la fase dice si se está compilando. "next start" también lee esto y no debe escribir.
  return async (phase, context) => {
    // Next admite que la configuración sea una función.
    const own = typeof config === 'function' ? await config(phase, context) : config;
    if (phase !== 'phase-production-build') return own;
    const file = writeStyles(options);
    if (!file) return own;
    const { webpack, turbopack } = own;
    return {
      ...own,
      // Turbopack solo admite rutas relativas al proyecto.
      turbopack: { ...turbopack, resolveAlias: { ...turbopack?.resolveAlias, [SHEET]: `./${relative(resolve(options.folder ?? process.cwd()), file).replaceAll('\\', '/')}` } },
      webpack(built, info) {
        built.resolve.alias = { ...built.resolve.alias, [`${SHEET}$`]: file };
        return webpack ? webpack(built, info) : built;
      },
    };
  };
}

// "module.exports": para un next.config que use require().
export { withSillarui as default, withSillarui as 'module.exports' };
