# Sillar UI

A component library for React, Vue and Astro: 415 components defined once, with the same markup, styles and behavior everywhere, and customized per application.

| Package | What it has | Depends on |
|---|---|---|
| `@sillarui/tokens` | CSS variables: light, dark, high contrast and accents | |
| `@sillarui/preferences` | Theme, contrast, motion and sound, readable on the server | |
| `@sillarui/i18n` | Typed translations, plurals and locale detection | |
| `@sillarui/session` | Signed cookie sessions and same-origin check | |
| `@sillarui/styles` | Styles, animations and style presets | tokens |
| `@sillarui/core` | Components, behaviors, theme, seasons, formats, clipboard. No framework | preferences |
| `@sillarui/react` | React 18 or later | core, styles |
| `@sillarui/vue` | Vue 3.5 or later | core, styles |
| `@sillarui/astro` | Astro 5 or later, without a UI framework | core, styles |
| `@sillarui/cli` | Framework files and checks for your own components | core |
| `@sillarui/config` | TypeScript configuration | |

Every package is published to npm with the same version; see [releasing](docs/releasing.md).

## Components

| Category | Components |
|---|---|
| Layout (16) | AspectRatio, Center, Cluster, Container, Divider, Frame, Grid, Header, Masonry, ScrollArea, Section, SidebarLayout, Spacer, Split, Stack, Toolbar |
| Typography (15) | Blockquote, Code, GradientText, Heading, Kbd, Kicker, Lead, Link, Mark, OutlineText, Prose, ShimmerText, Signature, Text, VisuallyHidden |
| Actions (10) | BackToTop, Button, ButtonGroup, Chip, CopyButton, Fab, IconButton, SkipLink, SplitButton, ThemeToggle |
| Forms (36) | CharCounter, Checkbox, CheckboxGroup, ChoiceCards, ColorInput, Combobox, DateInput, DateTimeInput, EmailInput, ErrorMessage, Field, Fieldset, FileDrop, FileInput, Form, Hint, Input, InputGroup, Label, NumberStepper, PasswordInput, PhoneInput, PinInput, PreferencesPanel, Radio, RadioGroup, Rating, SearchInput, Segmented, Select, Slider, Switch, TagsInput, Textarea, TimeInput, UrlInput |
| Data (31) | Avatar, AvatarStack, Badge, Calendar, Card, Clock, Comparison, Countdown, DescriptionList, Door, Empty, FeatureCard, Figure, Gallery, List, ListRow, Meter, Price, Progress, ProgressRing, ProjectCard, SettingRow, Skeleton, Stat, StatusDot, Steps, Table, Tag, Testimonial, Timeline, Tree |
| Feedback (19) | Alert, Banner, CommandPalette, ConfirmDialog, ContextMenu, Dialog, DialogTrigger, Drawer, DropdownMenu, HoverCard, LoadingBar, LoadingDots, Popover, ScrollProgress, Sheet, Spinner, SuccessMark, Toaster, Tooltip |
| Navigation (12) | Accordion, Breadcrumbs, CodeTabs, Collapsible, Dock, Footer, NavPills, Navbar, Pagination, SideNav, TableOfContents, Tabs |
| Effects (27) | Arches, Aurora, BorderBeam, BrowserFrame, Carousel, CodeBox, Confetti, CountUp, CustomCursor, DotsBackground, Float, Glow, Grain, GridBackground, Magnetic, Marquee, Parallax, PhoneFrame, Pop, Reveal, Ripple, Rise, SeasonAtmosphere, Spotlight, Terminal, Tilt, Typewriter |
| Compound buttons (15) | BackButton, CloseButton, ConfirmButton, CountButton, DownloadButton, ExternalButton, FavoriteButton, FormActions, FullscreenButton, PrintButton, SaveBar, ShareButton, SubmitButton, ToggleButton, ToggleGroup |
| Blocks (18) | ActivityFeed, AppShell, ArticleCard, AuthCard, Checklist, ContactForm, DangerZone, FilterBar, FormSection, LoginForm, MediaCard, PageHeader, ProfileHeader, SettingsGroup, StatGrid, SubscribeForm, TableCard, UserCard |
| Sections (16) | BlogSection, CallToAction, ContactSection, FaqSection, FeatureGrid, FeatureSplit, GallerySection, Hero, LogoCloud, NewsletterSection, PricingSection, StatsBand, StepsSection, TeamSection, TestimonialWall, TimelineSection |

