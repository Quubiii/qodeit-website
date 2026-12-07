export interface Particle {
  x: number;
  y: number;

  velocityX: number;
  velocityY: number;

  offsetX: number;
  offsetY: number;

  depth: number;
  fontSizePx: number;

  character: string;
  color: string;
  opacity: number;

  hoverIntensity: number;
}
