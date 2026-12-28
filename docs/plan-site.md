# Plan: Sillar UI site, theme builder and CLI

Status: phases 1 to 5 are implemented, and the site is also the documentation (guides from `docs/guide`, a page for every component). Phase 0 (release) and phase 6 are pending. `add` copies components, blocks and sections.

## Goal

A page where someone browses every component, changes the theme and the options of a component while looking at it, and takes the result to a project with one command.

## Layout

```
┌──────────┬──────────────────────────────────┬──────────────┐
│ Sections │ Previews of one section          │ Configurator │
│ icon +   │ click a piece to select it       │ tabs         │
│ name     │                                  │              │
└──────────┴──────────────────────────────────┴──────────────┘
```

On small screens the two sides become drawers.

## Decisions

- **Where:** `apps/site` in this repository, built with Astro and `@sillarui/astro`. It uses only Sillar UI; what is missing (an app shell, for one) is added to the library.
- **Speed:** one static page per section, and `content-visibility: auto` on each preview, so the browser only lays out and paints what is on screen. No virtual list: search, links and server HTML keep working.
- **One source for a theme:** `sillarui.theme.json`. The site edits it, the CLI compiles it.

```json
{
  "tokens": { "light": { "color-accent": "#0c7c6a" }, "dark": {}, "shape": { "radius": "1rem" } },
  "components": { "button": { "vars": { "button-height": "3rem" }, "defaults": { "variant": "accent" } } },
  "options": { "sounds": false, "motion": "full" }
}
```

It compiles to `theme.css` (tokens and component variables) and, only when there are `defaults`, a module that uses `extend`.

## UX rules

[ui-rules.md](ui-rules.md), with the settings view of OsuTourney as the reference.

- Configurator tabs, as icons with a name for screen readers: color, shape, type, motion and sound, selected component.
- One way to move between tabs: not steps and tabs for the same sections at once.
- Swatches, sliders, segmented controls and option cards before fields and selects.
- Changes apply at once, with undo and reset. No save button.
- AA contrast is checked while a color is chosen.
- One export bar, which appears once something changed.

## What has to exist first

The site can only offer what the library can describe.

| Missing | Needed for |
|---|---|
| Allowed values of each option (the variants of `Button`, the tones of `Badge`) | Controls of a component |
| The CSS variables of each component, listed; many measures are still fixed values | Controls of a component |
| Theme format, validator and compiler | Export and CLI |
| Release 1.2.0 on npm | Installing from the command |

Values of options are declared next to each component and checked by a test. Variables are not listed: the site reads them from the styles that reach the component, so there is nothing to keep by hand.

## CLI

Sillar UI stays a dependency, so projects keep receiving fixes. Code is copied only when asked.

| Command | Does |
|---|---|
| `sillarui init` | Installs the packages of your framework, writes the theme and imports it |
| `sillarui theme apply <file or code>` | Compiles a theme into the project |
| `sillarui add <name>` | Copies a component, a block or a section in your framework |
| `sillarui generate`, `sillarui audit` | Already there |

The site gives the theme as a file, or as a code inside the command. Nothing is stored on a server, and the address of the page carries the theme, so it can be shared.

## Phases

| Phase | Result |
|---|---|
| 0 | Merge the current branch and publish 1.2.0 |
| 1 | Descriptions of options and variables, theme format and compiler |
| 2 | Site shell: sections, previews, search |
| 3 | General configurator and export |
| 4 | Selecting a component and configuring it |
| 5 | `init`, `theme apply`, `add` |
| 6 | Landing page and deployment |

Phases 1 to 3 already give a usable theme builder. Phase 4 starts with the most used components and grows from there.

## To decide

- `add` copies only blocks (recommended), or any component.
- Where the site is published.
