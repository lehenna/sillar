# Rules for working on Sillar UI

Sillar UI is the component library shared by several projects, for React, Vue and Astro. These rules apply to every change, by a person or an agent.

## UI and UX

Every component follows [docs/ui-rules.md](docs/ui-rules.md). `tests/rules.test.mjs` and `tests/contrast.test.mjs` check what a machine can.

## What gets in

- Be generous: a component is welcome even if no project uses it yet.
- Primitives and patterns, not screens: no business rules, no texts of a product, no data fetching.

## Code

### SOLID, always

- **Single responsibility:** one reason to change per file and package.
- **Open/closed:** add a component or a behavior without editing lists. The registry, the framework files and the tests find it on their own.
- **Liskov substitution:** a component accepts what the element it renders accepts.
- **Interface segregation:** small props; no option that only one application needs.
- **Dependency inversion:** framework packages depend on `core`; `core` depends only on `preferences`, which depends on nothing.

### Reuse, never duplicate

- Markup is defined once, in `packages/core/src/components`.
- Behavior is written once, in `packages/core/src/behaviors`, against the DOM.
- Styles are written once, in `packages/styles/parts`.
- A framework package only translates the node tree. Its component files are generated: never edit them by hand.

### Early returns and negated guards

Check what is wrong first, return, and leave the main path unindented. No `else` after `return`, no nested `if` when two guards do, no chained ternaries.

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

Identifiers, documentation and interface texts are in English. Code comments are in Spanish and explain why, not what.

## Adding a component

1. `define()` it, with an example, in the module of its category.
2. Style `.sl-<kebab-name>` in the matching file of `packages/styles/parts`.
3. If it moves, `register` a behavior and name it in `data-sl`. Without one it stays server-only.
4. A new prop name is described in `apps/site/src/lib/props.mjs`; a new event, in `events.mjs`.
5. `pnpm check`.

## Commits

`type(scope): short description`, imperative, lowercase, in English: `feat`, `add`, `fix`, `refactor`, `delete`, `docs`, `test`, `chore`.

- One logical change per commit.
- A new version is committed as `chore(release): new version <version>`.
- No `Co-Authored-By` lines and no session or tool links.
- Author and committer are the person who owns the change, never a tool or an agent.

## Before committing

```sh
pnpm check   # generates, builds every package and the showcase, then tests
```
