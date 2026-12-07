export const ENGINE_CONFIG = {
  rendering: {
    maxDevicePixelRation: 2,
  },

  animation: {
    maxDeltaSeconds: 0.05,
  },

  particles: {
    characters: '01Q#@%*+:;;.-/<>[]{}',

    pixelsPerParticle: 900,
    maxCount: 1800,

    minFontSizePx: 6,
    maxFontSizePx: 18,

    minSpeed: 4,
    maxSpeed: 12,

    minOpacity: 0.12,
    maxOpacity: 0.28,

    depthDistribution: 2,
  },

  interaction: {
    radiusPx: 125,
    maxDisplacementPx: 8,
    opacityBoost: 1,
    responsePerSecond: 6,
  },
} as const;
