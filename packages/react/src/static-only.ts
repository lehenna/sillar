/*
 * "@sillarui/react/static": solo marcado. Nada de aquí llega a un módulo de
 * cliente, así que una página que importe de aquí no descarga JavaScript.
 */
export * from './components.js';
export { create as createStatic } from './static.js';
export type { SillarProps } from './tree.js';
