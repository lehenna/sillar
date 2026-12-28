// Estado del tema en el navegador: se aplica al momento, se guarda y viaja en la dirección.
import {
  applyTheme, compileTheme, themeModule, configureFeedback, contrast, copy, currentTheme, decodeTheme, encodeTheme, themeSetup, toast, useSoundPack, watchTheme, type StateName, type ThemeFile,
} from '@sillarui/core';
import { componentPanel } from './component-panel';
import { shownColor } from './shown';
import { withEffect } from './effects';

type Mode = 'light' | 'dark';
type Section = 'light' | 'dark' | 'shape';

const panel = document.querySelector<HTMLElement>('.configurator')!;
const all = <T extends Element = HTMLInputElement>(selector: string) => [...panel.querySelectorAll<T & HTMLElement>(selector)];
const one = <T extends Element = HTMLElement>(selector: string) => panel.querySelector<T & HTMLElement>(selector)!;

const history: string[] = [];
let theme: ThemeFile = initial();
let recorded = JSON.stringify(theme);

function initial(): ThemeFile {
  const code = new URLSearchParams(location.hash.slice(1)).get('t');
  try {
    if (code) return decodeTheme(code);
    return decodeTheme(localStorage.getItem('sl-site-theme') ?? encodeTheme({}));
  } catch {
    // Un enlace roto no puede dejar la página sin configurador.
    return {};
  }
}

const isEmpty = () => compileTheme(theme) === '' && themeSetup(theme) === '' && themeModule(theme) === '';

function paint() {
  let style = document.getElementById('sl-theme');
  if (!style) style = document.head.appendChild(Object.assign(document.createElement('style'), { id: 'sl-theme' }));
  const css = compileTheme(theme);
  style.textContent = css;
  localStorage.setItem('sl-site-css', css);
  localStorage.setItem('sl-site-theme', encodeTheme(theme));
  configureFeedback({ sounds: theme.options?.sounds ?? true, ripple: theme.options?.ripple ?? true });
  useSoundPack(theme.options?.soundPack ?? 'default');
  component.preview(theme);
}

/** Un valor como se ve ahora; los colores, en #rrggbb. */
function shown(token: string) {
  if (token.startsWith('color-')) return shownColor(document.documentElement, token);
  return getComputedStyle(document.documentElement).getPropertyValue(`--sl-${token}`).trim();
}

const pairs = [['Text', 'color-text', 'color-bg'], ['Muted', 'color-muted', 'color-surface'], ['Accent', 'color-on-accent', 'color-accent'], ['Primary', 'color-on-primary', 'color-primary'], ['Danger', 'color-on-danger', 'color-danger']];

function ratios() {
  one('[data-ratios]').replaceChildren(
    ...pairs.map(([name, front, back]) => {
      const ratio = contrast(shown(front!), shown(back!));
      const item = document.createElement('li');
      item.dataset.pass = String(ratio !== undefined && ratio >= 4.5);
      item.textContent = `${name} ${ratio === undefined ? '–' : ratio.toFixed(1)}`;
      return item;
    }),
  );
}

/** Pone en los controles lo que dice el tema (o lo que se ve, si no lo cambia). */
function fill() {
  const mode = currentTheme();
  for (const input of all('input[name=mode]')) input.checked = input.value === mode;
  for (const box of all<HTMLElement>('[data-token]')) {
    const value = shown(box.dataset.token!);
    box.querySelector<HTMLInputElement>('input[type=text]')!.value = value;
    box.querySelector<HTMLElement>('button.sl-swatch')!.style.setProperty('--sl-swatch', value);
  }
  const shape = theme.tokens?.shape ?? {};
  for (const name of ['radius-control', 'font', 'font-display']) for (const input of all(`input[name=${name}]`)) input.checked = input.value === shape[name];
  for (const input of all('input[data-shape]')) {
    const value = parseFloat(shown(input.dataset.shape!));
    if (!Number.isNaN(value)) input.value = String(Math.round(value * Number(input.dataset.divide)));
    input.nextElementSibling!.textContent = shown(input.dataset.shape!);
  }
  for (const key of ['sounds', 'ripple'] as const) one<HTMLInputElement>(`input[name=${key}]`).checked = theme.options?.[key] ?? true;
  for (const input of all('input[name^=state-]')) input.checked = input.value === (theme.effects?.[input.name.slice(6) as StateName] ?? '');
  for (const input of all('input[name=soundPack]')) input.checked = input.value === (theme.options?.soundPack ?? 'default');
  one('[data-export-bar]').hidden = isEmpty();
  one<HTMLButtonElement>('[data-undo]').disabled = history.length === 0;
  ratios();
}

