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

To add your own, or to build on these, see [components of your own](docs/guide/5-your-own-components.md).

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

## Accessibility, motion and sound

- Every component passes axe on its own; every style passes AA contrast in light and dark.
- `<PreferencesPanel />` lets people pick theme, high contrast, minimal motion and sounds. Sounds are on by default, at medium volume. Every effect, sound and animation is [customizable](docs/guide/3-effects-and-sounds.md).
- On the server, `parse(cookieHeader)` and `attributes(prefs)` from `@sillarui/preferences` render `<html>` right the first time.

## Guides

| Guide | About |
|---|---|
| [Getting started](docs/guide/1-getting-started.md) | Installing, server rendering, accessibility |
| [Theming](docs/guide/2-theming.md) | Tokens, ready styles, theme files, accents |
| [Effects and sounds](docs/guide/3-effects-and-sounds.md) | Animations, sounds, windows, states |
| [Pieces and copies](docs/guide/4-pieces.md) | Arranging a component yourself, `sillarui add` |
| [Components of your own](docs/guide/5-your-own-components.md) | Extending and composing |
| [Languages and sessions](docs/guide/6-languages-and-sessions.md) | Built-in texts, `@sillarui/i18n`, `@sillarui/session` |
| [CLI](packages/cli/README.md) | `init`, `add`, `theme`, `styles` |

## Site

Live at <https://lehenna.github.io/sillarui/>. Documentation and theme builder: `apps/site` has the guides and a page for every component, and edits the theme while you look. Click a component to change its options and the variables it uses. It exports `theme.css`, `sillarui.theme.json` or the command that writes them:

```sh
npx @sillarui/cli theme sillarui.theme.json --out src/theme
```

`npx @sillarui/cli init` puts Sillar UI and a theme in a project, and `sillarui add` copies a component, a block or a section to change it; see [the CLI](packages/cli/README.md).

Run it with `pnpm build` and then `pnpm --filter @sillarui/site dev`.

## Another framework

`@sillarui/core` gives each component as a neutral tree (`resolve`) or as HTML (`html`), and `mountAll(element)` brings it to life. `import '@sillarui/core/auto'` does it for a whole page. A new adapter is about fifty lines; `tests/contract.test.mjs` shows how to check that it renders the same.

## Develop

Needs the Node in [.node-version](.node-version) and the pnpm in `packageManager` of [package.json](package.json).

```sh
pnpm install
pnpm check
```

## License

[MIT](LICENSE)
