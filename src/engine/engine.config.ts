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

  drift: {
    minAmplitudeRad: 0.12,
    maxAmplitudeRad: 0.5,

    minAngularSpeed: 0.2,
    maxAngularSpeed: 0.65,
  },

  shapeSampling: {
    resolutionPx: 256,
    spacingPx: 6,
    alphaThreshold: 128,
  },

  attraction: {
    angularFrequency: 3.5,
  },

  formation: {
    viewportRatio: 0.7,
    maxSizePx: 520,
    maxParticleShare: 0.8,

    minFontSizePx: 6,
    maxFontSizePx: 18,
    opacity: 0.9,

    appearanceResponsePerSecond: 5,
  },

  intro: {
    chaosDurationSeconds: 2.5,
  },
} as const;
