/*
 * "@sillarui/react/static": markup only. Nothing here reaches a client
 * module, so a page importing from here downloads no JavaScript.
 */
export * from './components.js';
export { create as createStatic } from './static.js';
export type { SillarProps } from './tree.js';
