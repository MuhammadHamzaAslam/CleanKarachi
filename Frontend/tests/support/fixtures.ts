import type { User } from '@/features/auth';

export const citizen: User = {
  id: 'user-1',
  name: 'Ali',
  email: 'ali@example.com',
  role: 'CITIZEN',
  language: 'en',
};

const photo = (name: string) => ({ url: `https://cdn.test/${name}.jpg` });

export const openJob = {
  id: 'job-1',
  status: 'OPEN',
  kind: 'GARBAGE_REPORT',
  category: 'HOUSEHOLD',
  priority: 'MEDIUM',
  description: 'Gali ke corner par kachra',
  address: 'Block 13, Gulshan',
  location: { lng: 67.11, lat: 24.93 },
  distanceM: 420,
  photos: [photo('before')],
  claimable: true,
  claimedByMe: false,
  claimExpiresAt: null,
  createdAt: '2026-12-25T09:00:00.000Z',
};
export const hazardousJob = { ...openJob, id: 'job-2', category: 'HAZARDOUS', claimable: false };
export const claimedJob = {
  ...openJob,
  status: 'CLAIMED',
  claimable: false,
  claimedByMe: true,
  claimExpiresAt: new Date(Date.now() + 18.5 * 3_600_000).toISOString(),
};
export const doneJob = {
  ...claimedJob,
  status: 'DONE',
  claimExpiresAt: null,
  completedAt: '2026-12-25T12:00:00.000Z',
  afterPhotos: [photo('after')],
};

export const reportDetail = {
  id: 'report-1',
  type: 'GARBAGE_REPORT',
  category: 'HOUSEHOLD',
  description: 'Gali ke corner par kachra',
  address: 'Block 13, Gulshan',
  location: { lng: 67.11, lat: 24.93 },
  status: 'SUBMITTED',
  photos: [photo('before')],
  recyclables: [],
  rejectionReason: null,
  createdAt: '2026-12-25T09:00:00.000Z',
  job: { id: 'job-1', status: 'OPEN', claimedAt: null, completedAt: null, afterPhotos: [] },
};
export const reportItem = {
  id: 'report-1',
  type: 'GARBAGE_REPORT',
  category: 'HOUSEHOLD',
  address: 'Block 13, Gulshan',
  status: 'SUBMITTED',
  photos: [photo('before')],
  job: { status: 'OPEN' },
  createdAt: '2026-12-25T09:00:00.000Z',
};

export const waterPoint = {
  id: 'place-1',
  name: 'Demo Water Point',
  type: 'WATER',
  address: 'Block 13',
  location: { lng: 67.11, lat: 24.93 },
  distanceM: 320,
  isDemo: true,
};
export const heat = {
  level: 'NORMAL',
  feelsLikeC: 27.4,
  simulated: false,
  advice: [],
  places: [waterPoint],
};
export const adminPlace = {
  id: 'place-1',
  name: 'Water Point',
  type: 'WATER',
  address: 'Block 13',
  location: { lng: 67.11, lat: 24.93 },
  isActive: true,
  isDemo: false,
  createdAt: '2026-12-25T09:00:00.000Z',
  updatedAt: '2026-12-25T09:00:00.000Z',
};
