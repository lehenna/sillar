/** Runs a named animation on any element, without touching the tree. */
export type Animation = 'shake' | 'bounce' | 'pulse' | 'wiggle' | 'tada' | 'heartbeat' | 'flash' | 'jelly' | 'swing' | 'rubber' | (string & {});

const still = () => document.documentElement.dataset.motion === 'minimal';

export function animate(element: Element, name: Animation) {
  if (still()) return;
  element.removeAttribute('data-animating');
  void (element as HTMLElement).offsetWidth; // restarts the animation
  element.setAttribute('data-animating', name);
  element.addEventListener('animationend', () => element.removeAttribute('data-animating'), { once: true });
}

export interface BurstOptions {
  count?: number;
  /** Distance in pixels. */
  spread?: number;
  /** Each particle picks one at random. */
  colors?: string[];
  /** An emoji or text instead of confetti. */
  shape?: string;
}

/** Particles from a point on the screen. They live in <body> and remove themselves. */
export function burst(x: number, y: number, { count = 18, spread = 90, colors, shape }: BurstOptions = {}) {
  if (still()) return;
  // Cap: more particles do not look better and they do cost.
  count = Math.min(count, 80);
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'sl-particle';
    bit.setAttribute('aria-hidden', 'true');
    bit.textContent = shape ?? '';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const distance = spread * (0.5 + Math.random() / 2);
    bit.style.cssText = `left:${x}px;top:${y}px;--sl-dx:${Math.cos(angle) * distance}px;--sl-dy:${Math.sin(angle) * distance}px`;
    if (colors) bit.style.setProperty('--sl-particle-color', colors[i % colors.length]!);
    else bit.style.setProperty('--sl-hue', String((i * 360) / count));
    bit.addEventListener('animationend', () => bit.remove());
    document.body.append(bit);
  }
}
