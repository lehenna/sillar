// The Astro integration: the same style trimming as in Vite.
import vite from './vite.js';

export default function sillarui(options) {
  return {
    name: 'sillarui',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => updateConfig({ vite: { plugins: [vite(options)] } }),
    },
  };
}
