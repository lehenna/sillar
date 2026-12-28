// El archivo de tema, las opciones declaradas y las categorías.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { categories, checkTheme, choicesOf, compileTheme, contrast, decodeTheme, encodeTheme, html, registry, themedComponents, themeModule, themeSetup, Button, Container, effectVars, stateEffects } from '@sillarui/core';

const theme = {
  tokens: { light: { 'color-accent': '#112233' }, dark: { 'color-accent': '#ddeeff' }, shape: { radius: '0.5rem' } },
  components: { button: { vars: { 'button-height': '3rem' }, defaults: { variant: 'accent' } } },
  options: { sounds: false, soundPack: 'glass' },
};

test('a theme compiles to css that leaves the other mode alone', () => {
  const css = compileTheme(theme);
  assert.match(css, /^:root \{\n  --sl-radius: 0\.5rem;/);
  assert.match(css, /:root:not\(\[data-theme='dark'\]\) \{\n  --sl-color-accent: #112233;/);
  assert.match(css, /:root\[data-theme='dark'\] \{\n  --sl-color-accent: #ddeeff;/);
  assert.match(css, /\.sl-button \{\n  --sl-button-height: 3rem;/);
  assert.match(themeSetup(theme), /configureFeedback\(\{ sounds: false \}\);\nuseSoundPack\('glass'\);/);
  assert.equal(themeSetup({}), '');
});

test('a theme from outside cannot inject css or code', () => {
  for (const value of ['red; } body { display: none', 'url(https://x.test/a.png)', '@import "x"', 'red /*']) {
    assert.ok(checkTheme({ tokens: { light: { 'color-bg': value } } }).length, value);
  }
  assert.ok(checkTheme({ tokens: { light: { 'color-nope': 'red' } } }).length);
  assert.ok(checkTheme({ options: { soundPack: "');alert(1)//" } }).length);
  assert.ok(checkTheme({ components: { 'a{}': { vars: {} } } }).length);
  assert.throws(() => compileTheme({ extra: 1 }));
});

test('a theme travels as one word', () => {
  const code = encodeTheme(theme);
  assert.match(code, /^[\w-]+$/);
  assert.deepEqual(decodeTheme(code), theme);
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('red', '#ffffff'), undefined);
});

test('defaults of a component become a component of its own', () => {
  const { Button: Themed } = themedComponents(theme);
  assert.match(html(Themed, {}), /data-variant="accent"/);
  assert.match(html(Themed, {}), /class="sl-button/);
  assert.match(themeModule(theme), /export const Button = extend\(BaseButton, 'Button', \{"variant":"accent"\}\);/);
  assert.equal(themeModule({}), '');
  assert.ok(checkTheme({ components: { nope: { defaults: { a: 1 } } } }).length);
  assert.ok(checkTheme({ components: { button: { defaults: { nope: 1 } } } }).length);
});

test('a theme chooses hover, press and focus for every piece or for one', () => {
  const css = compileTheme({ effects: { hover: 'lift glow', focus: 'halo' }, components: { button: { effects: { press: 'sink' }, vars: { 'press-translate': '0 5px' } } } });
  assert.match(css, /\[class\*='sl-'\] \{[^}]*--sl-all-hover-translate: 0 calc/);
  assert.match(css, /--sl-all-hover-shadow: 0 0 var\(--sl-glow/);
  assert.match(css, /--sl-all-focus-shadow:/);
  assert.match(css, /\.sl-button \{[^}]*--sl-press-translate: 0 5px;/);
  assert.match(compileTheme({ effects: { hover: 'none' } }), /--sl-all-hover-filter: none;/);
  assert.match(compileTheme({ effects: { always: 'neon' } }), /--sl-all-ring:  ;/);
  for (const effects of [{ hover: 'nope' }, { press: 'sink grow' }, { focus: 'none' }, { click: 'sink' }, { hover: 1 }]) {
    assert.ok(checkTheme({ effects }).length, JSON.stringify(effects));
    assert.ok(checkTheme({ components: { button: { effects } } }).length, JSON.stringify(effects));
  }
});

test('every variable of an effect is read by the styles', () => {
  const css = ['base', 'motion'].map((part) => readFileSync(new URL(`../packages/styles/parts/${part}.css`, import.meta.url), 'utf8')).join('');
  for (const [state, list] of Object.entries(stateEffects)) {
    for (const name of Object.keys(list)) {
      for (const variable of Object.keys(effectVars({ [state]: name }))) assert.match(css, new RegExp(`var\\(--sl-${variable}[,)]`), variable);
    }
  }
});

test('closed options list their values', () => {
  assert.ok(choicesOf(Button).variant.includes('ghost'));
  assert.ok(choicesOf(Container).size.includes('full'));
  for (const component of registry) {
    for (const [prop, values] of Object.entries(choicesOf(component))) {
      const value = component.defaults[prop];
      assert.ok(value === '' || value === undefined || values.includes(value), `${component.name}.${prop} = ${value}`);
    }
  }
});

test('every component is in exactly one category', () => {
  const names = categories.flatMap((category) => category.components.map((c) => c.name));
  assert.deepEqual([...names].sort(), registry.map((c) => c.name).sort());
});
