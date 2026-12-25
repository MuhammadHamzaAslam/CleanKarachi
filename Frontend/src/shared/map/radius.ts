export const RADII = ['2000', '5000', '10000'] as const;

/** A zoom that shows about the whole search circle. */
export function radiusZoom(radiusM: number): number {
  if (radiusM > 5000) return 12;
  return radiusM > 2000 ? 13 : 14;
}
