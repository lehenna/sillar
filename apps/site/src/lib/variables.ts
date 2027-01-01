/*
 * A component's variables are read from the styles that reach it:
 * so there is no list to maintain by hand.
 */
import { colorTokens, shapeTokens } from '@sillarui/core';

/** Set by a behavior while in use: they are not part of the theme. */
const runtime = /^(i|x|y|mx|my|rx|ry|dx|dy|angle|enter|value|progress|delay|step|hue|tone|swatch|particle.*)$/;
const motion = ['ease', 'fast', 'slow', 'duration'];

/** A state or pseudo-element cannot be checked: assumed to match. */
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

/** First the component's own, then the global tokens it uses. */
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
