export interface Particle {
  x: number;
  y: number;

  velocityX: number;
  velocityY: number;

  baseDirectionRad: number;
  speedPxPerSecond: number;

  driftPhaseRad: number;
  driftAmplitudeRad: number;
  driftAngularSpeed: number;

  offsetX: number;
  offsetY: number;

  depth: number;

  baseFontSizePx: number;
  baseOpacity: number;

  fontSizePx: number;
  opacity: number;

  character: string;
  color: string;

  hoverIntensity: number;
}
