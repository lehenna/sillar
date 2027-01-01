'use client';

import { currentTheme, toggleTheme, watchTheme, type Theme } from '@sillarui/core';
import { useSyncExternalStore } from 'react';

/** The page's theme; on the server light is assumed. */
export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(watchTheme, currentTheme, () => 'light' as const);
  return [theme, () => toggleTheme()];
}