/** Guarda el estado anterior una vez por gesto, no por cada paso de un deslizador. */
function record() {
  if (recorded === JSON.stringify(theme)) return;
  history.push(recorded);
  recorded = JSON.stringify(theme);
}

function change(next: ThemeFile, settled = true) {
  theme = next;
  if (settled) record();
  paint();
  fill();
}

const component = componentPanel(one('[data-component-panel]'), () => theme, change);

const token = (section: Section, name: string, value: string, settled = true) =>
  change({ ...theme, tokens: { ...theme.tokens, [section]: { ...theme.tokens?.[section], [name]: value } } }, settled);
const option = (name: string, value: boolean | string) => change({ ...theme, options: { ...theme.options, [name]: value } });

function effect(state: StateName, name: string) {
  const { effects: _, ...rest } = theme;
  const effects = withEffect(theme.effects, state, name);
  change(effects ? { ...rest, effects } : rest);
}

function accent(mode: Mode, value: string) {
  const text = (contrast(value, '#ffffff') ?? 0) >= 4.5 ? '#ffffff' : '#0a1917';
  return { ...theme.tokens?.[mode], 'color-accent': value, 'color-on-accent': text };
}

panel.addEventListener('input', (event) => {
  const input = event.target as HTMLInputElement;
  if (component.owns(input)) return component.input(input, false);
  const box = input.closest<HTMLElement>('[data-token]');
  if (box && input.type === 'text') {
    if (/^#[0-9a-f]{6}$/i.test(input.value)) token(currentTheme(), box.dataset.token!, input.value, false);
    return;
  }
  if (input.dataset.shape) token('shape', input.dataset.shape, `${Number(input.value) / Number(input.dataset.divide)}${input.dataset.unit}`, false);
});

panel.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement;
  if (component.owns(input)) return component.input(input, true);
  if (input.name === 'mode') {
    applyTheme(input.value as Mode);
    return;
  }
  if (['radius-control', 'font', 'font-display'].includes(input.name)) return token('shape', input.name, input.value);
  if (input.name === 'sounds' || input.name === 'ripple') return option(input.name, input.checked);
  if (input.name === 'soundPack') return option(input.name, input.value);
  if (input.name.startsWith('state-')) return effect(input.name.slice(6) as StateName, input.value);
  record();
  fill();
});

panel.addEventListener('click', async (event) => {
  const target = (event.target as Element).closest<HTMLElement>('button');
  if (!target) return;
  if (target.hasAttribute('data-preset')) {
    return change({ ...theme, tokens: { ...theme.tokens, light: accent('light', target.dataset.light!), dark: accent('dark', target.dataset.dark!) } });
  }
  if (target.hasAttribute('data-reset')) {
    change({});
    return component.show();
  }
  if (target.hasAttribute('data-undo')) {
    const previous = history.pop();
    if (!previous) return;
    theme = JSON.parse(previous) as ThemeFile;
    recorded = previous;
    paint();
    fill();
    return component.show();
  }
  if (target.hasAttribute('data-share')) return announce(await copy(`${location.origin}${location.pathname}#t=${encodeTheme(theme)}`));
  if (target.hasAttribute('data-copy')) return announce(await copy(openFile().content));
  if (target.hasAttribute('data-download')) download(openFile());
  if (target.getAttribute('aria-controls') === 'export') write();
});

const announce = (ok: boolean) => toast(ok ? 'Copied' : 'Could not copy', { tone: ok ? 'success' : 'danger' });

function files() {
  const setup = themeSetup(theme);
  return {
    css: { name: 'theme.css', content: compileTheme(theme) + (setup ? `\n/* In your entry point:\n${setup}*/\n` : '') },
    json: { name: 'sillarui.theme.json', content: `${JSON.stringify(theme, null, 2)}\n` },
    module: { name: 'components.ts', content: themeModule(theme) || '// No component has other defaults.\n' },
    cli: { name: 'theme.txt', content: `npx @sillarui/cli theme ${encodeTheme(theme)} --out src/theme${themeModule(theme) ? ' --react' : ''}` },
  };
}

/** La pestaña de la exportación que se está mirando. */
function openFile() {
  const tab = one('#export [role=tab][aria-selected=true]');
  return files()[tab.id.split('-')[1] as keyof ReturnType<typeof files>];
}

function write() {
  for (const [id, file] of Object.entries(files())) one(`#files-${id} code`).textContent = file.content;
}

function download({ name, content }: { name: string; content: string }) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

// El diálogo se abre con su propio comportamiento: los archivos se escriben al abrirlo.
one('#export').addEventListener('sl-open', write);
const refresh = () => {
  fill();
  component.show();
};
watchTheme(refresh);
new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
paint();
fill();
