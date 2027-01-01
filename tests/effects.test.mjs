// Effects and sounds: on, replaceable and can be turned off. Requires "pnpm build".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dom } from './dom.mjs';

const played = [];
globalThis.AudioContext = class {
  currentTime = 0;
  sampleRate = 100;
  destination = {};
  param = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  createOscillator() {
    const node = { frequency: this.param(), connect: (next) => next, start: () => played.push(node.type), stop() {} };
    return node;
  }
  createGain() {
    return { gain: this.param(), connect: (next) => next };
  }
  createBufferSource() {
    return { connect: (next) => next, start: () => played.push('noise'), stop() {} };
  }
  createBuffer() {
    return { getChannelData: () => new Float32Array(100) };
  }
};

const core = await import('@sillarui/core');
const count = (run) => {
  played.length = 0;
  run();
  return played.length;
};
const click = (element) => element.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));

test('sounds play by default and can be turned off', () => {
  assert.equal(count(() => core.playSound('success')), 3);
  document.documentElement.dataset.sound = 'off';
  assert.equal(count(() => core.playSound('success')), 0);
  delete document.documentElement.dataset.sound;
});

test('every sound can be replaced, silenced and repacked', () => {
  for (const name of core.soundNames()) assert.ok(count(() => core.playSound(name)) > 0, name);
  core.registerSound('mine', [{ freq: 100 }, { freq: 200 }]);
  assert.equal(count(() => core.playSound('mine')), 2);
  core.registerSound('mine', []);
  assert.equal(count(() => core.playSound('mine')), 0);
  core.useSoundPack('retro');
  core.playSound('click');
  assert.equal(played.at(-1), 'square');
  core.useSoundPack('default');
});

test('elements ask for their own sound and animation', () => {
  core.enableFeedback();
  document.body.innerHTML = '<button class="sl-button" id="plain">a</button><button id="own" data-sl-sound="complete" data-sl-click="shake">b</button><button class="sl-button" id="mute" data-sl-sound="">c</button>';
  const [plain, own, mute] = document.body.children;
  assert.equal(count(() => click(plain)), 1);
  assert.equal(count(() => click(own)), 4);
  assert.equal(own.getAttribute('data-animating'), 'shake');
  assert.equal(count(() => click(mute)), 0);
  core.configureFeedback({ sounds: false });
  assert.equal(count(() => click(plain)), 0);
  core.configureFeedback({ sounds: true });
});

test('minimal motion stops animations and particles', () => {
  document.body.innerHTML = '<p>x</p>';
  core.burst(0, 0, { count: 4 });
  assert.equal(document.querySelectorAll('.sl-particle').length, 4);
  document.documentElement.dataset.motion = 'minimal';
  core.burst(0, 0, { count: 4 });
  core.animate(document.querySelector('p'), 'shake');
  assert.equal(document.querySelectorAll('.sl-particle').length, 4);
  assert.equal(document.querySelector('p').hasAttribute('data-animating'), false);
  delete document.documentElement.dataset.motion;
});

test('every animation name has a style', () => {
  const css = readFileSync(new URL('../packages/styles/parts/motion.css', import.meta.url), 'utf8');
  for (const name of ['shake', 'bounce', 'pulse', 'wiggle', 'tada', 'heartbeat', 'flash', 'jelly', 'swing', 'rubber']) assert.ok(css.includes(`[data-animating='${name}']`), name);
});
