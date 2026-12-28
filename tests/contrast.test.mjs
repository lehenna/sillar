// Contraste AA de los pares de color de cada estilo, en claro, oscuro y alto contraste.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const read = (path) => readFileSync(new URL(`../packages/${path}`, import.meta.url), 'utf8');

/** Declaraciones de las reglas cuyo selector cumple la condición. */
function declarations(css, matches) {
  const out = {};
  for (const [, selector, body] of css.replace(/\/\*.*?\*\//gs, '').matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (matches(selector.trim())) for (const [, name, value] of body.matchAll(/(--sl-color-[\w-]+):\s*([^;]+);/g)) out[name] = value.trim();
  return out;
}

function rgb(color) {
  if (color.startsWith('#')) return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const [l, c, h] = color.match(/oklch\(([^)/]+)/)[1].trim().split(/\s+/).map(Number);
  const [a, b] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
  const [x, y, z] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z].map((v) => Math.min(Math.max(v, 0), 1));
}

const luminance = (color) => rgb(color).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const pairs = [['text', 'bg'], ['text', 'surface'], ['muted', 'bg'], ['muted', 'surface'], ['accent', 'bg'], ['accent', 'surface'], ['on-accent', 'accent'], ['on-primary', 'primary'], ['danger', 'surface'], ['on-danger', 'danger'], ['success', 'surface'], ['warning', 'surface']];
const tokens = read('tokens/tokens.css');
const themes = ['sillarui', ...readdirSync(new URL('../packages/styles/themes/', import.meta.url)).map((f) => f.replace('.css', ''))];

for (const theme of themes) {
  for (const mode of ['light', 'dark']) {
    test(`${theme} ${mode}`, () => {
      const file = theme === 'sillarui' ? '' : read(`styles/themes/${theme}.css`);
      const colors = {
        ...declarations(tokens, (s) => s === ':root'),
        ...(mode === 'dark' ? declarations(tokens, (s) => s === ":root[data-theme='dark']") : {}),
        ...declarations(file, (s) => s === `[data-style='${theme}']`),
        ...(mode === 'dark' ? declarations(file, (s) => s === `[data-theme='dark'][data-style='${theme}']`) : {}),
      };
      const low = pairs
        .map(([fg, bg]) => [fg, bg, ratio(colors[`--sl-color-${fg}`], colors[`--sl-color-${bg}`])])
        .filter(([, , r]) => r < 4.5)
        .map(([fg, bg, r]) => `${fg} on ${bg}: ${r.toFixed(2)}`);
      assert.deepEqual(low, []);
    });
  }
}
