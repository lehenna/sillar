// Se ejecuta con --conditions=react-server. Sin empaquetador, los módulos
// "use client" se cambian por marcas, como haría uno con sus referencias.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    if (!url.includes('/packages/react/dist/')) return loaded;
    const source = readFileSync(new URL(url), 'utf8');
    if (!source.startsWith("'use client'")) return loaded;
    const names = [...source.matchAll(/export (?:const|function) (\w+)/g)].map((m) => m[1]);
    return { format: 'module', shortCircuit: true, source: names.map((name) => `export const ${name} = { reference: '${name}' };`).join('\n') };
  },
});

const react = await import('@sillarui/react');

const where = (component, props = {}) => {
  const picked = component.render(props, null);
  return picked.type.reference ? 'client' : 'server';
};
const table = { columns: ['A'], rows: [['1']] };

console.log(JSON.stringify({
  plainTable: where(react.TableCard, table),
  sortableTable: where(react.TableCard, { ...table, sortable: true }),
  plainAlert: where(react.Alert),
  dismissibleAlert: where(react.Alert, { dismissible: true }),
  loadingCard: where(react.TableCard, { ...table, sortable: true, loading: true }),
  listening: where(react.Alert, { onSlClose: () => {} }),
  copyButton: where(react.CopyButton),
}));
