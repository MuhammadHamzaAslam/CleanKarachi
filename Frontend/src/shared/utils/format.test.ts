import { describe, expect, it } from 'vitest';
import { formatDistance, roundCoord, safeNextPath } from './format';

describe('safeNextPath', () => {
  it('accepts internal paths', () => {
    expect(safeNextPath('/cleanups/123')).toBe('/cleanups/123');
    expect(safeNextPath('/activity?tab=cleanups')).toBe('/activity?tab=cleanups');
  });

  it('rejects external and protocol-relative paths', () => {
    expect(safeNextPath('https://evil.com')).toBeNull();
    expect(safeNextPath('//evil.com')).toBeNull();
    expect(safeNextPath('/\\evil.com')).toBeNull();
    expect(safeNextPath('javascript:alert(1)')).toBeNull();
    expect(safeNextPath('')).toBeNull();
    expect(safeNextPath(null)).toBeNull();
  });
});

describe('formatDistance', () => {
  it('shows metres under 1 km and kilometres above', () => {
    expect(formatDistance(320)).toBe('320 m');
    expect(formatDistance(999)).toBe('999 m');
    expect(formatDistance(2400)).toBe('2.4 km');
    expect(formatDistance(-1)).toBe('');
  });
});

describe('roundCoord', () => {
  it('rounds to 4 decimals', () => {
    expect(roundCoord(24.86071234)).toBe(24.8607);
    expect(roundCoord(67.00119999)).toBe(67.0012);
  });
});
