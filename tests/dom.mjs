// Simulated browser for the tests; imported before the libraries.
import { JSDOM } from 'jsdom';

export const dom = new JSDOM('<body></body>', { pretendToBeVisual: true, url: 'http://localhost' });

const names = ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'CustomEvent', 'MutationObserver', 'MathMLElement'];
for (const name of names) Object.defineProperty(globalThis, name, { value: name === 'window' ? dom.window : dom.window[name], configurable: true, writable: true });
for (const name of ['addEventListener', 'removeEventListener', 'dispatchEvent', 'requestAnimationFrame', 'cancelAnimationFrame']) globalThis[name] = dom.window[name].bind(dom.window);
for (const name of ['scrollX', 'scrollY', 'innerWidth', 'innerHeight']) Object.defineProperty(globalThis, name, { get: () => dom.window[name], configurable: true });
for (const name of ['getComputedStyle', 'matchMedia']) if (dom.window[name]) globalThis[name] = dom.window[name].bind(dom.window);
// jsdom lacks these browser APIs: doubles that do nothing are enough.
globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.ResizeObserver = globalThis.IntersectionObserver;
globalThis.matchMedia = dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
