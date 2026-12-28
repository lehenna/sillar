import assert from 'node:assert/strict';
import test from 'node:test';
import { Button, count, detectSeason, formatBytes, html, registry, slugify, themeScript } from '../dist/index.js';

test('formats', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(count(2, 'file'), '2 files');
  assert.equal(slugify('  Canción Número 2! '), 'cancion-numero-2');
});

test('festivities win over seasons and may cross the new year', () => {
  assert.equal(detectSeason(new Date(2026, 9, 31)), 'halloween');
  assert.equal(detectSeason(new Date(2027, 0, 3)), 'christmas');
  assert.equal(detectSeason(new Date(2027, 0, 8)), 'winter');
});

test('a busy button cannot be used', () => {
  assert.match(html(Button, { busy: true }), /<button[^>]* disabled/);
  assert.doesNotMatch(html(Button, { busy: true, href: '/x' }), /href/);
});

test('component names are unique', () => {
  assert.equal(new Set(registry.map((c) => c.name)).size, registry.length);
});

test('the theme key cannot close the script', () => {
  assert.ok(!themeScript('</script>').includes('</script>'));
});
