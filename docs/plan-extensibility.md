# Plan: simpler extension, buttons, blocks and sections

Status: phases 0 (commits, not the release) to 4 are implemented. Publishing and phase 5 are pending.

What changed from the proposal: the helpers are `use`, `extend`, `enhance` and `behavior`; the markup check of phase 1 was done once against a saved copy (only attributes were added), not kept as a test; `PricingCard` was dropped because `Price` already covers it.

## Goal

An application adds a component by writing one definition, and gets it in React, Vue and Astro, styled, behaving and tested like a built-in one.

## What is harder or more fragile than it should be

| Today | Consequence |
|---|---|
| Components nest others by copying their classes (`class: 'sl-button'`, `'sl-avatar'`) | A change in the markup of `Button` does not reach `SplitButton`, `ConfirmDialog` or `CodeBox` |
| Extending means changing the tree returned by `render` and restoring the base class by hand | Easy to lose styles |
| Each framework adapts an own component differently (`create`, `createStatic`, a `.astro` file, `'use client'`) | Four things to know, and to get wrong |
| `scope` and `emit`, used by the built-in behaviors, are not exported | Own behaviors add and remove listeners by hand |
| The accessibility and contract tests only cover the registry | Own components go unchecked |

The base design (one tree, one stylesheet, one behavior layer) stays. No rewrite.

## Phase 0: close what is done

Commit the current changes (`render` for Astro, `createStatic`, late `register`, `.gitattributes`) and release 1.2.0.

## Phase 1: composition and extension, in `core`

```ts
// Nest a component: its class, attributes and behavior come with it.
use(Button, { variant: 'ghost' }, 'Cancel');

// Extend one: keeps the parent's classes and defaults.
export const CountButton = extend(Button, 'CountButton', { count: 0 }, (p, base) =>
  append(base(p), p.count > 0 && h('span', { class: 'sl-count-button-badge' }, p.count)));

// Behaviors with automatic cleanup.
behavior('hold', ({ on, timeout, emit }) => { /* … */ });
```

- First, save the current HTML of every component as a snapshot test.
- Replace every copied class in the built-in components with `use`.
- Done when the markup of the 166 components is unchanged and no component writes another one's class.

## Phase 2: one way to use own components

- A `sillarui generate <folder>` command, built from `scripts/generate.mjs`, that writes the React (server or client), Vue and Astro files for the components of an application.
- A test helper that runs the accessibility, contrast and same-markup checks on them.
- Done when an example outside the library adds a component with one definition and one command, in the three frameworks.

## Phase 3: buttons

Already there: `Button`, `IconButton`, `ButtonGroup`, `SplitButton`, `Fab`, `CopyButton`, `ThemeToggle`, `Chip`, `DialogTrigger`, `BackToTop`.

To add: `ToggleButton`, `CountButton`, `ConfirmButton` (press twice or hold, keyboard included), `SubmitButton` (busy while its form sends), `ShareButton`.

## Phase 4: blocks and sections

Built only with `use`, with slots for content and English defaults for built-in texts. No data fetching and no business rules, as `AGENTS.md` asks.

- **Blocks** (`components/blocks.ts`): `PageHeader`, `FilterBar`, `FormSection`, `SettingsGroup`, `AuthCard`, `StatGrid`, `TableCard`, `PricingCard`.
- **Sections** (`components/sections.ts`): `Hero`, `FeatureGrid`, `PricingSection`, `TestimonialWall`, `FaqSection`, `CallToAction`, `LogoCloud`, `StatsBand`.

Each one works at 360 px wide, passes axe and has a showcase example.

## Phase 5: miliastry

`@miliastry/ui` on the released version: theme, its own blocks, and a first app that uses them. What it shows as missing goes back into Sillar UI.

## Order and releases

1 → 2 → 3 → 4 → 5, one release per phase from phase 1. Phases 3 and 4 need 1; phase 5 can start a theme earlier. All additions, so minor versions.

## Risks

- Moving to `use` touches many components; the contract test only compares frameworks with each other, so the snapshot of phase 1 must come first.
- The generator becomes public API: it has to keep working across versions.
- Blocks tend to grow options for one application. If a block needs one, it belongs in that application.

## To decide

- Frameworks miliastry will use: it sets what gets tried first.
- Generic blocks and sections in Sillar UI (recommended), or only in `@miliastry/ui`.
