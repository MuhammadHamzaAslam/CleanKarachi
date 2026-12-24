import { describe, expect, it } from 'vitest';
import { formatRelativeTime, formatTimeLeft } from './format';
import { thumbnailUrl } from './photo';

const now = new Date('2026-12-25T12:00:00Z');

describe('time text', () => {
  it('describes the past in both languages', () => {
    expect(formatRelativeTime('2026-12-25T10:00:00Z', 'en', now)).toBe('2 hours ago');
    expect(formatRelativeTime('2026-12-25T10:00:00Z', 'roman-ur', now)).toBe('2 ghante pehle');
    expect(formatRelativeTime('2026-12-25T11:00:00Z', 'roman-ur', now)).toBe('1 ghanta pehle');
    expect(formatRelativeTime('2026-12-25T11:59:50Z', 'roman-ur', now)).toBe('abhi abhi');
    expect(formatRelativeTime('nonsense', 'en', now)).toBe('');
  });

  it('never rounds the remaining time up', () => {
    expect(formatTimeLeft('2026-12-26T06:59:00Z', 'en', now)).toBe('18 hours left');
    expect(formatTimeLeft('2026-12-25T12:30:00Z', 'roman-ur', now)).toBe('30 minute baqi');
    expect(formatTimeLeft('2026-12-25T11:00:00Z', 'en', now)).toBe('less than a minute left');
  });
});

describe('thumbnailUrl', () => {
  it('resizes Cloudinary images only', () => {
    expect(thumbnailUrl('https://res.cloudinary.com/x/image/upload/v1/a.jpg', 200)).toBe(
      'https://res.cloudinary.com/x/image/upload/c_limit,w_200,q_auto,f_auto/v1/a.jpg',
    );
    expect(thumbnailUrl('https://cdn.test/a.jpg', 200)).toBe('https://cdn.test/a.jpg');
  });
});
