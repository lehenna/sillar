/*
 * Las variables de un componente se leen de los estilos que lo alcanzan:
 * así no hay ninguna lista que mantener a mano.
 */
import { colorTokens, shapeTokens } from '@sillarui/core';

/** Las pone un comportamiento mientras se usa: no son del tema. */
const runtime = /^(i|x|y|mx|my|rx|ry|dx|dy|angle|enter|value|progress|delay|step|hue|tone|swatch|particle.*)$/;
const motion = ['ease', 'fast', 'slow', 'duration'];

/** Un estado o un pseudo elemento no se puede comprobar: se da por cumplido. */
const matchable = (selector: string) => selector.replace(/::?(before|after|backdrop|placeholder|marker|hover|focus-visible|focus-within|focus|active|popover-open|-webkit-[\w-]+)(\([^)]*\))?/g, ':not(.sl-none)');

function reaches(selector: string, elements: Element[]) {
  try {
    const usable = matchable(selector);
    return elements.some((element) => element.matches(usable));
  } catch {
    return false;
  }
}

function collect(rules: CSSRuleList, elements: Element[], found: Set<string>) {
  for (const rule of rules) {
    if (rule instanceof CSSStyleRule && reaches(rule.selectorText, elements)) {
      for (const [, name] of rule.style.cssText.matchAll(/var\(\s*--sl-([a-z0-9-]+)/g)) found.add(name!);
    }
    if ('cssRules' in rule) collect((rule as CSSGroupingRule).cssRules, elements, found);
  }
}

/** Primero las propias del componente, luego los tokens globales que usa. */
export function variablesOf(root: Element): { own: string[]; tokens: string[] } {
  const found = new Set<string>();
  const elements = [root, ...root.querySelectorAll('*')];
  for (const sheet of document.styleSheets) {
    if ((sheet.ownerNode as Element | null)?.id !== 'sl-theme') collect(sheet.cssRules, elements, found);
  }
  const global = [...colorTokens, ...shapeTokens];
  const names = [...found].filter((name) => !runtime.test(name) && !motion.includes(name)).sort();
  return { own: names.filter((name) => !global.includes(name)), tokens: names.filter((name) => global.includes(name)) };
}
