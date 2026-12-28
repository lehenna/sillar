import { defineConfig } from 'astro/config';

// En GitHub Pages el sitio cuelga de una subruta; en local, de la raíz.
export default defineConfig({
  base: process.env.SITE_BASE || '/',
  // El CLI lee sus plantillas junto a su código: si se empaquetara, no las encontraría.
  vite: { ssr: { external: ['@sillarui/cli/add'] }, environments: { prerender: { resolve: { external: ['@sillarui/cli/add'] } } } },
});
