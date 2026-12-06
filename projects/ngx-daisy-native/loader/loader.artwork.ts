import type { IconNode } from 'lucide';

/** Progress geometry sized to the native SVG renderer's 24-point view box. */
export function loaderArtwork(
  shape: 'spinner' | 'ring' | 'infinity',
  value: number | null,
): IconNode {
  if (shape === 'infinity') {
    return [['path', { d: 'M7 8c-6 0-6 8 0 8 4 0 6-8 10-8 6 0 6 8 0 8-4 0-6-8-10-8z' }]];
  }

  const radius = 9.5;
  const center = 12;
  const circle = { cx: center, cy: center, r: radius };
  const percent = value ?? 68;
  if (percent === 100) return [['circle', circle]];

  const artwork: IconNode = [['circle', { ...circle, 'stroke-opacity': 0.24 }]];
  if (percent > 0) {
    const angle = (percent / 100) * 2 * Math.PI;
    const x = center + radius * Math.sin(angle);
    const y = center - radius * Math.cos(angle);
    artwork.push([
      'path',
      {
        d: `M${center} ${center - radius} A${radius} ${radius} 0 ${percent > 50 ? 1 : 0} 1 ${x} ${y}`,
      },
    ]);
  }
  return artwork;
}
