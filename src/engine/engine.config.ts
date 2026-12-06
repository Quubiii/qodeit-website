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

    fontSizePx: 12,

    minSpeed: 4,
    maxSpeed: 16,

    minOpacity: 0.12,
    maxOpacity: 0.36,
  },
} as const;
