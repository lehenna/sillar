// El código de uso de cada componente, escrito a partir de su ejemplo.
const name = /^[A-Za-z_$][\w$]*$/;
const quoted = (text) => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n')}'`;

/** Un valor como se escribe en JavaScript; lo largo se parte en líneas. */
export function literal(value, depth = 0) {
  if (typeof value === 'string') return quoted(value);
  if (value === null || typeof value !== 'object') return String(value);
  const list = Array.isArray(value);
  const entries = list
    ? value.map((item) => literal(item, depth + 1))
    : Object.entries(value).map(([key, item]) => `${name.test(key) ? key : quoted(key)}: ${literal(item, depth + 1)}`);
  if (!entries.length) return list ? '[]' : '{}';
  const [open, close] = list ? ['[', ']'] : ['{ ', ' }'];
  const inline = `${open}${entries.join(', ')}${close}`;
  if (inline.length <= 72 && !inline.includes('\n')) return inline;
  const pad = '  '.repeat(depth + 1);
  return `${open.trim()}\n${entries.map((entry) => `${pad}${entry}`).join(',\n')},\n${'  '.repeat(depth)}${close.trim()}`;
}

/** Los textos van como atributo; el resto, con su nombre en el código. */
const plain = (value) => typeof value === 'string' && !/["\n{}]/.test(value);

const parts = (component) => {
  const { props = {}, slots = {}, children } = component.example;
  const attributes = [];
  const data = [];
  for (const [key, value] of Object.entries(props)) {
    if (plain(value)) attributes.push({ key, text: value });
    else if (value === true) attributes.push({ key, flag: true });
    else if (value === null || typeof value !== 'object') attributes.push({ key, expression: literal(value) });
    else data.push([key, value]), attributes.push({ key, expression: key });
  }
  return { attributes, data, slots: Object.entries(slots), children };
};

const attribute = ({ key, text, flag, expression }, bound) => {
  if (flag) return key;
  if (expression === undefined) return `${key}="${text}"`;
  return bound ? `:${key}="${expression}"` : `${key}={${expression}}`;
};

const element = (tag, attributes, inner, depth = 0) => {
  const pad = '  '.repeat(depth);
  const line = [tag, ...attributes].join(' ');
  const head = line.length <= 76 ? line : `${tag}\n${attributes.map((a) => `${pad}  ${a}`).join('\n')}\n${pad}`;
  if (!inner.length) return `${pad}<${head}${head.endsWith(pad) && line.length > 76 ? '' : ' '}/>`;
  return `${pad}<${head}>\n${inner.map((child) => `${pad}  ${child}`).join('\n')}\n${pad}</${tag}>`;
};

/** Los datos van aparte de las importaciones, con una línea en blanco. */
const declarations = (data) => (data.length ? ['', ...data.map(([key, value]) => `const ${key} = ${literal(value)};`)] : []);
const importing = (component, framework) => `import { ${component.name} } from '@sillarui/${framework}';`;

const writers = {
  react(component) {
    const { attributes, data, slots, children } = parts(component);
    const given = attributes.map((a) => attribute(a));
    if (slots.length) given.push(`slots={{ ${slots.map(([slot, text]) => `${name.test(slot) ? slot : quoted(slot)}: <>${text}</>`).join(', ')} }}`);
    const code = element(component.name, given, children ? [children] : []);
    return [importing(component, 'react'), ...declarations(data), '', code].join('\n');
  },
  vue(component) {
    const { attributes, data, slots, children } = parts(component);
    const inner = [...(children ? [children] : []), ...slots.map(([slot, text]) => `<template #${slot}>${text}</template>`)];
    const code = element(component.name, attributes.map((a) => attribute(a, true)), inner, 1);
    return ['<script setup>', importing(component, 'vue'), ...declarations(data), '</script>', '', '<template>', code, '</template>'].join('\n');
  },
  astro(component) {
    const { attributes, data, slots, children } = parts(component);
    const inner = [...(children ? [children] : []), ...slots.map(([slot, text]) => `<span slot="${slot}">${text}</span>`)];
    const code = element(component.name, attributes.map((a) => attribute(a)), inner);
    return ['---', importing(component, 'astro'), ...declarations(data), '---', '', code].join('\n');
  },
};

export const frameworks = [['react', 'React', 'example.tsx'], ['vue', 'Vue', 'Example.vue'], ['astro', 'Astro', 'example.astro']];

export const usage = (component, framework) => writers[framework](component);
