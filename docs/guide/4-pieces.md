# Pieces and copies

Components made of several items work from props and are built from pieces you can also arrange yourself. The pieces bring keyboard, focus, accessibility and sounds; what goes inside them is yours. Navigation bars share `NavLink`, `IconLink` and the menu pieces.

The page of each component lists its pieces.

Charts have none, since their shapes are computed from the data. Blocks and sections are compositions of these pieces: `add` copies each as a component of your framework.

```jsx
<TabsRoot variant="pills">
  <TabsList label="Project">
    <TabsTrigger value="files" selected icon="file" count={3}>Files</TabsTrigger>
    <TabsTrigger value="team" tooltip="Who has access">Team</TabsTrigger>
  </TabsList>
  <TabsContent value="files" selected>…</TabsContent>
  <TabsContent value="team">…</TabsContent>
</TabsRoot>
```

`value` joins a trigger with its content, and `selected` says which one the server shows. `DialogContent` takes `side` to be a drawer or a sheet.

## Copy a component

You do not need this to use a component. To change how one is put together, copy it into your application:

```sh
npx sillarui add tabs dialog select table
```

The files land in `components/ui` (or `src/components/ui`), in your framework, built from the pieces. Import them from there instead of from the package. They are yours: updates reach the pieces, not your copy.

## A library of your own on top

A brand can have its own package that is Sillar UI plus its theme and the components it changes:

```js
// my-ui/index.js
export * from '@sillarui/react';
export { Tabs } from './components/tabs.jsx'; // an explicit export wins over the one above
```

Ship its theme as CSS with the [theme files](2-theming.md#theme-files). Declare `@sillarui/*` as peer dependencies. The [build plugin](../../packages/cli/README.md#only-the-styles-you-use) reads what the application imports from your package, so unused styles are still left out.
