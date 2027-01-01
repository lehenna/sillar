'use client';

import { enableFeedback } from '@sillarui/core';
import { useEffect } from 'react';

/** Ripple and sounds across the whole application. Add it once, in the layout. */
export function Feedback() {
  useEffect(enableFeedback, []);
  return null;
}
