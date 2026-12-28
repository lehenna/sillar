// Las guías son los Markdown del repositorio: se escriben una vez y aquí solo se pintan.
import { root } from './sections';

interface Markdown {
  compiledContent: () => string | Promise<string>;
}

const files = import.meta.glob<Markdown>(['../../../../docs/guide/*.md', '../../../../packages/cli/README.md'], { eager: true });
const repository = 'https://github.com/lehenna/sillarui/blob/main/';

/** La guía del CLI es su README; las demás se ordenan por el número del nombre. */
const slugOf = (path: string) => (path.endsWith('cli/README.md') ? 'cli' : path.split('/').pop()!.replace(/^\d+-|\.md$/g, ''));

/** Los enlaces entre guías quedan dentro del sitio; los demás, en el repositorio. */
function link(href: string, from: string): string {
  if (/^([a-z]+:|#|\/)/.test(href)) return href;
  const target = new URL(href, `https://repo/${from}`);
  const path = target.pathname.slice(1);
  const guide = Object.keys(files).find((file) => file.endsWith(`/${path}`));
  if (guide) return `${root}docs/${slugOf(guide)}/${target.hash}`;
  return `${repository}${path}${target.hash}`;
}

export const guides = await Promise.all(
  Object.entries(files)
    .sort(([a], [b]) => Number(slugOf(a) === 'cli') - Number(slugOf(b) === 'cli') || a.localeCompare(b))
    .map(async ([path, file]) => {
      const from = path.replace(/^(\.\.\/)+/, '');
      const content = (await file.compiledContent()).replace(/href="([^"]+)"/g, (_, href: string) => `href="${link(href, from)}"`);
      const slug = slugOf(path);
      const title = slug === 'cli' ? 'CLI' : (content.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1] ?? slug);
      const headings = [...content.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(([, id, text]) => ({ id: id!, text: text!.replace(/<[^>]+>/g, '') }));
      return { slug, title, content, headings, href: `${root}docs/${slug}/` };
    }),
);
