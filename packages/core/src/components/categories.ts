/* Cada módulo es una categoría. Una prueba revisa que ningún componente quede fuera. */
import type { Component } from '../component.js';
import * as actions from './actions.js';
import * as blocks from './blocks.js';
import * as buttons from './buttons.js';
import * as data from './data.js';
import * as effects from './effects.js';
import * as feedback from './feedback.js';
import * as forms from './forms.js';
import * as layout from './layout.js';
import * as navigation from './navigation.js';
import * as sections from './sections.js';
import * as typography from './typography.js';

const named = (module: object) => (Object.values(module) as unknown[]).filter((value): value is Component => typeof value === 'object' && value !== null && 'render' in value);

export const categories = Object.entries({ layout, typography, actions, buttons, forms, data, feedback, navigation, blocks, sections, effects }).map(([id, module]) => ({
  id,
  label: id[0]!.toUpperCase() + id.slice(1),
  components: named(module),
}));
