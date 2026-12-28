/* El panel del componente elegido: sus opciones y las variables que usa. */
import { Button, choicesOf, ColorInput, html, Input, kebab, registry, Segmented, stateEffects, Switch, type Component, type StateName, type ThemeFile } from '@sillarui/core';
import { withEffect } from './effects';
import { shownColor } from './shown';
import { variablesOf } from './variables';

type Entry = NonNullable<ThemeFile['components']>[string];

/** Propiedades que son el contenido o el estado de un uso, no una preferencia del tema. */
const state = ['busy', 'disabled', 'type', 'checked', 'open', 'value', 'current', 'active', 'loading', 'pressed', 'selected'];
const colorName = /(^color-|-(bg|text|color|border)$)/;
const words = (name: string) => name.replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('-', ' ').toLowerCase();
const find = (name: string) => registry.find((component) => component.name === name) as Component | undefined;

export function componentPanel(panel: HTMLElement, theme: () => ThemeFile, change: (next: ThemeFile, settled?: boolean) => void) {
  let selected: HTMLElement | undefined;

  const entryOf = (name: string): Entry => theme().components?.[kebab(name)] ?? {};
  const rootOf = (preview: HTMLElement) => preview.querySelector<HTMLElement>(`.stage .sl-${kebab(preview.id)}`);

  /** Vuelve a dibujar, en el navegador, los ejemplos cuyas opciones cambiaron. */
  function preview(next: ThemeFile) {
    for (const article of document.querySelectorAll<HTMLElement>('.preview')) {
      const component = find(article.id);
      const root = rootOf(article);
      const chosen = next.components?.[kebab(article.id)]?.defaults ?? {};
      const applied = JSON.stringify(chosen);
      if (!component || !root || (article.dataset.applied ?? '{}') === applied) continue;
      const { props = {}, slots = {}, children } = component.example;
      const id = component.usesId ? { id: `demo-${component.name}` } : {};
      root.outerHTML = html(component, { ...props, ...id, ...chosen }, { ...slots, ...(children && { default: children }) }, `demo-${component.name}`);
      article.dataset.applied = applied;
    }
  }

  function options(component: Component): string {
    const choices = choicesOf(component);
    const chosen = entryOf(component.name).defaults ?? {};
    const defaults = component.defaults as Record<string, unknown>;
    return Object.keys(defaults)
      .filter((prop) => !state.includes(prop))
      .flatMap((prop) => {
        const value = chosen[prop] ?? component.example.props?.[prop as never] ?? defaults[prop];
        const field = (markup: string) => [`<div data-prop="${prop}">${markup}</div>`];
        // La leyenda del control solo la oye quien usa lector: aquí se repite a la vista.
        if (choices[prop]) return field(`<h4 aria-hidden="true">${words(prop)}</h4>` + html(Segmented, { legend: words(prop), name: `o-${prop}`, value: String(value), options: choices[prop].map((v) => ({ value: String(v), label: String(v) })) }));
        if (typeof defaults[prop] === 'boolean') return field(html(Switch, { label: words(prop), name: `o-${prop}`, checked: value === true }, {}, `o-${prop}`));
        return [];
      })
      .join('');
  }

  function states(component: Component): string {
    const chosen = entryOf(component.name).effects ?? {};
    return Object.entries(stateEffects)
      .map(([state, list]) => {
        const options = ['', ...Object.keys(list)].map((name) => ({ value: name, label: name || 'default' }));
        const title = state === 'always' ? state : `on ${state}`;
        const control = html(Segmented, { legend: title, name: `e-${state}`, value: chosen[state as StateName] ?? '', options });
        return `<div data-state="${state}"><h4 aria-hidden="true">${title}</h4>${control}</div>`;
      })
      .join('');
  }

  function variables(root: HTMLElement, component: Component): string {
    const chosen = entryOf(component.name).vars ?? {};
    const { own, tokens } = variablesOf(root);
    const field = (name: string) => {
      const set = getComputedStyle(root).getPropertyValue(`--sl-${name}`).trim();
      const label = words(name.replace(/^color-/, ''));
      const markup = colorName.test(name)
        ? html(ColorInput, { id: `v-${name}`, label, value: shownColor(root, name), placeholder: 'default' }, {}, `v-${name}`)
        : html(Input, { id: `v-${name}`, label, value: chosen[name] ?? set, placeholder: 'default' }, {}, `v-${name}`);
      return `<div data-var="${name}">${markup}</div>`;
    };
    const group = (title: string, names: string[]) => (names.length ? `<h4>${title}</h4>${names.map(field).join('')}` : '');
    return group('Its own', own) + group('Theme tokens, only here', tokens);
  }

  function show() {
    const component = selected && find(selected.id);
    const root = selected && rootOf(selected);
    if (!component || !root) return;
    const reset = html(Button, { variant: 'ghost', size: 'sm', icon: 'refresh', 'data-reset-component': true }, { default: 'Reset' });
    panel.innerHTML = `<header class="selected-head"><b>${component.name}</b>${reset}</header>${options(component)}${states(component)}${variables(root, component)}`;
  }

  function save(name: string, entry: Entry, settled: boolean) {
    const components = { ...theme().components, [kebab(name)]: entry };
    const kept = Object.fromEntries(Object.entries(entry).filter(([, values]) => Object.keys(values ?? {}).length));
    if (Object.keys(kept).length) components[kebab(name)] = kept;
    else delete components[kebab(name)];
    const { components: _, ...rest } = theme();
    change(Object.keys(components).length ? { ...rest, components } : rest, settled);
  }

  function setVariable(component: Component, name: string, value: string, settled: boolean) {
    const entry = entryOf(component.name);
    const vars = { ...entry.vars };
    if (!value) delete vars[name];
    else if (!colorName.test(name)) vars[name] = value;
    else if (/^#[0-9a-f]{6}$/i.test(value)) {
      // Cada modo guarda su color; el otro lado se conserva si ya se eligió.
      const [light, dark] = /^light-dark\((#\w+), (#\w+)\)$/.exec(vars[name] ?? '')?.slice(1) ?? [value, value];
      const isDark = document.documentElement.dataset.theme === 'dark';
      vars[name] = `light-dark(${isDark ? light : value}, ${isDark ? value : dark})`;
    } else return;
    save(component.name, { ...entry, vars }, settled);
  }

  function setOption(component: Component, prop: string, input: HTMLInputElement) {
    const entry = entryOf(component.name);
    const values = choicesOf(component)[prop];
    const value = input.type === 'checkbox' ? input.checked : (values?.find((v) => String(v) === input.value) ?? input.value);
    const defaults = { ...entry.defaults, [prop]: value };
    // Lo que coincide con el original no se guarda: el tema solo dice lo que cambia.
    if ((component.defaults as Record<string, unknown>)[prop] === value) delete defaults[prop];
    save(component.name, { ...entry, defaults }, true);
  }

  function setEffect(component: Component, state: StateName, name: string) {
    const { effects, ...entry } = entryOf(component.name);
    const next = withEffect(effects, state, name);
    save(component.name, next ? { ...entry, effects: next } : entry, true);
  }

  function select(article: HTMLElement) {
    if (article === selected) return;
    selected?.removeAttribute('data-selected');
    selected = article;
    article.dataset.selected = '';
    show();
    document.querySelector<HTMLElement>('#config-component-tab')?.click();
  }

  document.querySelector('.previews')?.addEventListener('click', (event) => {
    const target = event.target as Element;
    const article = target.closest<HTMLElement>('.preview');
    if (!article) return;
    select(article);
    // En pantallas chicas el panel es un cajón: solo se abre si se pide.
    const drawer = document.querySelector<HTMLElement>('.sl-app-shell > .sl-app-panel')!;
    if (target.closest('[data-configure]') && matchMedia('(max-width: 63.99rem)').matches) drawer.showPopover();
  });

  panel.addEventListener('click', (event) => {
    const component = selected && find(selected.id);
    if (!component || !(event.target as Element).closest('[data-reset-component]')) return;
    save(component.name, {}, true);
    show();
  });

  return {
    show,
    preview,
    owns: (input: HTMLElement) => panel.contains(input),
    input(input: HTMLInputElement, settled: boolean) {
      const component = selected && find(selected.id);
      if (!component) return;
      const variable = input.closest<HTMLElement>('[data-var]')?.dataset.var;
      // Los colores de la paleta son radios aparte: su valor llega por el campo de texto.
      if (variable) return input.type === 'radio' ? undefined : setVariable(component, variable, input.value.trim(), settled);
      const interaction = input.closest<HTMLElement>('[data-state]')?.dataset.state as StateName | undefined;
      if (interaction) return settled ? setEffect(component, interaction, input.value) : undefined;
      const prop = input.closest<HTMLElement>('[data-prop]')?.dataset.prop;
      if (prop && settled) setOption(component, prop, input);
    },
  };
}
