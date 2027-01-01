const pictures = ['src', 'image', 'cover', 'poster', 'avatar'];
const missing = /^[\w-]+\.(png|jpe?g)$/;

/** Examples name images that do not exist; the site shows a sample one instead. */
export const sample = (value: unknown, key = ''): unknown => {
  if (Array.isArray(value)) return value.map((item) => sample(item, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, sample(item, name)]));
  if (typeof value !== 'string' || !pictures.includes(key) || !missing.test(value)) return value;
  return `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}sample.svg`;
};
