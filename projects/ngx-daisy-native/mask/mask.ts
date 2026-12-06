import { Directive, computed, input } from '@angular/core';

interface Point {
  readonly x: number;
  readonly y: number;
}

export type DsyMaskShape =
  | 'squircle'
  | 'heart'
  | 'hexagon'
  | 'hexagon-2'
  | 'decagon'
  | 'pentagon'
  | 'diamond'
  | 'square'
  | 'circle'
  | 'star'
  | 'star-2'
  | 'triangle'
  | 'triangle-2'
  | 'triangle-3'
  | 'triangle-4';

export type DsyMaskHalf = 'none' | 'first' | 'second';

function points(position: readonly (readonly [number, number])[]): Point[] {
  return position.map(([x, y]) => ({ x, y }));
}

function radial(sides: number, angle: number, inner = 1): Point[] {
  return Array.from({ length: sides }, (_, index) => {
    const radians = ((angle + (360 * index) / sides) * Math.PI) / 180;
    const scale = 50 * (index % 2 ? inner : 1);
    return { x: 50 + scale * Math.cos(radians), y: 50 + scale * Math.sin(radians) };
  });
}

const shapes: Record<DsyMaskShape, readonly Point[]> = {
  squircle: radial(32, 0).map(({ x, y }) => ({
    x: 50 + 50 * Math.sign(x - 50) * Math.sqrt(Math.abs((x - 50) / 50)),
    y: 50 + 50 * Math.sign(y - 50) * Math.sqrt(Math.abs((y - 50) / 50)),
  })),
  heart: points([
    [50, 16],
    [36, 3],
    [20, 0],
    [7, 8],
    [0, 24],
    [0, 42],
    [8, 59],
    [20, 74],
    [36, 89],
    [50, 100],
    [64, 89],
    [80, 74],
    [92, 59],
    [100, 42],
    [100, 24],
    [93, 8],
    [80, 0],
    [64, 3],
  ]),
  hexagon: radial(6, -90),
  'hexagon-2': radial(6, 0),
  decagon: radial(10, -90),
  pentagon: radial(5, -90),
  diamond: points([
    [50, 0],
    [100, 50],
    [50, 100],
    [0, 50],
  ]),
  square: points([
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ]),
  circle: radial(36, 0),
  star: radial(10, -90, 0.42),
  'star-2': radial(10, -90, 0.58),
  triangle: points([
    [50, 0],
    [100, 100],
    [0, 100],
  ]),
  'triangle-2': points([
    [0, 0],
    [100, 0],
    [50, 100],
  ]),
  'triangle-3': points([
    [0, 50],
    [100, 0],
    [100, 100],
  ]),
  'triangle-4': points([
    [0, 0],
    [100, 50],
    [0, 100],
  ]),
};

function maskHalf(points: readonly Point[], half: 'first' | 'second'): Point[] {
  const inside = (point: Point) => (half === 'first' ? point.x <= 50 : point.x >= 50);
  const result: Point[] = [];
  let previous = points[points.length - 1];
  for (const point of points) {
    if (inside(previous) !== inside(point)) {
      const fraction = (50 - previous.x) / (point.x - previous.x);
      result.push({ x: 50, y: previous.y + fraction * (point.y - previous.y) });
    }
    if (inside(point)) result.push(point);
    previous = point;
  }
  return result;
}

function percent(value: number) {
  return Math.round(Math.min(100, Math.max(0, value)) * 100) / 100 + '%';
}

/** Apply a native clip path to an image or a decorative native view. */
@Directive({
  selector: '[dsyMask]',
  standalone: true,
  host: { '[style.clipPath]': 'clip()' },
})
export class DsyMask {
  readonly shape = input<DsyMaskShape>('squircle');
  readonly half = input<DsyMaskHalf>('none');
  protected readonly clip = computed(() => {
    const shape = this.shape();
    const half = this.half();
    if (shape === 'square' && half === 'none') return null;
    const points = half === 'none' ? shapes[shape] : maskHalf(shapes[shape], half);
    return 'polygon(' + points.map(({ x, y }) => percent(x) + ' ' + percent(y)).join(', ') + ')';
  });
}
