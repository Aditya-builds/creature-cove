/** Budgets for a 4 GB GPU and integrated-class laptops. */
export const PERFORMANCE = {
  maxDpr: 1.5,
  shadowMapSize: 2048,
  shadowBias: -0.00045,
  shadowNormalBias: 0.05,
  shadowExtent: 36,
  shadowFar: 96,
  fogNear: 78,
  fogFar: 176,
  waterSize: 168,
  waterSegments: 46,
  terrainRings: 26,
  terrainSegments: 68,
  skirtRings: 5,
} as const;
