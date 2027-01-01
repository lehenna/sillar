import { categories } from '@sillarui/core';

const icons: Record<string, string> = {
  layout: 'grid', typography: 'edit', actions: 'bolt', buttons: 'play', forms: 'list', data: 'list', charts: 'chart', commerce: 'bolt', media: 'play', social: 'users', docs: 'file',
  feedback: 'bell', navigation: 'menu', blocks: 'folder', sections: 'image', effects: 'star',
};

/** The site root, with its trailing slash: it is not always "/". */
export const root = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** The pieces of a component are not catalog entries: they are documented with it. */
export const sections = categories.map((category) => ({ ...category, components: category.components.filter((c) => !c.example.part), icon: icons[category.id] ?? 'folder', href: `${root}${category.id}/` }));
export const total = sections.reduce((sum, category) => sum + category.components.length, 0);
