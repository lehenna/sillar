'use client';

import { currentTheme, toggleTheme, watchTheme, type Theme } from '@sillarui/core';
import { useSyncExternalStore } from 'react';

/** El tema de la página; en el servidor se supone claro. */
export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(watchTheme, currentTheme, () => 'light' as const);
  return [theme, () => toggleTheme()];
}
