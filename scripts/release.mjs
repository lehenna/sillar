// Publica en npm los paquetes cuya versión aún no está allí; todos llevan la misma.
//   node scripts/release.mjs               publica
//   node scripts/release.mjs --dry-run     empaqueta y comprueba sin publicar
//   node scripts/release.mjs --set 1.1.0   cambia la versión de todos
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

const packages = readdirSync(join(root, 'packages')).map((folder) => {
  const dir = join(root, 'packages', folder);
  const file = join(dir, 'package.json');
  return { dir, file, manifest: JSON.parse(readFileSync(file, 'utf8')) };
});

/** Primero los paquetes de los que dependen los demás. */
function inOrder(list) {
  const byName = new Map(list.map((p) => [p.manifest.name, p]));
  const sorted = new Set();
  const visit = (pkg) => {
    for (const name of Object.keys(pkg.manifest.dependencies ?? {})) if (byName.has(name)) visit(byName.get(name));
    sorted.add(pkg);
  };
  list.forEach(visit);
  return [...sorted];
}

function published({ name, version }) {
  const result = spawnSync('npm', ['view', `${name}@${version}`, 'version'], { encoding: 'utf8' });
  if (result.status === 0) return result.stdout.trim() === version;
  if (result.stderr.includes('E404')) return false;
  throw new Error(`Could not ask the registry about ${name}: ${result.stderr}`);
}

function setVersion(version) {
  if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version ?? '')) throw new Error('Usage: release.mjs --set <version>');
  for (const { file, manifest } of packages) writeFileSync(file, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);
  console.log(`All packages are now ${version}.`);
}

function publish() {
  const versions = new Set(packages.map((p) => p.manifest.version));
  if (versions.size !== 1) throw new Error(`The packages must share one version, found ${[...versions].join(', ')}.`);
  const [version] = versions;
  // En una etiqueta, lo publicado debe ser lo que dice la etiqueta.
  const tag = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : undefined;
  if (tag && tag !== `v${version}`) throw new Error(`The tag ${tag} does not match version ${version}.`);

  const out = mkdtempSync(join(tmpdir(), 'sillar-release-'));
  const flags = ['--access', 'public', ...(dryRun ? ['--dry-run'] : []), ...(process.env.GITHUB_ACTIONS && !dryRun ? ['--provenance'] : []), ...(version.includes('-') ? ['--tag', 'next'] : [])];
  try {
    for (const { dir, manifest } of inOrder(packages)) {
      if (published(manifest)) {
        console.log(`skip     ${manifest.name}@${version}, already published`);
        continue;
      }
      // pnpm convierte "workspace:^" en la versión real; npm publica y sabe de OIDC.
      const report = JSON.parse(execFileSync('pnpm', ['pack', '--json', '--pack-destination', out], { cwd: dir, encoding: 'utf8' }));
      execFileSync('npm', ['publish', report.filename, ...flags], { cwd: out, stdio: 'inherit' });
      console.log(`${dryRun ? 'checked ' : 'published'} ${manifest.name}@${version}`);
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

if (args[0] === '--set') setVersion(args[1]);
else publish();
