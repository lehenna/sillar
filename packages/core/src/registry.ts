import type { Component } from './component.js';
import * as modules from './components/index.js';

const isComponent = (value: unknown): value is Component => typeof value === 'object' && value !== null && 'render' in value;

/** Todos los componentes, sin listarlos a mano. */
export const registry: Component[] = (Object.values(modules) as unknown[]).filter(isComponent).sort((a, b) => a.name.localeCompare(b.name));
