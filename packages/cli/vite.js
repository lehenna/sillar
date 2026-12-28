// Al compilar, styles.css de Sillar UI sale solo con las reglas de lo que la aplicación usa.
import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { appUsage, fullStyles, purge } from './styles.js';

/** En desarrollo va la hoja completa: un componente nuevo se ve al instante. */
export default function sillarui({ include = [] } = {}) {
  let root;
  let entry;
  return {
    name: 'sillarui',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
      try {
        entry = realpathSync(createRequire(join(resolve(root), 'package.json')).resolve('@sillarui/styles/styles.css'));
      } catch {
        config.logger.warn('[sillarui] @sillarui/styles is not installed: nothing to trim.');
      }
    },
    load(id) {
      if (!entry || resolve(id.split('?')[0]) !== entry) return null;
      const found = appUsage(root, include);
      if (!found) return this.warn('[sillarui] no component is imported: keeping every style.');
      for (const file of found.files) this.addWatchFile(file);
      const css = purge(fullStyles(root), found.names, found.written);
      this.info(`[sillarui] styles of ${found.names.size} components: ${Math.round(css.length / 1024)} KB`);
      return css;
    },
  };
}
