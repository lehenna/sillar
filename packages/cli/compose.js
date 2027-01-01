// Translates a recipe into a React, Vue or Astro component.
import { kebab } from '@sillarui/core';

const banner = 'Yours: change it as you like. Sillar UI pieces handle keyboard, accessibility and sound.';
const pad = (depth) => '  '.repeat(depth);
const isLiteral = (expression) => /^'[^']*'$/.test(expression);
/** Lowercase tags are HTML, not pieces. */
const isPart = (tag) => /^[A-Z]/.test(tag);
/** In React some HTML attributes are written differently. */
const fields = { autocomplete: 'autoComplete', inputmode: 'inputMode' };
const renamed = { ...fields, class: 'className', for: 'htmlFor', tabindex: 'tabIndex', popovertarget: 'popoverTarget', inputmode: 'inputMode' };

/** The nodes of a tree that match something. */
const every = (node, match) => [...(match(node) ? [node] : []), ...(node.children ?? []).flatMap((child) => every(child, match))];

const imports = (recipe, from) => {
  const tags = [...new Set(every(recipe.tree, (node) => node.tag && isPart(node.tag)).map((node) => node.tag))].sort();
  return `import { ${tags.map((tag) => (recipe.aliases?.[tag] ? `${recipe.aliases[tag]} as ${tag}` : tag)).join(', ')} } from '${from}';`;
};

/** The index is only declared if something asks for it. */
const indexed = (node) => node.key === 'at';
const loop = (node) => (indexed(node) ? `(${node.as}, at)` : node.as);

/** Pieces only change "class": the rest they receive under its name. */
const reactName = (attribute, tag) => {
  if (attribute === 'class') return 'className';
  // Fields inherit React's attributes, which writes these in camelCase.
  if (isPart(tag)) return fields[attribute] ?? attribute;
  return renamed[attribute] ?? attribute;
};

const jsxAttr = (attribute, expression, target, tag = '') => {
  const name = target === 'react' ? reactName(attribute, tag) : attribute;
  if (isLiteral(expression)) return `${name}="${expression.slice(1, -1)}"`;
  return expression === 'true' ? name : `${name}={${expression}}`;
};

const open = (tag, attrs, children, depth) => {
  const head = `${pad(depth)}<${[tag, ...attrs].join(' ')}`;
  if (!children.length) return `${head} />`;
  return `${head}>\n${children.join('\n')}\n${pad(depth)}</${tag}>`;
};

/** React and Astro share the syntax; keys and slots differ. */
function jsx(node, depth, target, { key, spread } = {}) {
  const react = target === 'react';
  const each = (list) => list.map((child) => jsx(child, depth + 1, target)).filter(Boolean);
  if (node.text) return `${pad(depth)}{${node.text}}`;
  if (node.slot) return `${pad(depth)}${react ? '{children}' : '<slot />'}`;
  if (node.named) return `${pad(depth)}${react ? `{${node.named}}` : `<slot name="${node.named}" />`}`;
  if (node.forward) return react ? '' : `${pad(depth)}<Fragment slot="${node.forward}"><slot name="${node.forward}" /></Fragment>`;
  if (node.into) return react ? '' : open('Fragment', [`slot="${node.into}"`], each(node.children), depth);
  if (node.when) {
    const [only, ...rest] = node.children;
    // A single element goes as is; text, slots or several need a fragment.
    const inside = !rest.length && only.tag ? jsx(only, depth + 1, target, { key }) : `${pad(depth + 1)}<${key ? `Fragment ${jsxAttr('key', key)}` : ''}>\n${node.children.map((child) => jsx(child, depth + 2, target)).join('\n')}\n${pad(depth + 1)}</${key ? 'Fragment' : ''}>`;
    return `${pad(depth)}{${node.when} && (\n${inside}\n${pad(depth)})}`;
  }
  if (node.each) {
    const [first, ...rest] = node.children;
    const inside = !rest.length && first.tag
      ? jsx(first, depth + 2, target, { key: react ? node.key : undefined })
      : open('Fragment', react ? [jsxAttr('key', node.key)] : [], node.children.map((child) => jsx(child, depth + 3, target)), depth + 2);
    return `${pad(depth)}{\n${pad(depth + 1)}${node.each}.map(${indexed(node) ? loop(node) : `(${node.as})`} => (\n${inside}\n${pad(depth + 1)}))\n${pad(depth)}}`;
  }
  const attrs = [...(key ? [jsxAttr('key', key)] : []), ...Object.entries(node.attrs).map(([name, value]) => jsxAttr(name, value, target, node.tag))];
  if (spread) attrs.push('{...props}');
  // In React named slots travel in the "slots" prop.
  const slots = react ? node.children.filter((child) => child.into || child.forward) : [];
  if (slots.length) {
    const entries = slots.map((child) => {
      if (child.forward) return child.forward;
      return `${child.into}: (\n${pad(depth + 2)}<>\n${child.children.map((grand) => jsx(grand, depth + 3, target)).join('\n')}\n${pad(depth + 2)}</>\n${pad(depth + 1)})`;
    });
    attrs.push(`slots={{ ${entries.join(', ')} }}`);
  }
  return open(node.tag, attrs, each(node.children), depth);
}

