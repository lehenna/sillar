import type { Component } from './component.js';
import * as modules from './components/index.js';

const isComponent = (value: unknown): value is Component => typeof value === 'object' && value !== null && 'render' in value;

/** All the components, without listing them by hand. */
export const registry: Component[] = (Object.values(modules) as unknown[]).filter(isComponent).sort((a, b) => a.name.localeCompare(b.name));
