import { enableFeedback } from '@lehenna/core';
import { defineComponent, onMounted } from 'vue';

export * from './components.js';
export { create } from './create.js';

/** Ripple y sonidos en toda la aplicación. Se pone una vez, en el layout. */
export const Feedback = defineComponent({
  name: 'Feedback',
  setup() {
    onMounted(enableFeedback);
    return () => null;
  },
});
