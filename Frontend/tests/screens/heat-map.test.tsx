import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setSimulatedLevel } from '@/features/heat/simulation';
import { flags } from '@/shared/config/flags';
import { fail, ok, onGet, page } from '../msw/api';
import { citizen, heat, waterPoint } from '../support/fixtures';
import { renderApp } from '../support/renderApp';

const here = { lat: 24.93, lng: 67.11 };
const jobPoint = {
  id: 'job-1',
  kind: 'JOB',
  location: { lng: 67.11, lat: 24.93 },
  status: 'OPEN',
  category: 'HOUSEHOLD',
};
const waterOnMap = {
  id: 'place-1',
  kind: 'WATER',
  location: { lng: 67.11, lat: 24.93 },
  name: 'Demo Water Point',
  isDemo: true,
};

afterEach(() => {
  act(() => setSimulatedLevel(null));
  vi.restoreAllMocks();
});

const strip = () => screen.findByRole('region', { name: 'Heat, water and shade' });

describe('heat', () => {
  it('shows a guest the level, the advice and the places of the server (T19)', async () => {
    onGet('/heat', () =>
      ok({ ...heat, level: 'DANGER', feelsLikeC: 43, advice: ['Paani piyen', 'Dhoop se bachein'] }),
    );
    onGet('/places/nearby', () => page([waterPoint]));
    renderApp('/heat', { location: here });
    const region = await strip();
    expect(await within(region).findByText('Dangerous heat')).toBeVisible();
    expect(within(region).getByText('43°')).toBeVisible();
    expect(within(region).getByText('Paani piyen.')).toBeVisible();
    expect(within(region).queryByText('Simulated')).toBeNull();
    expect(await screen.findByText('320 m, Water, Block 13')).toBeVisible();
    expect(screen.getByText('Demo')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Directions to Demo Water Point' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/dir/?api=1&destination=24.93,67.11',
    );
  });

  it('keeps the places when the temperature is unknown (T20)', async () => {
    onGet('/heat', () =>
      ok({ ...heat, level: 'UNKNOWN', feelsLikeC: null, advice: ['Paani piyen'] }),
    );
    onGet('/places/nearby', () => page([waterPoint]));
    renderApp('/heat', { location: here });
    expect(await within(await strip()).findByText('Not known')).toBeVisible();
    expect(await screen.findByText('Demo Water Point')).toBeVisible();
  });

  it('offers a retry and leaves the rest of the page usable when it fails', async () => {
    onGet('/heat', () => fail(500, 'INTERNAL_ERROR'));
    renderApp('/', { user: citizen });
    expect(await screen.findByText('The heat data did not arrive.')).toBeVisible();
    expect(screen.getAllByRole('link', { name: 'New report' })[0]).toBeVisible();
  });

  it('asks for a simulated level only with the demo control, and marks it (T21)', async () => {
    const asked: Array<string | null> = [];
    onGet('/heat', ({ request }) => {
      const simulate = new URL(request.url).searchParams.get('simulate');
      asked.push(simulate);
      return ok(simulate ? { ...heat, level: simulate, feelsLikeC: 43, simulated: true } : heat);
    });
    vi.spyOn(flags, 'demoControls', 'get').mockReturnValue(true);
    const { user } = renderApp('/heat', { location: here });
    await user.selectOptions(await screen.findByLabelText('Demo heat'), 'DANGER');
    expect(await screen.findByText('Simulated')).toBeVisible();
    expect(asked).toEqual([null, 'DANGER']);
  });

  it('has no demo control by default', async () => {
    renderApp('/heat', { location: here });
    await within(await strip()).findByText('27.4°');
    expect(screen.queryByLabelText('Demo heat')).toBeNull();
  });

  it('filters by type and widens the search', async () => {
    const queries: string[] = [];
    onGet('/places/nearby', ({ request }) => {
      const { searchParams } = new URL(request.url);
      queries.push(`${searchParams.get('type')} ${searchParams.get('radiusM')}`);
      return page([]);
    });
    const { user, url } = renderApp('/heat', { location: here });
    await user.click(await screen.findByRole('button', { name: 'Shade' }));
    await user.click(await screen.findByRole('button', { name: 'Search a wider area' }));
    await waitFor(() => expect(queries).toEqual(['null 2000', 'SHADE 2000', 'SHADE 5000']));
    expect(url()).toBe('/heat?type=SHADE&radius=5000');
  });

  it('does not show distances before a place is chosen', async () => {
    onGet('/places/nearby', () => page([waterPoint]));
    const { user } = renderApp('/heat');
    expect(await screen.findByText('Water, Block 13')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Choose your place' }));
    await user.selectOptions(await screen.findByLabelText('Choose an area'), 'Clifton');
    await user.click(screen.getByRole('button', { name: 'Use this place' }));
    expect(await screen.findByText('320 m, Water, Block 13')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Place: Clifton. Change it' })).toBeVisible();
  });
});

describe('public map', () => {
  it('shows a guest every layer, and hides one on request', async () => {
    onGet('/map/public', () => ok({ points: [jobPoint, waterOnMap] }));
    const { user } = renderApp('/map', { location: here });
    const list = await screen.findByRole('list', { name: 'Points on the map' });
    expect(await within(list).findByText('Household')).toBeVisible();
    expect(within(list).getByText('Demo Water Point')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /^Garbage/ }));
    expect(within(list).queryByText('Household')).toBeNull();
    expect(screen.queryByRole('button', { name: /pin Household/ })).toBeNull();
  });

  it('opens an open job, but not one that somebody else took', async () => {
    const claimed = { ...jobPoint, id: 'job-2', status: 'CLAIMED', category: 'ORGANIC' };
    onGet('/map/public', () => ok({ points: [jobPoint, claimed] }));
    const { user } = renderApp('/map', { user: citizen, location: here });
    await user.click(await screen.findByRole('button', { name: /pin Household/ }));
    expect(screen.getByRole('link', { name: 'Open the job' })).toHaveAttribute(
      'href',
      '/cleanups/job-1',
    );
    await user.click(screen.getByRole('button', { name: /pin Organic/ }));
    expect(screen.queryByRole('link', { name: 'Open the job' })).toBeNull();
  });
});

describe('home', () => {
  it('is a website for guests', async () => {
    renderApp('/');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'See garbage? Send a photo.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Create account' })).toBeVisible();
  });

  it('is a dashboard for citizens', async () => {
    renderApp('/', { user: citizen, location: here });
    expect(await screen.findByRole('heading', { name: 'Welcome, Ali' })).toBeVisible();
    expect(await screen.findByRole('heading', { name: 'My jobs (0/3)' })).toBeVisible();
    expect(await screen.findByText('320 m, Water, Block 13')).toBeVisible();
  });
});
