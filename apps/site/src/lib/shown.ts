const brush = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;

/** Un color como se ve dentro de un elemento, en #rrggbb: el tema puede escribirlo de cualquier forma. */
export function shownColor(scope: Element, name: string): string {
  if (!getComputedStyle(scope).getPropertyValue(`--sl-${name}`).trim()) return '';
  const probe = scope.appendChild(document.createElement('i'));
  probe.style.color = `var(--sl-${name})`;
  const color = getComputedStyle(probe).color;
  probe.remove();
  brush.clearRect(0, 0, 1, 1);
  brush.fillStyle = color;
  brush.fillRect(0, 0, 1, 1);
  return `#${[...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}
