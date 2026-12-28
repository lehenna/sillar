import { root, sections } from './sections';

const claims = [
  { id: 'shop', label: 'Shop', claims: ['commerce', 'media'] },
  { id: 'dashboard', label: 'Dashboard', claims: ['data', 'charts'] },
  { id: 'settings', label: 'Settings', claims: ['forms', 'actions', 'buttons'] },
  { id: 'community', label: 'Community', claims: ['social', 'feedback'] },
  { id: 'docs', label: 'Docs', claims: ['docs', 'typography', 'navigation'] },
  { id: 'landing', label: 'Landing', claims: ['sections', 'effects'] },
  { id: 'workspace', label: 'Workspace', claims: ['blocks', 'layout'] },
];

const claimed = claims.flatMap((screen) => screen.claims);

/** Una categoría que ninguna pantalla pide cae en la última: ningún componente se queda fuera de la demo. */
export const screens = claims.map((screen, index) => ({
  id: screen.id,
  label: screen.label,
  href: `${root}demo/${screen.id}/`,
  sections: sections.filter((s) => screen.claims.includes(s.id) || (index === claims.length - 1 && !claimed.includes(s.id))),
}));
