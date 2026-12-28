# Effects and sounds

## Effects on any element

| Attribute | Values |
|---|---|
| `data-animate` | fade, rise, drop, left, right, zoom, pop, flip, blur, spin, curtain |
| `data-hover` (combine them) | lift, grow, shrink, tilt, glow, bright, border, underline, fill, shine, wiggle, jelly, bounce |
| `data-press` | squish, sink, shrink, grow |
| `data-fx` | neon (turning border with glow), beam (the border alone) |
| `data-loop` (combine them) | float, spin, shake, bounce, pulse, wiggle, tada, heartbeat, flash, jelly, swing, rubber |
| `data-stagger` | rise (default), zoom, left, fade: the children enter one after another |
| `data-focus` | halo |
| `data-sl-click` | any loop name, played once on click |
| `data-sl-burst` | empty for confetti, or a character such as `★` |

They add up: `<Button data-fx="neon" data-hover="grow glow" data-press="sink" data-loop="float">`. The neon border is a pseudo-element, so it does not go on inputs or images (wrap them), and on a `Divider` it takes the place of its lines. Tune it with `--sl-neon-color`, `--sl-neon-color-2`, `--sl-neon-width`, `--sl-neon-glow` and `--sl-neon-speed`.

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

Sounds are on by default, at medium volume. `<PreferencesPanel />` lets each person turn them off or set the volume.

Sounds need one thing in the browser: `<Feedback />`, once, in the layout (React, Vue and Astro), or `import '@sillarui/core/auto'` in plain HTML. It listens on the document, so components rendered on the server sound without being hydrated.

Choose where there is sound with `data-sl-sounds="on"` or `"off"` on a component or on anything around it; the closest one wins. To start in silence and turn on a few places, call `configureFeedback({ sounds: false })`. Someone who turned sounds off in their preferences hears none, whatever the marks say.

Positions are props: `position` on `Toaster` (`top`, `bottom` and their `-left` and `-right`), `side` on `Drawer` (`right`, `left`) and `Sheet` (`bottom`, `top`), and `placement` on `Popover`, `DropdownMenu`, `SplitButton`, `Tooltip` and `HoverCard`.

## Windows

`Dialog` takes `movable`, `resizable`, `maximizable`, `remember="key"` (keeps place and size) and `effect` (`zoom`, `drop`, `rise`, `flip`, `swing`). `Drawer` and `Sheet` take `resizable`. Move and resize work with the pointer and with the arrow keys (Shift for bigger steps, Home to reset).

Each surface has its own sound: `dialog-open`, `drawer-close`, `confirm-open`… Replace them with `registerSound`, or per element with `openSound` and `closeSound` (empty for silence). Variables: `--sl-dialog-accent`, `--sl-enter`, `--sl-backdrop`, `--sl-backdrop-blur`.

A click outside does not close a `ConfirmDialog`: it shakes.

## Layout and pointer

- `Navbar` takes `collapse` (`sm` 40rem, `md` 48rem, `lg` 64rem): the width under which the links go behind the menu button.
- `Footer` has a default slot for content of your own, such as icon links. Without `items` it renders no list.
- `CustomCursor` sets `data-pressed` while a button is held; the pressed size is `--sl-cursor-scale`.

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
