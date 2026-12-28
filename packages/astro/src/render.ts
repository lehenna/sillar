import { renderToString, resolve, slotNames, type Component, type Slots } from '@sillarui/core';

export type PropsOf<C> = C extends Component<infer P> ? Partial<P> & Record<string, unknown> : never;

interface AstroSlots {
  has(name: string): boolean;
  render(name: string): Promise<string>;
}

export async function render<P extends object>(component: Component<P>, props: Record<string, unknown>, slots: AstroSlots) {
  const tree = resolve(component, props, `sl-${crypto.randomUUID().slice(0, 8)}`);
  const content: Slots = {};
  for (const name of slotNames(tree)) if (slots.has(name)) content[name] = (await slots.render(name)).trim();
  return renderToString(tree, content);
}
