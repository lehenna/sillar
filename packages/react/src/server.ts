/*
 * What a server component receives ("react-server" condition). Outside
 * it index.ts applies: on the client, switching versions between paints would remount.
 */
export * from './components.js';
export * from './server-components.js';
export { create, type SillarProps } from './create.js';
export { create as createStatic } from './static.js';
export { Feedback } from './feedback.js';
export { useTheme } from './theme.js';
