/*
 * Traducción sin estado global: cada petición crea la suya, así el servidor
 * puede atender varios idiomas a la vez.
 */
export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
export type Messages = Record<string, string | Plural>;
export type Params = Record<string, string | number>;

const fill = (text: string, params: Params) => text.replace(/\{(\w+)\}/g, (all, name: string) => String(params[name] ?? all));

/**
 * El idioma de respaldo define las claves: a los demás les puede faltar alguna,
 * pero no inventarlas.
 */
export function createI18n<M extends Messages>(dictionaries: Record<string, Partial<M>> & { [fallback: string]: Partial<M> }, locale: string, fallback: string, base = dictionaries[fallback] as M) {
  const messages = { ...base, ...dictionaries[locale] } as M;
  const plurals = new Intl.PluralRules(locale);
  return {
    locale,
    t(key: keyof M & string, params: Params = {}) {
      const message = messages[key];
      if (message === undefined) return key;
      if (typeof message === 'string') return fill(message, params);
      return fill(message[plurals.select(Number(params.count))] ?? message.other, params);
    },
    number: (value: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, options).format(value),
    date: (value: string | number | Date, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) => new Intl.DateTimeFormat(locale, options).format(new Date(value)),
    relative: (value: number, unit: Intl.RelativeTimeFormatUnit) => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(value, unit),
  };
}

/** "es-MX,es;q=0.9,en;q=0.8" en orden de preferencia. */
export const acceptedLocales = (header = '') =>
  header
    .split(',')
    .map((part) => {
      const [tag = '', ...options] = part.trim().split(';');
      const q = options.map((o) => o.trim()).find((o) => o.startsWith('q='));
      return { tag, q: q ? Number(q.slice(2)) : 1 };
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => b.q - a.q)
    .map((item) => item.tag);

/** El primer candidato disponible, también por idioma base (es-MX → es). */
export function matchLocale(available: readonly string[], fallback: string, ...candidates: (string | undefined | null)[]) {
  const find = (tag: string) => available.find((l) => l.toLowerCase() === tag.toLowerCase());
  for (const candidate of candidates) {
    if (!candidate) continue;
    const found = find(candidate) ?? find(candidate.split('-')[0]!);
    if (found) return found;
  }
  return fallback;
}
