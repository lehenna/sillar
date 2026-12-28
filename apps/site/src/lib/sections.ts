import { categories } from '@sillarui/core';

const icons: Record<string, string> = {
  layout: 'grid', typography: 'edit', actions: 'bolt', buttons: 'play', forms: 'list', data: 'list', charts: 'chart', commerce: 'bolt', media: 'play', social: 'users', docs: 'file',
  feedback: 'bell', navigation: 'menu', blocks: 'folder', sections: 'image', effects: 'star',
};

/** La raíz del sitio, con su barra final: no siempre es "/". */
export const root = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const sections = categories.map((category) => ({ ...category, icon: icons[category.id] ?? 'folder', href: `${root}${category.id}/` }));
export const total = categories.reduce((sum, category) => sum + category.components.length, 0);
