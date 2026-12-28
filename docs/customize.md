# Customizing

Nothing here needs `!important` or a fork: Sillar lives in CSS layers and reads attributes.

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
import { configureFeedback, registerSound, setVolume, useSoundPack } from '@lehenna/core';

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
