// La integración de Astro: el mismo recorte de estilos que en Vite.
import vite from './vite.js';

export default function sillarui(options) {
  return {
    name: 'sillarui',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => updateConfig({ vite: { plugins: [vite(options)] } }),
    },
  };
}
