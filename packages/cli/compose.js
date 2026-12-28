// Traduce una receta a un componente de React, Vue o Astro.
import { kebab } from '@sillarui/core';

const banner = 'Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el teclado, la accesibilidad y el sonido.';
const pad = (depth) => '  '.repeat(depth);
const isLiteral = (expression) => /^'[^']*'$/.test(expression);
/** Las etiquetas en minúscula son HTML, no piezas. */
const isPart = (tag) => /^[A-Z]/.test(tag);
/** En React algunos atributos de HTML se escriben de otra forma. */
const fields = { autocomplete: 'autoComplete', inputmode: 'inputMode' };
const renamed = { ...fields, class: 'className', for: 'htmlFor', tabindex: 'tabIndex', popovertarget: 'popoverTarget', inputmode: 'inputMode' };

/** Los nodos de un árbol que cumplen algo. */
const every = (node, match) => [...(match(node) ? [node] : []), ...(node.children ?? []).flatMap((child) => every(child, match))];

const imports = (recipe, from) => {
  const tags = [...new Set(every(recipe.tree, (node) => node.tag && isPart(node.tag)).map((node) => node.tag))].sort();
  return `import { ${tags.map((tag) => (recipe.aliases?.[tag] ? `${recipe.aliases[tag]} as ${tag}` : tag)).join(', ')} } from '${from}';`;
};

/** El índice solo se declara si algo lo pide. */
const indexed = (node) => node.key === 'at';
const loop = (node) => (indexed(node) ? `(${node.as}, at)` : node.as);

/** Las piezas solo cambian "class": lo demás lo reciben con su nombre. */
const reactName = (attribute, tag) => {
  if (attribute === 'class') return 'className';
  // Los campos heredan los atributos de React, que escribe estos en camello.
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

/** React y Astro comparten la sintaxis; cambian las claves y los huecos. */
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
    // Un solo elemento va tal cual; texto, huecos o varios necesitan un fragmento.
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
  // En React los huecos con nombre viajan en la prop "slots".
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
  // En Vue el aviso llega solo a la raíz y sube; en React hay que ponerlo donde hay navegador.
  const listen = (node) => (node.tag === recipe.events ? { ...node, attrs: { ...node.attrs, onSlChange: 'onSlChange' } } : node.children ? { ...node, children: node.children.map(listen) } : node);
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
    // Sin declararlo, un <Componente busy /> llegaría como texto vacío.
    return `${prop}: ${type === 'boolean' ? 'Boolean' : 'null'}`;
  });
  const script = `const { ${names.join(', ')} } = defineProps({ ${declared.join(', ')} });`;
  // Un hueco no es una prop: la condición pregunta por el hueco.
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

/** Las expresiones que escribe un árbol: de ahí se sabe qué props usa. */
const expressions = (tree) => every(tree, () => true).flatMap((node) => [node.text, node.when, node.each, node.key, ...Object.values(node.attrs ?? {})].filter(Boolean)).filter((value) => !isLiteral(value)).join('\n');
const mentions = (code, prop) => new RegExp(`(?<![\\w.'$-])${prop}(?![\\w'-]|\\s*:(?!:))`).test(code);
const quoted = (value) => `'${value.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;

/**
 * Las props de un block salen de su definición (nombres, tipos y valores), solo las
 * que su árbol usa; a eso se suman los huecos y el "id" del que cuelgan los demás.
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
  // La clase del block, para que sus estilos lo alcancen.
  const tree = { ...recipe.tree, attrs: { class: quoted(`sl-${kebab(name)}`), ...recipe.tree.attrs } };
  return { tree, props, slots, defaults: values };
}

const targets = { react, vue: vueFile, astro };

/** "defaults": solo para blocks y sections, que toman sus props de la definición. */
export const compose = (name, recipe, framework, defaults) => targets[framework](name, defaults ? described(name, recipe, defaults) : recipe);
