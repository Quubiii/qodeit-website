import type { ShapePoint, ShapeSamplingOptions } from './shape.types';

export async function sampleShape(
  imageUrl: string,
  options: ShapeSamplingOptions,
): Promise<ShapePoint[]> {
  const { resolutionPx, spacingPx, alphaThreshold } = options;

  if (!Number.isInteger(resolutionPx) || resolutionPx <= 0) {
    throw new Error('Sampling resolution must be a positive integer');
  }

  if (!Number.isInteger(spacingPx) || spacingPx <= 0) {
    throw new Error('Sampling spacing must be a positive integer.');
  }

  if (!Number.isInteger(alphaThreshold) || alphaThreshold < 1 || alphaThreshold > 255) {
    throw new Error('Alpha threshold must be an integer between 1 and 255.');
  }

  const image = new Image();

  image.src = imageUrl;

  await image.decode();

  const canvas = document.createElement('canvas');

  canvas.width = resolutionPx;
  canvas.height = resolutionPx;

  const context = canvas.getContext('2d');

  if (context === null) {
    throw new Error('Failed to create shape sampling context.');
  }

  const scale = resolutionPx / Math.max(image.naturalWidth, image.naturalHeight);

  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;

  const offsetX = (resolutionPx - drawWidth) / 2;
  const offsetY = (resolutionPx - drawHeight) / 2;

  context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

  const { data } = context.getImageData(0, 0, resolutionPx, resolutionPx);

  const points: ShapePoint[] = [];

  const start = Math.floor(spacingPx / 2);

  for (let y = start; y < resolutionPx; y += spacingPx) {
    for (let x = start; x < resolutionPx; x += spacingPx) {
      const alphaIndex = (y * resolutionPx + x) * 4 + 3;
      const alpha = data[alphaIndex] ?? 0;

      if (alpha < alphaThreshold) {
        continue;
      }

      points.push({
        x: (x + 0.5) / resolutionPx - 0.5,
        y: (y + 0.5) / resolutionPx - 0.5,
      });
    }
  }

  return points;
}
