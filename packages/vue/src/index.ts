import { enableFeedback } from '@sillarui/core';
import { defineComponent, onMounted } from 'vue';

export * from './components.js';
export { create, createStatic } from './create.js';

/** Ripple and sounds across the whole application. Add it once, in the layout. */
export const Feedback = defineComponent({
  name: 'Feedback',
  setup() {
    onMounted(enableFeedback);
    return () => null;
  },
});