function vue(node, depth, extra = []) {
  const each = (list, at = depth + 1) => list.map((child) => vue(child, at)).filter(Boolean);
  if (node.text) return `${pad(depth)}{{ ${node.text} }}`;
  if (node.slot) return `${pad(depth)}<slot />`;
  if (node.named) return `${pad(depth)}<slot name="${node.named}" />`;
  if (node.forward) return open('template', [`v-if="$slots.${node.forward}"`, `#${node.forward}`], [`${pad(depth + 1)}<slot name="${node.forward}" />`], depth);
  if (node.into) return open('template', [`#${node.into}`], each(node.children), depth);
  if (node.when) {
    const [only, ...rest] = node.children;
    if (!rest.length && only.tag) return vue(only, depth, [...extra, `v-if="${node.when}"`]);
    return open('template', [...extra, `v-if="${node.when}"`], each(node.children), depth);
  }
  if (node.each) {
    const directive = `v-for="${loop(node)} in ${node.each}"`;
    const [first, ...rest] = node.children;
    if (!rest.length && first.tag) return vue(first, depth, [directive, `:key="${node.key}"`]);
    return open('template', [directive, `:key="${node.key}"`], each(node.children), depth);
  }
  const attrs = Object.entries(node.attrs).map(([name, value]) => {
    if (isLiteral(value)) return `${name}="${value.slice(1, -1)}"`;
    return value === 'true' ? name : `:${name}="${value}"`;
  });
  return open(node.tag, [...extra, ...attrs], each(node.children), depth);
}

function react(name, recipe) {
  const root = recipe.tree.tag;
  // In Vue the event reaches only the root and bubbles; in React it must go where there is a browser.
  const listen = (node) => {
    if (node.tag === recipe.events) return { ...node, attrs: { ...node.attrs, onSlChange: 'onSlChange' } };
    if (!node.children) return node;
    return { ...node, children: node.children.map(listen) };
  };
  const declared = { ...recipe.props, ...(recipe.events && { onSlChange: '(event: CustomEvent) => void' }) };
  const props = Object.keys(declared);
  const uses = (match) => every(recipe.tree, match).length > 0;
  const fragment = uses((node) => node.each && (node.children.length > 1 || !node.children[0].tag));
  const children = uses((node) => node.slot) && !props.includes('children');
  const reactTypes = ['ComponentProps', ...(Object.values(declared).some((type) => type.includes('ReactNode')) ? ['ReactNode'] : [])];
  const base = isPart(root) ? `typeof ${root}` : `'${root}'`;
  const omitted = props.map((prop) => `'${prop}'`).join(' | ') || 'never';
  const own = props.map((prop) => `${prop}?: ${declared[prop]}`).join('; ');
  const types = [recipe.types, `type ${name}Props = Omit<ComponentProps<${base}>, ${omitted}> & { ${own} };`].filter(Boolean).join('\n');
  const given = props.map((prop) => {
    const value = recipe.defaults?.[prop] ?? (declared[prop].endsWith('[]') ? '[]' : undefined);
    return value === undefined ? prop : `${prop} = ${value}`;
  });
  return `// ${banner}
import type { ${reactTypes.join(', ')} } from 'react';
${fragment ? "import { Fragment } from 'react';\n" : ''}${imports(recipe, '@sillarui/react')}

${types}

export function ${name}({ ${[...given, ...(children ? ['children'] : []), '...props'].join(', ')} }: ${name}Props) {
  return (
${jsx(listen(recipe.tree), 2, 'react', { spread: true })}
  );
}
`;
}

