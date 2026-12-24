/** Return a percentage on a common scale; invalid maxima never produce NaN/Infinity. */
export function normalizedScorePercent(raw: number, max: number): number | null {
  if (!Number.isFinite(raw) || !Number.isFinite(max) || max <= 0 || raw < 0 || raw > max) return null;
  return (raw / max) * 100;
}
