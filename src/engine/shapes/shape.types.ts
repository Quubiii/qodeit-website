export interface ShapePoint {
  readonly x: number;
  readonly y: number;
}

export interface ShapeSamplingOptions {
  readonly resolutionPx: number;
  readonly spacingPx: number;
  readonly alphaThreshold: number;
}
