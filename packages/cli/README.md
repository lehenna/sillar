# @sillarui/cli

Puts Sillar UI in a project, and writes framework files and checks for components of your own.

In the folder of your project:

```sh
npx @sillarui/cli init
```

It installs the packages of your framework (React, Vue or Astro), writes the theme to `src/theme` and imports it in your entry point; what it cannot do safely, it prints. `--theme` takes the file or the code the site gives, `--framework` and `--out` override what it detects, `--no-install` only prints the command and `--no-plugin` leaves your build as it is. Running it again keeps your theme.

Copy a component, a block or a section to change it:

```sh
npx sillarui add PageHeader LoginForm
```

The copy is written for your framework, keeps the classes so the styles still apply, and from then on is yours: it does not receive fixes. Named places are props in React (`actions={…}`) and slots in Vue and Astro. `sillarui add` alone lists what can be copied.

`sillarui add tabs` writes the component to `components/ui` in your framework, built from [pieces](../../docs/guide/4-pieces.md), so you can change it. Nothing needs it: `import { Tabs }` works as it is. `add` takes any component with [pieces](../../docs/guide/4-pieces.md), and any block or section. `Drawer` and `Sheet` are in `Dialog`.

### Only the styles you use

`init` sets this up: builds ship the rules of the components your app imports, and development keeps the whole sheet. By hand, install `@sillarui/cli` (a development dependency; in Next a regular one, because `next start` reads `next.config` too) and add one of these.

```js
// vite.config.ts
import sillarui from '@sillarui/cli/vite';
export default defineConfig({ plugins: [sillarui()] });

// astro.config.mjs
import sillarui from '@sillarui/cli/astro';
export default defineConfig({ integrations: [sillarui()] });

// next.config.mjs
import withSillarui from '@sillarui/cli/next';
export default withSillarui({ /* your config */ });
```

It reads your project folder and the dependencies that use Sillar UI. In a monorepo, name other folders with `include: ['../ui/src']` (in Next, `withSillarui(config, { include: [...] })`). The `sl-` classes you write by hand count; a name built at run time is not seen, and `import * as` keeps everything. It works on `import '@sillarui/styles/styles.css'`; with Vite, an `@import` of it inside your own CSS keeps everything.

Without a plugin, write the sheet with a command and import it instead:

```sh
npx sillarui styles src --out src/theme/sillarui.css
```

To use the commands often:

```sh
npm install --save-dev @sillarui/cli
```

Define your components in one module:

```ts
// src/components.ts
import { behavior, Button, define, extend, h, slot } from '@sillarui/core';

export const Note = define('Note', { tone: 'accent' }, (p) => h('p', { 'data-tone': p.tone }, slot()));
export const DangerButton = extend(Button, 'DangerButton', { variant: 'danger' });
```

Then write the React, Vue and Astro files:

```sh
npx sillarui generate src/components.ts --out src/ui --react
```

Without `--react`, `--vue` or `--astro`, it writes the three. A behavior declared in the same module with `behavior()` reaches the browser on its own.

Check the interface rules, and that every component has a style:

```sh
npx sillarui audit src/components.ts --css src/ui.css
```

Compile a theme, from its file or from the code the site gives:

```sh
npx sillarui theme sillarui.theme.json --out src/theme
```

When the theme changes the options of components, it also writes `components.ts`; add `--react`, `--vue` or `--astro` to get them for your framework.

Import `theme.css` after the styles of Sillar UI, and `theme.js`, when there is one, in your entry point.

Reading a `.ts` module needs Node 22.18 or later.

Part of [Sillar UI](https://github.com/lehenna/sillarui). MIT license.
