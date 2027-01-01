# Rules for working on Sillar UI

Sillar UI is the component library shared by several projects, for React, Vue and Astro. These rules apply to every change, by a person or an agent.

Read [docs/standards.md](docs/standards.md) (shared base: code, architecture, design, experience, git and how
Claude's agents work) and [docs/map.md](docs/map.md) (where things are). This file holds what is particular to this
project and **wins over the base**.

## UI and UX

Every component follows [docs/ui-rules.md](docs/ui-rules.md). `tests/rules.test.mjs` and `tests/contrast.test.mjs` check what a machine can.

## What gets in

- Be generous: a component is welcome even if no project uses it yet.
- Primitives and patterns, not screens: no business rules, no texts of a product, no data fetching.

## Code

### Library design

- **Open/closed:** add a component or a behavior without editing lists. The registry, the framework files and the tests find it on their own.
- **Liskov substitution:** a component accepts what the element it renders accepts.
- **Interface segregation:** small props; no option that only one application needs.
- **Dependency inversion:** framework packages depend on `core`; `core` depends only on `preferences`, which depends on nothing.

### Reuse, never duplicate

- Markup is defined once, in `packages/core/src/components`.
- Behavior is written once, in `packages/core/src/behaviors`, against the DOM.
- Styles are written once, in `packages/styles/parts`.
- A framework package only translates the node tree. Its component files are generated: never edit them by hand.

### Customization

- Colors, spacing and shapes come from tokens (`--sl-*`) or from the variables of the piece (`--sl-button-*`). Components take no fixed theme color.
- Styles stay inside `@layer sillarui.*`, so the application always wins.
- Every component accepts a class.
- Every built-in text is a prop with an English default, added to `packages/core/src/messages.ts`.

### Behaviors

- A behavior enhances markup that already works without it, as far as possible.
- It returns what undoes it: listeners, timers and observers.
- It reports with `sl-*` events.
- Animations respect `prefers-reduced-motion`.

### Language

Identifiers, comments, documentation and interface texts are in English. Comments explain why, not what.

## Adding a component

1. `define()` it, with an example, in the module of its category.
2. Style `.sl-<kebab-name>` in the matching file of `packages/styles/parts`.
3. If it moves, `register` a behavior and name it in `data-sl`. Without one it stays server-only.
4. A new prop name is described in `apps/site/src/lib/props.mjs`; a new event, in `events.mjs`.
5. `pnpm check`.

## Theme

- **Concept:** the ashlar (*sillar*): one well-cut block that others build with. The library is the foundation, not the
  building.
- **Motif:** courses of blocks and their joints.
- **Palette:** teal accent and saffron primary by default (`packages/tokens/tokens.css`), light and dark plus high
  contrast. Projects restyle it with their own theme (`packages/styles/themes`).
- The library stays neutral: a product's identity lives in its theme, never in a component.
- A theme never changes the wording of errors, confirmations or security messages.

## Differences from the base

- Built-in texts are props with English defaults, not translation keys.
- Effects and sounds are on by default at **medium** volume.

## Before committing

```sh
node scripts/check-standards.mjs   # shared rules: commits, versions, language, styling, lint
pnpm check   # generates, builds every package and the showcase, then tests
```
