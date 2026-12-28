// Lo que hace el generador de Sillar UI, para los componentes de una aplicación.
import { className, compileTheme, decodeTheme, html, needsClient, themedComponents, themeModule, themeSetup } from '@sillarui/core';

export const frameworks = ['react', 'vue', 'astro'];

const banner = '// Generado por "sillarui generate": no editar.';
const isComponent = (value) => typeof value === 'object' && value !== null && typeof value.render === 'function' && typeof value.name === 'string';

/** Los componentes que exporta un módulo, por su nombre de exportación. */
export const componentsOf = (module) => Object.entries(module).filter(([, value]) => isComponent(value));

const lines = (list, factory) => list.map(([name]) => `export const ${name} = /* @__PURE__ */ ${factory}(own.${name});`).join('\n');

function reactModule(list, from, factory, directive = '') {
  if (!list.length) return `${directive}${banner}\nexport {};\n`;
  return `${directive}${banner}\nimport { ${factory} } from '@sillarui/react${factory === 'createStatic' ? '/static' : ''}';\nimport * as own from '${from}';\n\n${lines(list, factory)}\n`;
}

function react(list, from) {
  const client = list.filter(([, c]) => needsClient(c));
  const server = list.filter(([, c]) => !needsClient(c));
  return {
    'react/static.ts': reactModule(server, from, 'createStatic'),
    'react/client.ts': reactModule(client, from, 'create', "'use client';\n\n"),
    'react/index.ts': `${banner}\nexport * from './static.js';\nexport * from './client.js';\n`,
  };
}

function vue(list, from) {
  const client = list.filter(([, c]) => needsClient(c));
  const server = list.filter(([, c]) => !needsClient(c));
  const factories = [server.length && 'createStatic', client.length && 'create'].filter(Boolean).join(', ');
  const body = [lines(server, 'createStatic'), lines(client, 'create')].filter(Boolean).join('\n');
  return { 'vue/index.ts': `${banner}\nimport { ${factories} } from '@sillarui/vue';\nimport * as own from '${from}';\n\n${body}\n` };
}

function astroFile(name, component, from) {
  const client = needsClient(component);
  // El script lleva el módulo al navegador: ahí se registran sus comportamientos.
  return `---
${banner}
${client ? "import Client from '@sillarui/astro/Client.astro';\n" : ''}import { render } from '@sillarui/astro/render';
import { ${name} } from '${from}';

const html = await render(${name}, Astro.props, Astro.slots);
---

<Fragment set:html={html} />
${client ? `<Client />\n\n<script>\n  import '${from}';\n</script>\n` : ''}`;
}

const astro = (list, from) => ({
  ...Object.fromEntries(list.map(([name, component]) => [`astro/${name}.astro`, astroFile(name, component, from)])),
  'astro/index.ts': `${banner}\n${list.map(([name]) => `export { default as ${name} } from './${name}.astro';`).join('\n')}\n`,
});

const builders = { react, vue, astro };

/**
 * Los archivos de cada framework, sin escribirlos.
 * "from" es cómo importan el módulo desde su carpeta (react/, vue/ o astro/).
 */
export function files(module, { from, targets = frameworks }) {
  const list = componentsOf(module);
  if (!list.length) throw new Error('The module exports no components.');
  return Object.assign({}, ...targets.map((target) => builders[target](list, from)));
}

const rules = [
  [/<(select|progress|meter)[\s>]/, 'uses a native control that cannot be styled'],
  [/<input[^>]* type="(date|time|datetime-local|month|week|color|number)"/, 'uses a native control that cannot be styled'],
  [/<[a-z-]+[^>]* title="/, 'uses a native "title" tooltip'],
  [/tabindex="[1-9]/, 'breaks the Tab order'],
];

/** Lo que incumple de las reglas de interfaz. Con "css", además, lo que no tiene estilo. */
export function audit(module, { css } = {}) {
  return componentsOf(module).flatMap(([name, component]) => {
    const { props = {}, slots, children } = component.example;
    const markup = html(component, props, { ...slots, ...(children && { default: children }) }, `x-${name}`);
    const found = rules.filter(([pattern]) => pattern.test(markup)).map(([, problem]) => `${name}: ${problem}`);
    const unstyled = css !== undefined && !new RegExp(`\\.${className(component)}(?![\\w-])`).test(css);
    return unstyled ? [...found, `${name}: has no .${className(component)} style`] : found;
  });
}

/** De un archivo de tema, o su código, a lo que se importa en el proyecto. */
export function themeFiles(source, { targets = [] } = {}) {
  const theme = source.trim().startsWith('{') ? JSON.parse(source) : decodeTheme(source.trim());
  const css = compileTheme(theme);
  const setup = themeSetup(theme);
  const module = themeModule(theme);
  return {
    'sillarui.theme.json': `${JSON.stringify(theme, null, 2)}\n`,
    'theme.css': css,
    ...(setup && { 'theme.js': setup }),
    ...(module && { 'components.ts': module }),
    ...(module && targets.length && files(themedComponents(theme), { from: '../components.js', targets })),
  };
}
