# @sillarui/cli

Puts Sillar UI in a project, and writes framework files and checks for components of your own.

In the folder of your project:

```sh
npx @sillarui/cli init
```

It installs the packages of your framework (React, Vue or Astro), writes the theme to `src/theme` and imports it in your entry point; what it cannot do safely, it prints. `--theme` takes the file or the code the site gives, `--framework` and `--out` override what it detects, and `--no-install` only prints the command. Running it again keeps your theme.

Copy a block or a section to change it:

```sh
npx @sillarui/cli add PageHeader LoginForm --out src/blocks
```

The copy keeps the name and the classes, so the styles still apply; from then on it is yours and does not receive fixes. `sillarui add` alone lists them.

Ship only the styles you use:

```sh
npx sillarui styles src --out src/theme/sillarui.css
```

It reads which components your code imports, and the `sl-` classes you write by hand, and writes their rules; import that file instead of `@sillarui/styles/styles.css`. Run it again when you start using another component: a `prebuild` script does it on its own. A name built at run time is not seen, and `import * as` keeps everything.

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
