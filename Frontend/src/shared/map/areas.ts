import type { LatLng } from '@/shared/domain/schemas';

/** Rough middle of the city. Used for city-wide views, never as the user's position. */
export const CITY_CENTER: LatLng = { lat: 24.9, lng: 67.05 };
export const CITY_RADIUS_M = 10_000;

/** Approximate centres, for people on a computer without GPS. Names are the same in both languages. */
export const AREAS: ReadonlyArray<LatLng & { name: string }> = [
  { name: 'Clifton', lat: 24.8138, lng: 67.03 },
  { name: 'DHA', lat: 24.8043, lng: 67.0642 },
  { name: 'Gulshan-e-Iqbal', lat: 24.92, lng: 67.0971 },
  { name: 'Gulistan-e-Johar', lat: 24.9137, lng: 67.1256 },
  { name: 'Korangi', lat: 24.83, lng: 67.13 },
  { name: 'Landhi', lat: 24.845, lng: 67.187 },
  { name: 'Liaquatabad', lat: 24.907, lng: 67.046 },
  { name: 'Lyari', lat: 24.872, lng: 66.997 },
  { name: 'Malir', lat: 24.893, lng: 67.2 },
  { name: 'Nazimabad', lat: 24.9115, lng: 67.0305 },
  { name: 'North Karachi', lat: 24.985, lng: 67.065 },
  { name: 'North Nazimabad', lat: 24.9372, lng: 67.0423 },
  { name: 'Orangi Town', lat: 24.952, lng: 66.997 },
  { name: 'PECHS', lat: 24.8697, lng: 67.063 },
  { name: 'Saddar', lat: 24.8556, lng: 67.0227 },
];