const vueTypes = { number: 'Number', boolean: 'Boolean', string: 'String' };

function vueFile(name, recipe) {
  const names = Object.keys(recipe.props).filter((prop) => !recipe.slots?.includes(prop));
  const declared = names.map((prop) => {
    const type = recipe.props[prop];
    const fallback = recipe.defaults?.[prop];
    if (type.endsWith('[]')) return `${prop}: { type: Array, default: () => [] }`;
    if (fallback !== undefined) return `${prop}: { ${vueTypes[type] ? `type: ${vueTypes[type]}, ` : ''}default: ${fallback.startsWith('{') ? `() => (${fallback})` : fallback} }`;
    // Without declaring it, a <Component busy /> would arrive as empty text.
    return `${prop}: ${type === 'boolean' ? 'Boolean' : 'null'}`;
  });
  const script = `const { ${names.join(', ')} } = defineProps({ ${declared.join(', ')} });`;
  // A slot is not a prop: the condition asks about the slot.
  const template = (recipe.slots ?? []).reduce((out, slot) => out.replaceAll(`v-if="${slot}"`, `v-if="$slots.${slot}"`), vue(recipe.tree, 1));
  return `<!-- ${banner} -->
<script setup>
${imports(recipe, '@sillarui/vue')}

${declared.length ? script : ''}
</script>

<template>
${template}
</template>
`;
}

function astro(name, recipe) {
  const props = Object.keys(recipe.props).filter((prop) => !recipe.slots?.includes(prop));
  const given = props.map((prop) => {
    const value = recipe.defaults?.[prop] ?? (recipe.props[prop].endsWith('[]') ? '[]' : undefined);
    return value === undefined ? prop : `${prop} = ${value}`;
  });
  const template = (recipe.slots ?? []).reduce((out, slot) => out.replaceAll(`{${slot} && (`, `{Astro.slots.has('${slot}') && (`), jsx(recipe.tree, 0, 'astro', { spread: true }));
  return `---
// ${banner}
${imports(recipe, '@sillarui/astro')}

const { ${[...given, '...props'].join(', ')} } = Astro.props;
---

${template}
`;
}

/** The expressions a tree writes: that tells which props it uses. */
const expressions = (tree) => every(tree, () => true).flatMap((node) => [node.text, node.when, node.each, node.key, ...Object.values(node.attrs ?? {})].filter(Boolean)).filter((value) => !isLiteral(value)).join('\n');
const mentions = (code, prop) => new RegExp(`(?<![\\w.'$-])${prop}(?![\\w'-]|\\s*:(?!:))`).test(code);
const quoted = (value) => `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;

/**
 * A block's props come from its definition (names, types and values), only those
 * its tree uses; to that are added the slots and the "id" the others hang from.
 */
function described(name, recipe, defaults) {
  const code = expressions(recipe.tree);
  const slots = [...new Set(every(recipe.tree, (node) => node.named || node.forward).map((node) => node.named ?? node.forward))];
  const props = {};
  const values = {};
  for (const [prop, value] of Object.entries(defaults)) {
    if (!mentions(code, prop)) continue;
    if (Array.isArray(value)) props[prop] = `${recipe.types?.[prop] ?? 'string'}[]`;
    else if (typeof value === 'object') Object.assign(props, { [prop]: 'Record<string, string>' }), (values[prop] = '{}');
    else props[prop] = typeof value;
    if (typeof value === 'string' && value !== '') values[prop] = quoted(value);
    if ((typeof value === 'number' && value !== 0) || value === true) values[prop] = String(value);
  }
  if (mentions(code, 'id')) Object.assign(props, { id: 'string' }), (values.id = quoted(kebab(name)));
  for (const slot of slots) props[slot] = 'ReactNode';
  // The block's class, so its styles reach it.
  const tree = { ...recipe.tree, attrs: { class: quoted(`sl-${kebab(name)}`), ...recipe.tree.attrs } };
  return { tree, props, slots, defaults: values };
}

const targets = { react, vue: vueFile, astro };

/** "defaults": only for blocks and sections, which take their props from the definition. */
export const compose = (name, recipe, framework, defaults) => targets[framework](name, defaults ? described(name, recipe, defaults) : recipe);
