/*
 * Preferencias de quien usa la aplicación. Viven en una cookie para que el
 * servidor pinte la página ya con su tema: sin parpadeo y sin JavaScript.
 */
export interface Preferences {
  theme: 'system' | 'light' | 'dark';
  contrast: 'system' | 'normal' | 'more';
  motion: 'system' | 'full' | 'minimal';
  /** Encendido; cada persona puede apagarlo. */
  sound: 'off' | 'on';
  volume: 'low' | 'medium' | 'high';
}

export const defaults: Preferences = { theme: 'system', contrast: 'system', motion: 'system', sound: 'on', volume: 'medium' };

const allowed: { [K in keyof Preferences]: readonly Preferences[K][] } = {
  theme: ['system', 'light', 'dark'],
  contrast: ['system', 'normal', 'more'],
  motion: ['system', 'full', 'minimal'],
  sound: ['off', 'on'],
  volume: ['low', 'medium', 'high'],
};
const keys = Object.keys(defaults) as (keyof Preferences)[];

export const COOKIE = 'prefs';
const CHANGE = 'sl-preferences';
const YEAR = 60 * 60 * 24 * 365;

/** "theme.dark,sound.on": solo se guarda lo que difiere y es válido. */
export const serialize = (prefs: Preferences) =>
  keys.filter((key) => prefs[key] !== defaults[key]).map((key) => `${key}.${prefs[key]}`).join(',');

/** Acepta la cabecera Cookie entera. Lo desconocido se ignora. */
export function parse(cookieHeader = '', name = COOKIE): Preferences {
  const raw = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? '';
  const stored = Object.fromEntries(raw.split(',').map((pair) => pair.split('.')));
  return Object.fromEntries(keys.map((key) => [key, (allowed[key] as readonly string[]).includes(stored[key]) ? stored[key] : defaults[key]])) as unknown as Preferences;
}

/** Atributos de <html> para el servidor. Lo "system" lo resuelve el navegador. */
export function attributes(prefs: Preferences): Record<string, string> {
  const out: Record<string, string> = {};
  if (prefs.theme !== 'system') out['data-theme'] = prefs.theme;
  if (prefs.contrast === 'more') out['data-contrast'] = 'more';
  if (prefs.motion === 'minimal') out['data-motion'] = 'minimal';
  if (prefs.sound === 'off') out['data-sound'] = 'off';
  if (prefs.volume !== defaults.volume) out['data-volume'] = prefs.volume;
  return out;
}

const media = (query: string) => typeof matchMedia === 'function' && matchMedia(query).matches;

export const read = (name = COOKIE) => parse(document.cookie, name);

/** Pone las preferencias ya resueltas en <html>. */
export function apply(prefs: Preferences) {
  const root = document.documentElement;
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && media('(prefers-color-scheme: dark)'));
  root.dataset.theme = dark ? 'dark' : 'light';
  // Para Tailwind y CSS que esperan la clase.
  root.classList.toggle('dark', dark);
  root.toggleAttribute('data-contrast', false);
  if (prefs.contrast === 'more' || (prefs.contrast === 'system' && media('(prefers-contrast: more)'))) root.dataset.contrast = 'more';
  root.toggleAttribute('data-motion', false);
  if (prefs.motion === 'minimal' || (prefs.motion === 'system' && media('(prefers-reduced-motion: reduce)'))) root.dataset.motion = 'minimal';
  root.dataset.sound = prefs.sound;
  root.dataset.volume = prefs.volume;
  dispatchEvent(new Event(CHANGE));
}

export function update(change: Partial<Preferences>, name = COOKIE) {
  const next = { ...read(name), ...change };
  document.cookie = `${name}=${serialize(next)}; Path=/; Max-Age=${YEAR}; SameSite=Lax`;
  apply(next);
  return next;
}

export function watch(listener: () => void) {
  addEventListener(CHANGE, listener);
  return () => removeEventListener(CHANGE, listener);
}

/** Script para el <head>: resuelve "system" antes del primer pintado. */
export function headScript(name = COOKIE) {
  return `(()=>{const n=${JSON.stringify(name + '=')},r=document.documentElement,
c=document.cookie.split('; ').find(x=>x.startsWith(n)),p=Object.fromEntries((c?c.slice(n.length):'').split(',').map(x=>x.split('.'))),
m=q=>matchMedia(q).matches,d=p.theme==='dark'||(p.theme!=='light'&&m('(prefers-color-scheme: dark)'));
r.dataset.theme=d?'dark':'light';r.classList.toggle('dark',d);
if(p.contrast==='more'||(p.contrast!=='normal'&&m('(prefers-contrast: more)')))r.dataset.contrast='more';
if(p.motion==='minimal'||(p.motion!=='full'&&m('(prefers-reduced-motion: reduce)')))r.dataset.motion='minimal';
r.dataset.sound=p.sound==='off'?'off':'on';r.dataset.volume=p.volume||'${defaults.volume}'})()`.replace(/</g, '\\u003c');
}
