import { start } from './behaviors/index.js';
import { enableFeedback } from './feedback.js';

if (typeof document !== 'undefined') {
  enableFeedback();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
}
