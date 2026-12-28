/** Lanza una animación con nombre sobre cualquier elemento, sin tocar el árbol. */
export type Animation = 'shake' | 'bounce' | 'pulse' | 'wiggle' | 'tada' | 'heartbeat' | 'flash' | 'jelly' | 'swing' | 'rubber' | (string & {});

const still = () => document.documentElement.dataset.motion === 'minimal';

export function animate(element: Element, name: Animation) {
  if (still()) return;
  element.removeAttribute('data-animating');
  void (element as HTMLElement).offsetWidth; // reinicia la animación
  element.setAttribute('data-animating', name);
  element.addEventListener('animationend', () => element.removeAttribute('data-animating'), { once: true });
}

export interface BurstOptions {
  count?: number;
  /** Distancia en píxeles. */
  spread?: number;
  /** Cada partícula toma uno al azar. */
  colors?: string[];
  /** Un emoji o texto en vez de papelitos. */
  shape?: string;
}

/** Partículas desde un punto de la pantalla. Viven en <body> y se borran solas. */
export function burst(x: number, y: number, { count = 18, spread = 90, colors, shape }: BurstOptions = {}) {
  if (still()) return;
  // Tope: más partículas no se ven mejor y sí cuestan.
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
