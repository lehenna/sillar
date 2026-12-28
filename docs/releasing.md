# Releasing

All packages share one version and are published together by [release.yml](../.github/workflows/release.yml).

## Publish a version

1. `node scripts/release.mjs --set 1.1.0`, then commit as `chore(release): new version 1.1.0` and push to `main`.
2. On GitHub: **Releases → Draft a new release**, create the tag `v1.1.0` on `main` and publish it.

The repository must stay public, so that npm can attach provenance to each package.

The workflow checks that the tag matches the version, runs `pnpm check` and publishes. Versions already on npm are skipped, so a run that failed halfway can be run again. A published version can never be reused.

To rehearse, run the workflow by hand from **Actions → Release → Run workflow**, leaving *dry-run* on.

## Publishing without a token

npm can configure trusted publishing for packages that already exist, so no token is needed. A new configuration expires if it does not publish soon, so set it up right before a release. With npm 11.15 or later, signed in with `npm login`:

```sh
for p in tokens styles preferences core react vue astro i18n session config; do
  npm trust github "@lehenna/$p" --file release.yml --repo lehenna/sillar --allow-publish --yes
  sleep 2
done
```

Then delete the `NPM_TOKEN` secret, if there is one, and revoke the token in npm. A new package cannot use this yet: publish its first version with a short-lived granular token in that secret.
