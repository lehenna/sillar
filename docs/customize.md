# Customizing

Nothing here needs `!important` or a fork: Sillar UI lives in CSS layers and reads attributes.

## Effects on any element

| Attribute | Values |
|---|---|
| `data-animate` | fade, rise, drop, left, right, zoom, pop, flip, blur, spin, curtain |
| `data-hover` (combine them) | lift, grow, shrink, tilt, glow, bright, border, underline, fill, shine, wiggle, jelly, bounce |
| `data-press` | squish, sink, shrink, grow |
| `data-loop` | float, spin, shake, bounce, pulse, wiggle, tada, heartbeat, flash, jelly, swing, rubber |
| `data-stagger` | rise (default), zoom, left, fade: the children enter one after another |
| `data-focus` | halo |
| `data-sl-click` | any loop name, played once on click |
| `data-sl-burst` | empty for confetti, or a character such as `★` |

Tune them with `--sl-duration`, `--sl-delay`, `--sl-distance`, `--sl-scale`, `--sl-lift`, `--sl-glow`, `--sl-tilt`, `--sl-step` and `--sl-ease`.

From code: `animate(element, 'tada')` and `burst(x, y, { count, spread, colors, shape })`.

## Sounds

```ts
import { configureFeedback, registerSound, setVolume, useSoundPack } from '@sillarui/core';

useSoundPack('glass');                          // default, soft, glass, wood, retro, or { wave, pitch, length }
registerSound('success', [{ freq: 660 }, { freq: 880, at: 0.1 }]); // replace one; [] silences it
setVolume(0.5);                                 // on top of what each person chose
configureFeedback({ events: { click: 'pop', select: '' } });
configureFeedback({ sounds: false, ripple: false });
```

Per element: `data-sl-sound="delete"` (empty for silence), `data-sl-hover-sound`, `data-ripple="none"`. Toasts take `sound`.

Sounds are on by default, at low volume. `<PreferencesPanel />` lets each person turn them off or set the volume.

## Windows

`Dialog` takes `movable`, `resizable`, `maximizable`, `remember="key"` (keeps place and size) and `effect` (`zoom`, `drop`, `rise`, `flip`, `swing`). `Drawer` and `Sheet` take `resizable`. Move and resize work with the pointer and with the arrow keys (Shift for bigger steps, Home to reset).

Each surface has its own sound: `dialog-open`, `drawer-close`, `confirm-open`… Replace them with `registerSound`, or per element with `openSound` and `closeSound` (empty for silence). Variables: `--sl-dialog-accent`, `--sl-enter`, `--sl-backdrop`, `--sl-backdrop-blur`.

A click outside does not close a `ConfirmDialog`: it shakes.

## Layout and pointer

- `Navbar` takes `collapse` (`sm` 40rem, `md` 48rem, `lg` 64rem): the width under which the links go behind the menu button.
- `Footer` has a default slot for content of your own, such as icon links. Without `items` it renders no list.
- `CustomCursor` sets `data-pressed` while a button is held; the pressed size is `--sl-cursor-scale`.

## Looks

- Everything: tokens (`--sl-color-*`, `--sl-radius*`, `--sl-font*`, `--sl-shadow`, `--sl-fast`, `--sl-slow`).
- One component: its variables (`--sl-button-bg`, `--sl-card-padding`…) or its class (`.sl-card`).
- One block: `data-accent`.
- Behavior of your own: `register(name, behavior)` and `data-sl="name"`.

## States

The application says which one applies; the component only shows it.

| Prop | Where | Shows |
|---|---|---|
| `loading` | Data blocks and list sections | A skeleton, named by `loadingLabel` |
| `error` | Those, forms, `AuthCard` and `FormSection` | An alert |
| `emptyTitle` and the `empty` slot | Blocks and sections with a list | What to say without data |
| `busy` | Buttons, `SaveBar` and forms | A spinner; the button cannot be pressed |
| `errors` | `LoginForm`, `SubscribeForm`, `ContactForm` | A message under each field: `{ email: 'Not valid' }` |
| `success` | The same forms | An alert in place of the fields |

`ContactSection` and `NewsletterSection` pass the form props to their form. `locale` reaches nested components.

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

## Components of your own

Put them in one module of your application.

### Extend one

Options and markup are inherited, and so are the parent classes, so its styles keep applying.

```ts
import { Button, extend, h } from '@sillarui/core';

// Other defaults.
export const DangerButton = extend(Button, 'DangerButton', { variant: 'danger' });

// New options and markup: "parent" gives the parent, already rendered.
export const NewButton = extend(Button, 'NewButton', { fresh: false }, (p, parent) => {
  const button = parent();
  if (p.fresh) button.children.push(h('span', { class: 'sl-new-button-dot' }));
  return button;
});
```

### Compose several

`use(component, props, content)` nests one inside another, with its class and behavior. Content is the default slot, or an object by slot name. A `slot()` inside it forwards what the person using yours writes.

```ts
import { Button, Card, define, h, slot, use } from '@sillarui/core';

export const Invite = define('Invite', { title: '' }, (p) =>
  use(Card, {}, { header: h('h2', {}, p.title), default: slot(), footer: use(Button, { variant: 'accent' }, 'Invite') }));
```

Give nested components that take an `id` one of their own, derived from yours.

### Add behavior

Everything asked through the context is undone on its own.

```ts
import { behavior, Button, enhance, extend } from '@sillarui/core';

behavior('hold', ({ on, timeout, emit }) => {
  let cancel = () => {};
  on('pointerdown', () => (cancel = timeout(() => emit('sl-hold'), 600)));
  on('pointerup', () => cancel());
  on('pointerleave', () => cancel());
});

export const HoldButton = extend(Button, 'HoldButton', {}, (_, parent) => enhance(parent(), 'hold'));
```

### Use them in a framework

```sh
npx sillarui generate src/components.ts --out src/ui --react
```

[`@sillarui/cli`](../packages/cli/README.md) writes the React, Vue and Astro files, and `sillarui audit` checks the interface rules. Style each one as `.sl-<kebab-name>`.

### Pages without JavaScript in React

Import from `@sillarui/react/static` in server components that need no behavior:

```tsx
import { Card, Hero } from '@sillarui/react/static';
```

It holds only the components that never need the browser, so nothing is downloaded for them. Importing anything from `@sillarui/react` in a server component makes Next send the client code of the library, used or not. A component with an interactive option, such as `Alert` or `TableCard`, comes from `@sillarui/react`.

By hand, the same pieces are `create` and `createStatic` in React and Vue, and `render` from `@sillarui/astro/render` in Astro.
