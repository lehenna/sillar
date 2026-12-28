# Theming

Nothing here needs `!important` or a fork: Sillar UI lives in CSS layers and reads attributes.

From the widest to the narrowest. The library lives in CSS layers, so none of this needs `!important`.

```css
:root { --sl-color-accent: #f0ac2e; --sl-radius-control: 0.5rem; }   /* everything */
.sl-button { --sl-button-height: 3rem; }                             /* one component */
.sl-button[data-variant='brand'] { --sl-button-bg: hotpink; }        /* a new variant */
```

Ready-made styles:

```ts
import '@sillarui/styles/themes/portfolio.css'; // or blobgate, bbxlang, osutourney
```

```html
<html data-style="portfolio" data-theme="dark">
```

Fonts are not bundled: load the ones your style names, or set `--sl-font`.

Each category is also a file (`@sillarui/styles/parts/forms.css`), to load only what you use: import `@sillarui/tokens/tokens.css` and `parts/base.css` first.

With Tailwind, pass utilities in `class` (`className` in React). Declare the layer order first, so utilities win over Sillar UI:

```css
@layer theme, base, sillarui, components, utilities;
```

## What you can change

- Everything: tokens (`--sl-color-*`, `--sl-radius*`, `--sl-font*`, `--sl-shadow`, `--sl-fast`, `--sl-slow`).
- One component: its variables (`--sl-button-bg`, `--sl-card-padding`…) or its class (`.sl-card`).
- One block: `data-accent`.
- Behavior of your own: `register(name, behavior)` and `data-sl="name"`.

## Theme files

A `sillarui.theme.json` holds tokens for light, dark and shape, variables of components and the options of sound and ripple:

```json
{
  "tokens": { "light": { "color-accent": "#6a45c4" }, "shape": { "radius": "0.5rem" } },
  "components": { "button": { "vars": { "button-height": "3rem" }, "defaults": { "variant": "accent" } } },
  "options": { "sounds": false }
}
```

`compileTheme`, `themeSetup` and `checkTheme` in `@sillarui/core` turn it into CSS and code; `sillarui theme` does it from the command line. Values that would close a rule or load something from outside are rejected.

`vars` are variables without their `--sl-` prefix, set only inside that component: its own ones or theme tokens. `defaults` change its options; `themeModule` writes them as a module that uses `extend`, and `sillarui theme --react` (or `--vue`, `--astro`) generates the components from it.

## Accents

`data-accent="violet"` (teal, blue, violet, rose, amber, lime, sky) on any container recolors what is inside.
