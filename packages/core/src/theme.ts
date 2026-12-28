import { apply, headScript, read, update, watch, type Preferences } from '@sillarui/preferences';

export * from '@sillarui/preferences';
export type Theme = 'light' | 'dark';

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
export const applyTheme = (theme: Preferences['theme']) => apply({ ...read(), theme });
export const toggleTheme = (): Theme => {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  update({ theme: next });
  return next;
};
export const watchTheme = watch;
export const initTheme = () => apply(read());
/** Script para el <head>: pone las preferencias antes del primer pintado. */
export const themeScript = headScript;
