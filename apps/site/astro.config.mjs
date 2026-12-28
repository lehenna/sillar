import { defineConfig } from 'astro/config';

// En GitHub Pages el sitio cuelga de una subruta; en local, de la raíz.
export default defineConfig({ base: process.env.SITE_BASE || '/' });
