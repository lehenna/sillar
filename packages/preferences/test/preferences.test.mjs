import assert from 'node:assert/strict';
import test from 'node:test';
import { attributes, defaults, headScript, parse, serialize } from '../dist/index.js';

test('only what differs and is valid survives the cookie', () => {
  const prefs = { ...defaults, theme: 'dark', sound: 'off' };
  assert.equal(serialize(prefs), 'theme.dark,sound.off');
  assert.deepEqual(parse(`a=1; prefs=${serialize(prefs)}`), prefs);
  assert.deepEqual(parse('prefs=theme.<script>,motion.fast,junk'), defaults);
});

test('sounds are on, and quiet, unless changed', () => {
  assert.equal(parse('').volume, 'medium');
  assert.equal(parse('').sound, 'on');
  assert.equal(parse('prefs=sound.off').sound, 'off');
});

test('the server writes only what it knows', () => {
  assert.deepEqual(attributes(defaults), {});
  assert.deepEqual(attributes({ ...defaults, contrast: 'more', motion: 'minimal' }), { 'data-contrast': 'more', 'data-motion': 'minimal' });
});

test('the cookie name cannot close the script', () => {
  assert.ok(!headScript('</script>').includes('</script>'));
});