To add your own, or to build on these, see [components of your own](docs/customize.md#components-of-your-own).

`examples/showcase` renders all of them, with a style and theme switcher.

## Use

```tsx
import { Button, Tabs, useTheme } from '@sillarui/react';
import '@sillarui/styles/styles.css';

<Button variant="accent" busy={saving}>Save</Button>
```

```vue
<script setup>
import { Button, Input } from '@sillarui/vue';
import '@sillarui/styles/styles.css';
</script>

<template>
  <Input label="Name" v-model="name" />
  <Button busy>Save</Button>
</template>
```

```astro
---
import { Button, ThemeScript } from '@sillarui/astro';
import '@sillarui/styles/styles.css';
---
<ThemeScript />
<Button href="/docs">Docs</Button>
```

- Named slots: `slots={{ menu: <a>Edit</a> }}` in React, `<template #menu>` in Vue, `<a slot="menu">` in Astro.
- Events: components report with `sl-*` events. Use `onSlChange` in React, `@sl-change` in Vue, `addEventListener` elsewhere.
- Dialogs and toasts: `openDialog(id)` and `toast(text, { tone })` from `@sillarui/core`, with a `<Toaster />` on the page.

## Server first

Components are HTML from the server. In React server components, one that has behavior only asks for its client half when that use needs it. For pages without JavaScript, import from `@sillarui/react/static`. Only those with behavior (102 of 415) ship client code; in React they are the `'use client'` half of the package. Put `<Feedback />` once in the layout for ripple and sounds.

There are no unstyleable native controls: selects, dates, times, colors, meters, tooltips and validation messages are Sillar UI's own. Forms still submit natively.

## Only what you use

Behaviors load when a page has something that needs them, and in React each component is its own client file. The full stylesheet is 26 KB compressed; [`sillarui styles`](packages/cli/README.md) writes one with only the rules of the components you import.

## Accessibility, motion and sound

- Every component passes axe on its own; every style passes AA contrast in light and dark.
- `<PreferencesPanel />` lets people pick theme, high contrast, minimal motion and sounds. Sounds are on by default, at low volume. Every effect, sound and animation is [customizable](docs/customize.md).
- On the server, `parse(cookieHeader)` and `attributes(prefs)` from `@sillarui/preferences` render `<html>` right the first time.

## Accents

`data-accent="violet"` (teal, blue, violet, rose, amber, lime, sky) on any container recolors what is inside.

## Languages

Built-in texts come in English and Spanish: pass `locale="es"` to a component, call `setLocale('es')` in a one-language app, or add more with `addMessages`. For your own texts:

```ts
import { createI18n, matchLocale, acceptedLocales } from '@sillarui/i18n';
const locale = matchLocale(['en', 'es'], 'en', ...acceptedLocales(request.headers.get('accept-language') ?? ''));
const { t } = createI18n({ en, es }, locale, 'en');
```

## Sessions

```ts
import { createSessions, sameOrigin } from '@sillarui/session';
const sessions = createSessions<{ userId: string }>({ secrets: [process.env.SESSION_SECRET!] });
const cookie = await sessions.create({ userId });        // Set-Cookie
const session = await sessions.read(request.headers.get('cookie'));
```

Data is signed, not encrypted: never put secrets in it. To end sessions early, pass `revoked`.

## Customize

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

## Theme builder

Live at <https://lehenna.github.io/sillarui/>. `apps/site` shows every component by section and edits the theme while you look. Click a component to change its options and the variables it uses. It exports `theme.css`, `sillarui.theme.json` or the command that writes them:

```sh
npx @sillarui/cli theme sillarui.theme.json --out src/theme
```

`npx @sillarui/cli init` puts Sillar UI and a theme in a project, and `sillarui add` copies a block to change it; see [the CLI](packages/cli/README.md).

Run it with `pnpm build` and then `pnpm --filter @sillarui/site dev`.

## Another framework

`@sillarui/core` gives each component as a neutral tree (`resolve`) or as HTML (`html`), and `mountAll(element)` brings it to life. `import '@sillarui/core/auto'` does it for a whole page. A new adapter is about fifty lines; `tests/contract.test.mjs` shows how to check that it renders the same.

## Develop

Needs Node 22.12 or later and pnpm 10.

```sh
pnpm install
pnpm check
```

## License

[MIT](LICENSE)
