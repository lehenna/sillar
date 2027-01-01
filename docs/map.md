# Map

Where things are. Rules: [AGENTS.md](../AGENTS.md) and [standards.md](standards.md).

Component library for React, Vue and Astro: components are defined once in `@sillarui/core` and translated into each
framework. TypeScript, pnpm workspaces, Node test runner with axe-core and jsdom.

## Tree

```text
packages/
  core/src/              source of truth
    components/          markup per category, via define()
    behaviors/           DOM behaviors, via register(); catalog.ts is generated
    messages.ts          built-in English texts
  styles/                parts/<category>.css, themes/, styles.css
  tokens/tokens.css      design tokens (--sl-*)
  react/ vue/ astro/     framework packages; component files are generated
  cli/                   add, init, styles and recipes; classes.js is generated
  preferences/ i18n/ session/ config/   shared plumbing
apps/site/               documentation and demo website (Astro)
examples/showcase/       example app, built by the check
scripts/                 generate, catalog, component-classes, release
tests/                   *.test.mjs: rules, contrast, contract, generate…
docs/                    ui-rules, guide/ (rendered by the site), releasing, plan-*
```

## I want to… → touch

| Change | Touch |
|---|---|
| Add a component | `packages/core/src/components/<category>.ts` → `packages/styles/parts/<category>.css` (`.sl-<kebab>`) |
| Add or fix a behavior | `packages/core/src/behaviors/<module>.ts`, named in `data-sl` |
| Change a built-in text | `packages/core/src/messages.ts` |
| Document a new prop or event | `apps/site/src/lib/props.mjs`, `apps/site/src/lib/events.mjs` |
| Change tokens or add a theme | `packages/tokens/tokens.css`, `packages/styles/themes/` |
| Add a guide page | `docs/guide/<n>-<name>.md` |
| Change the release | `scripts/release.mjs`, `.github/workflows/release.yml`, `docs/releasing.md` |

## Commands

```sh
pnpm install
pnpm generate   # build core, then regenerate framework files
pnpm check      # build, stale-file check, tests (the gate)
node scripts/release.mjs --dry-run
```

## Gotchas

- Generated files are committed: change `core` and run `pnpm generate`; `pnpm check` fails if they are stale.
- `tests/rules.test.mjs` rejects native controls and `title` tooltips.
- A push to `main` deploys the website; a `v*` tag publishes to npm.

## Standards and releases

`scripts/check-standards.mjs` (configured in `scripts/standards.json`) enforces [standards.md](standards.md): run by
`.github/workflows/standards.yml` and the `.githooks/commit-msg` hook. Publishing: [releasing.md](releasing.md).
