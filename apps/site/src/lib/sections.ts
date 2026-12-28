import { categories } from '@sillarui/core';

const icons: Record<string, string> = {
  layout: 'grid', typography: 'edit', actions: 'bolt', buttons: 'play', forms: 'list', data: 'chart',
  feedback: 'bell', navigation: 'menu', blocks: 'folder', sections: 'image', effects: 'star',
};

export const sections = categories.map((category) => ({ ...category, icon: icons[category.id] ?? 'folder', href: `/${category.id}/` }));
export const total = categories.reduce((sum, category) => sum + category.components.length, 0);
