/*
 * Sonidos sintetizados: sin archivos que descargar y todos reemplazables. El
 * navegador solo los deja sonar después de que la persona toca la página.
 */

/** Una nota. "to" desliza el tono; "noise" es un soplo en vez de un tono. */
export interface Note {
  freq: number;
  at?: number;
  length?: number;
  to?: number;
  wave?: OscillatorType | 'noise';
  gain?: number;
}

export type Tune = Note[];

const chord = (freqs: number[], step: number, length = 0.1): Tune => freqs.map((freq, i) => ({ freq, at: i * step, length }));

const base = {
  click: [{ freq: 520, length: 0.04 }],
  press: [{ freq: 240, to: 180, length: 0.05 }],
  hover: [{ freq: 1200, length: 0.015, gain: 0.3 }],
  select: [{ freq: 700, to: 900, length: 0.05 }],
  'toggle-on': [{ freq: 520, to: 780, length: 0.08 }],
  'toggle-off': [{ freq: 620, to: 380, length: 0.08 }],
  open: chord([392, 523], 0.05, 0.08),
  close: chord([523, 392], 0.05, 0.07),
  notify: chord([784, 988], 0.08, 0.11),
  success: chord([523, 659, 784], 0.08),
  complete: chord([523, 659, 784, 1047], 0.09, 0.14),
  warning: chord([440, 440], 0.14, 0.09),
  error: [{ freq: 220, length: 0.12, wave: 'square', gain: 0.5 }, { freq: 165, at: 0.11, length: 0.18, wave: 'square', gain: 0.5 }],
  delete: [{ freq: 300, to: 90, length: 0.18, wave: 'sawtooth', gain: 0.4 }],
  copy: chord([988, 1319], 0.05, 0.05),
  upload: [{ freq: 300, to: 1100, length: 0.25 }],
  download: [{ freq: 1100, to: 300, length: 0.25 }],
  send: [{ freq: 1, length: 0.18, wave: 'noise', gain: 0.5 }, { freq: 500, to: 1400, length: 0.16, gain: 0.4 }],
  pop: [{ freq: 420, to: 840, length: 0.06 }],
  swoosh: [{ freq: 1, length: 0.22, wave: 'noise', gain: 0.6 }],
  tick: [{ freq: 1500, length: 0.012, gain: 0.5 }],
  drop: [{ freq: 200, to: 80, length: 0.14 }],
  // Cada superficie tiene su voz: se reconoce sin mirar.
  'dialog-open': chord([392, 587], 0.05, 0.1),
  'dialog-close': chord([587, 392], 0.04, 0.07),
  'drawer-open': [{ freq: 260, to: 520, length: 0.16 }, { freq: 1, length: 0.14, wave: 'noise', gain: 0.25 }],
  'drawer-close': [{ freq: 520, to: 240, length: 0.13 }],
  'sheet-open': [{ freq: 180, to: 440, length: 0.18, wave: 'triangle' }],
  'sheet-close': [{ freq: 440, to: 160, length: 0.14, wave: 'triangle' }],
  'confirm-open': chord([466, 370], 0.11, 0.13),
  'confirm-close': chord([370, 466], 0.04, 0.06),
  'command-open': chord([659, 880, 1175], 0.035, 0.06),
  'command-close': chord([880, 659], 0.035, 0.05),
  'menu-open': [{ freq: 640, to: 760, length: 0.05, gain: 0.7 }],
  'popover-open': [{ freq: 560, to: 680, length: 0.06, gain: 0.7 }],
  tab: [{ freq: 880, length: 0.03, gain: 0.7 }],
  expand: [{ freq: 440, to: 660, length: 0.08, gain: 0.7 }],
  collapse: [{ freq: 660, to: 440, length: 0.07, gain: 0.7 }],
  nudge: [{ freq: 150, length: 0.07, wave: 'square', gain: 0.4 }, { freq: 150, at: 0.09, length: 0.07, wave: 'square', gain: 0.4 }],
  grab: [{ freq: 300, to: 420, length: 0.04, gain: 0.6 }],
  release: [{ freq: 420, to: 260, length: 0.05, gain: 0.6 }],
  maximize: chord([523, 1047], 0.04, 0.07),
  restore: chord([1047, 523], 0.04, 0.07),
} satisfies Record<string, Tune>;

export type Sound = keyof typeof base | (string & {});

/** Un paquete cambia el timbre de todos los sonidos a la vez. */
export interface SoundPack {
  wave?: OscillatorType;
  pitch?: number;
  length?: number;
}

export const soundPacks: Record<string, SoundPack> = {
  default: {},
  soft: { wave: 'sine', pitch: 0.75, length: 1.3 },
  glass: { wave: 'triangle', pitch: 1.6, length: 1.8 },
  wood: { wave: 'triangle', pitch: 0.5, length: 0.7 },
  retro: { wave: 'square', pitch: 1, length: 0.9 },
};

const tunes = new Map<string, Tune>(Object.entries(base));
let pack: SoundPack = {};
let master = 1;

export const soundNames = () => [...tunes.keys()];
/** Añade un sonido o reemplaza uno de los incluidos; [] lo silencia. */
export const registerSound = (name: string, tune: Tune) => void tunes.set(name, tune);
export const useSoundPack = (next: string | SoundPack) => void (pack = typeof next === 'string' ? (soundPacks[next] ?? {}) : next);
export const setVolume = (value: number) => void (master = Math.min(Math.max(value, 0), 4));

const LEVELS: Record<string, number> = { low: 0.4, medium: 1, high: 2 };

let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;

function source(audio: AudioContext, note: Note, start: number, length: number): AudioScheduledSourceNode {
  if (note.wave === 'noise') {
    noise ??= (() => {
      const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    })();
    const node = audio.createBufferSource();
    node.buffer = noise;
    return node;
  }
  const oscillator = audio.createOscillator();
  const scale = pack.pitch ?? 1;
  oscillator.type = pack.wave ?? note.wave ?? 'sine';
  oscillator.frequency.setValueAtTime(note.freq * scale, start);
  if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to * scale, start + length);
  return oscillator;
}

export function playSound(name: Sound, volume = 0.06) {
  if (typeof document === 'undefined' || typeof AudioContext === 'undefined') return;
  const { sound, volume: level = 'medium' } = document.documentElement.dataset;
  const tune = tunes.get(name);
  if (sound === 'off' || !tune) return;
  // Antes del primer gesto el navegador avisa y no suena: mejor no intentarlo.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  context ??= new AudioContext();
  for (const note of tune) {
    const start = context.currentTime + (note.at ?? 0) * (pack.length ?? 1);
    const length = (note.length ?? 0.08) * (pack.length ?? 1);
    const node = source(context, note, start, length);
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume * master * (LEVELS[level] ?? 1) * (note.gain ?? 1), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    node.connect(gain).connect(context.destination);
    node.start(start);
    node.stop(start + length);
  }
}
