/*
 * Lo que recibe un componente de servidor (condición "react-server"). Fuera de
 * ahí rige index.ts: en el cliente, cambiar de versión entre pintados remontaría.
 */
export * from './components.js';
export * from './server-components.js';
export { create, type SillarProps } from './create.js';
export { create as createStatic } from './static.js';
export { Feedback } from './feedback.js';
export { useTheme } from './theme.js';
