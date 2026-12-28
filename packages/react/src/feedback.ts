'use client';

import { enableFeedback } from '@sillarui/core';
import { useEffect } from 'react';

/** Ripple y sonidos en toda la aplicación. Se pone una vez, en el layout. */
export function Feedback() {
  useEffect(enableFeedback, []);
  return null;
}
