# Getting started

In the folder of your project:

```sh
npx @sillarui/cli init
```

It installs the packages of your framework (React, Vue or Astro), writes a theme to `src/theme`, imports it in your entry point and adds the build plugin that ships only the styles you use.

## By hand

```sh
npm install @sillarui/react   # or @sillarui/vue, @sillarui/astro
```

Then import the styles once, in your entry point, and use a component:

```tsx
import { Button, Tabs, useTheme } from '@sillarui/react';
import '@sillarui/styles/styles.css';

<Button variant="accent" busy={saving}>Save</Button>
```

```vue
<script setup>
import { Button, Input } from '@sillarui/vue';
import '@sillarui/styles/styles.css';
</script>

<template>
  <Input label="Name" v-model="name" />
  <Button busy>Save</Button>
</template>
```

```astro
---
import { Button, ThemeScript } from '@sillarui/astro';
import '@sillarui/styles/styles.css';
---
<ThemeScript />
<Button href="/docs">Docs</Button>
```

- Named slots: `slots={{ menu: <a>Edit</a> }}` in React, `<template #menu>` in Vue, `<a slot="menu">` in Astro.
- Events: components report with `sl-*` events. Use `onSlChange` in React, `@sl-change` in Vue, `addEventListener` elsewhere.
- Dialogs and toasts: `openDialog(id)` and `toast(text, { tone })` from `@sillarui/core`, with a `<Toaster />` on the page.

## Server first

Components are HTML from the server. In React server components, one that has behavior only asks for its client half when that use needs it. For pages without JavaScript, import from `@sillarui/react/static`. Only those with behavior (102 of 415) ship client code; in React they are the `'use client'` half of the package. Put `<Feedback />` once in the layout for ripple and sounds.

There are no unstyleable native controls: selects, dates, times, colors, meters, tooltips and validation messages are Sillar UI's own. Forms still submit natively.

## Only what you use

Behaviors load when a page has something that needs them, and in React each component is its own client file. The full stylesheet is 26 KB compressed; `sillarui init` adds a plugin for Vite, Astro or Next that leaves only the rules of the components you import; [add it by hand](../../packages/cli/README.md#only-the-styles-you-use) or write the sheet with `sillarui styles`.

## Accessibility, motion and sound

- Every component passes axe on its own; every style passes AA contrast in light and dark.
- `<PreferencesPanel />` lets people pick theme, high contrast, minimal motion and sounds. Sounds are on by default, at medium volume. Every effect, sound and animation is [customizable](3-effects-and-sounds.md).
- On the server, `parse(cookieHeader)` and `attributes(prefs)` from `@sillarui/preferences` render `<html>` right the first time.
