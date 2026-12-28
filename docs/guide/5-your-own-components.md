# Components of your own

Put them in one module of your application.

## Extend one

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

## Compose several

`use(component, props, content)` nests one inside another, with its class and behavior. Content is the default slot, or an object by slot name. A `slot()` inside it forwards what the person using yours writes.

```ts
import { Button, Card, define, h, slot, use } from '@sillarui/core';

export const Invite = define('Invite', { title: '' }, (p) =>
  use(Card, {}, { header: h('h2', {}, p.title), default: slot(), footer: use(Button, { variant: 'accent' }, 'Invite') }));
```

Give nested components that take an `id` one of their own, derived from yours.

## Add behavior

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

## Use them in a framework

```sh
npx sillarui generate src/components.ts --out src/ui --react
```

[`@sillarui/cli`](../../packages/cli/README.md) writes the React, Vue and Astro files, and `sillarui audit` checks the interface rules. Style each one as `.sl-<kebab-name>`.

## Pages without JavaScript in React

Import from `@sillarui/react/static` in server components that need no behavior:

```tsx
import { Card, Hero } from '@sillarui/react/static';
```

It holds only the components that never need the browser, so nothing is downloaded for them. Importing anything from `@sillarui/react` in a server component makes Next send the client code of the library, used or not. A component with an interactive option, such as `Alert` or `TableCard`, comes from `@sillarui/react`.

By hand, the same pieces are `create` and `createStatic` in React and Vue, and `render` from `@sillarui/astro/render` in Astro.
