import type { ShapePoint } from './shape.types';

export function selectShapePoints(
  points: readonly ShapePoint[],
  maxCount: number,
): readonly ShapePoint[] {
  if (maxCount <= 0) {
    return [];
  }

  if (maxCount >= points.length) {
    return points;
  }

  const remaining = points.map((point) => ({
    point,
    distanceSquared: Infinity,
  }));

  const selected: ShapePoint[] = [];

  let nextIndex = 0;

  while (selected.length < maxCount) {
    const [candidate] = remaining.splice(nextIndex, 1);

    if (candidate === undefined) {
      break;
    }

    selected.push(candidate.point);

    let farthestDistanceSquared = -1;

    for (const [index, entry] of remaining.entries()) {
      const dx = entry.point.x - candidate.point.x;
      const dy = entry.point.y - candidate.point.y;

      const distanceSquared = dx * dx + dy * dy;

      entry.distanceSquared = Math.min(entry.distanceSquared, distanceSquared);

      if (entry.distanceSquared > farthestDistanceSquared) {
        farthestDistanceSquared = entry.distanceSquared;
        nextIndex = index;
      }
    }
  }

  return selected;
}
