export const ENGINE_CONFIG = {
  rendering: {
    maxDevicePixelRation: 2,
  },

  animation: {
    maxDeltaSeconds: 0.05,
  },

  probe: {
    character: 'Q',
    fontSizePx: 48,
    positionX: 0.5,
    positionY: 0.25,
    edgePaddingPx: 0,
    angularSpeed: 1.3,
  },
} as const;
