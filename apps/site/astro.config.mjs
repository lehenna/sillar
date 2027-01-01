import { defineConfig } from 'astro/config';

// On GitHub Pages the site lives under a subpath; locally, at the root.
export default defineConfig({
  base: process.env.SITE_BASE || '/',
  // The CLI reads its templates next to its code: if bundled, it would not find them.
  vite: { ssr: { external: ['@sillarui/cli/add'] }, environments: { prerender: { resolve: { external: ['@sillarui/cli/add'] } } } },
});
