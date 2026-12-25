import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fail, ok, onGet, onPost, page } from '../msw/api';
import { citizen, claimedJob, doneJob, hazardousJob, openJob } from '../support/fixtures';
import { photoFile, renderApp } from '../support/renderApp';
import { setDesktop } from '../support/viewport';

const here = { lat: 24.93, lng: 67.11 };
type AppUser = ReturnType<typeof renderApp>['user'];

async function claim(user: AppUser) {
  await user.click(await screen.findByRole('button', { name: 'I will do this job' }));
  const sheet = await screen.findByRole('dialog', { name: 'Before you start' });
  expect(within(sheet).getByText('Wear gloves.')).toBeVisible();
  await user.click(within(sheet).getByRole('button', { name: 'I understand, take the job' }));
}

describe('nearby jobs', () => {
  it('asks for a place first, then lists jobs with their distance', async () => {
    let query: URLSearchParams | undefined;
    onGet('/jobs/nearby', ({ request }) => {
      query = new URL(request.url).searchParams;
      return page([openJob, hazardousJob]);
    });
    const { user, url } = renderApp('/cleanups', { user: citizen });
    expect(await screen.findByRole('button', { name: 'Show clean-ups here' })).toBeDisabled();
    await user.click(await screen.findByRole('button', { name: 'tap map' }));
    await user.click(screen.getByRole('button', { name: 'Show clean-ups here' }));

    expect(await screen.findAllByText('420 m')).toHaveLength(2);
    expect(screen.getByText('Not for volunteers')).toBeVisible();
    expect(Object.fromEntries(query ?? [])).toEqual({
      lat: '24.93',
      lng: '67.11',
      radiusM: '2000',
      page: '1',
    });
    expect(url()).toBe('/cleanups');
  });

  it('offers a wider search when nothing is near, up to 10 km (T11)', async () => {
    const radii: Array<string | null> = [];
    onGet('/jobs/nearby', ({ request }) => {
      radii.push(new URL(request.url).searchParams.get('radiusM'));
      return page([]);
    });
    const { user } = renderApp('/cleanups', { user: citizen, location: here });
    expect(await screen.findByText('No open jobs near here')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Search a wider area' }));
    await waitFor(() => expect(radii).toEqual(['2000', '5000']));
    await user.click(await screen.findByRole('button', { name: 'Search a wider area' }));
    await waitFor(() => expect(radii).toEqual(['2000', '5000', '10000']));
    await screen.findByText('No open jobs near here');
    expect(screen.queryByRole('button', { name: 'Search a wider area' })).toBeNull();
  });

  it('opens a job card from its map pin on a phone', async () => {
    setDesktop(false);
    onGet('/jobs/nearby', () => page([openJob]));
    const { user } = renderApp('/cleanups?view=map', { user: citizen, location: here });
    await user.click(await screen.findByRole('button', { name: /pin Household/ }));
    expect(await screen.findByRole('link', { name: /Household/ })).toHaveAttribute(
      'href',
      '/cleanups/job-1',
    );
  });
});

describe('desktop clean-ups', () => {
  it('shows the list and the map together, and a pin marks its card', async () => {
    onGet('/jobs/nearby', () => page([openJob]));
    const { user } = renderApp('/cleanups', { user: citizen, location: here });
    const card = await screen.findByRole('link', { name: /Household/ });
    await user.click(screen.getByRole('button', { name: /pin Household/ }));
    expect(card).toHaveClass('ring-1');
  });
});

describe('job detail', () => {
  it('claims after the safety note and shows the owner actions (T12)', async () => {
    let claims = 0;
    onGet('/jobs/job-1', () => ok(openJob));
    onPost('/jobs/job-1/claim', () => {
      claims += 1;
      return ok(claimedJob);
    });
    const { user } = renderApp('/cleanups/job-1', { user: citizen });
    await user.click(await screen.findByRole('button', { name: 'I will do this job' }));
    expect(claims).toBe(0);
    await user.click(await screen.findByRole('button', { name: 'I understand, take the job' }));

    expect(await screen.findByRole('link', { name: 'It is clean, send proof' })).toBeVisible();
    expect(screen.getByText('18 hours left')).toBeVisible();
    expect(screen.getByText('The job is yours. You have 24 hours.')).toBeVisible();
    expect(claims).toBe(1);
  });

  it('explains a lost race and reloads the job (T13)', async () => {
    let taken = false;
    onGet('/jobs/job-1', () => (taken ? fail(404, 'NOT_FOUND') : ok(openJob)));
    onPost('/jobs/job-1/claim', () => {
      taken = true;
      return fail(409, 'JOB_ALREADY_CLAIMED');
    });
    const { user } = renderApp('/cleanups/job-1', { user: citizen });
    await claim(user);
    expect(await screen.findByText('This job is no longer available')).toBeVisible();
    expect(screen.getByText('Someone else took it. Look at another job.')).toBeVisible();
  });

  it('links to my clean-ups when the claim limit is reached (T14)', async () => {
    onGet('/jobs/job-1', () => ok(openJob));
    onPost('/jobs/job-1/claim', () => fail(409, 'CLAIM_LIMIT_REACHED'));
    const { user } = renderApp('/cleanups/job-1', { user: citizen });
    await claim(user);
    expect(await screen.findByText('Finish one of your 3 jobs first.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'My clean-ups' })).toHaveAttribute(
      'href',
      '/activity?tab=cleanups',
    );
  });

  it('has no claim button on a hazardous job (T15)', async () => {
    onGet('/jobs/job-2', () => ok(hazardousJob));
    renderApp('/cleanups/job-2', { user: citizen });
    expect(await screen.findByRole('note')).toHaveTextContent('This garbage is hazardous.');
    expect(screen.queryByRole('button', { name: 'I will do this job' })).toBeNull();
  });

  it('releases after a confirmation and returns to the list (T16)', async () => {
    onGet('/jobs/job-1', () => ok(claimedJob));
    onPost('/jobs/job-1/release', () => ok(openJob));
    onGet('/jobs/nearby', () => page([openJob]));
    const { user, url } = renderApp('/cleanups/job-1', { user: citizen, location: here });
    await user.click(await screen.findByRole('button', { name: 'Give up this job' }));
    const sheet = await screen.findByRole('dialog', { name: 'Give up this job?' });
    await user.click(within(sheet).getByRole('button', { name: 'Give up this job' }));
    await waitFor(() => expect(url()).toBe('/cleanups'));
    expect(await screen.findByText('You gave up the job.')).toBeVisible();
  });
});

describe('mark done', () => {
  it('needs an after photo, and says so (T17)', async () => {
    onGet('/jobs/job-1', () => ok(claimedJob));
    renderApp('/cleanups/job-1/done', { user: citizen });
    const button = await screen.findByRole('button', { name: 'It is clean, send proof' });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription('Add at least one photo of the clean spot.');
  });

  it('sends the photos and shows the finished job (T18)', async () => {
    let photos: unknown[] = [];
    onGet('/jobs/job-1', () => ok(claimedJob));
    onPost('/jobs/job-1/done', async ({ request }) => {
      photos = (await request.formData()).getAll('photos');
      return ok(doneJob);
    });
    const { user, url } = renderApp('/cleanups/job-1/done', { user: citizen });
    await user.upload(await screen.findByLabelText('Gallery'), photoFile());
    await user.click(screen.getByRole('button', { name: 'It is clean, send proof' }));
    await waitFor(() => expect(url()).toBe('/cleanups/job-1'));
    expect(photos).toHaveLength(1);
    expect(await screen.findByRole('button', { name: 'Open After, photo 1' })).toBeVisible();
    expect(screen.getByText('Thank you! Your proof was sent.')).toBeVisible();
  });

  it('shows the finished job when an earlier attempt had already worked', async () => {
    let finished = false;
    onGet('/jobs/job-1', () => ok(finished ? doneJob : claimedJob));
    onPost('/jobs/job-1/done', () => {
      finished = true;
      return fail(409, 'INVALID_TRANSITION');
    });
    const { user, url } = renderApp('/cleanups/job-1/done', { user: citizen });
    await user.upload(await screen.findByLabelText('Gallery'), photoFile());
    await user.click(screen.getByRole('button', { name: 'It is clean, send proof' }));
    await waitFor(() => expect(url()).toBe('/cleanups/job-1'));
    expect(await screen.findByText('Cleaned')).toBeVisible();
  });

  it("sends anyone without the claim back to the job's page", async () => {
    onGet('/jobs/job-1', () => ok(openJob));
    const { url } = renderApp('/cleanups/job-1/done', { user: citizen });
    await waitFor(() => expect(url()).toBe('/cleanups/job-1'));
  });
});

describe('my clean-ups', () => {
  it('separates active and completed jobs', async () => {
    onGet('/jobs/claimed', ({ request }) =>
      new URL(request.url).searchParams.get('status') === 'DONE'
        ? page([{ ...doneJob, id: 'job-3' }])
        : page([claimedJob]),
    );
    renderApp('/activity?tab=cleanups', { user: citizen });
    expect(await screen.findByRole('heading', { name: 'Active (1/3)' })).toBeVisible();
    expect(await screen.findByText('Cleaned')).toBeVisible();
    expect(screen.getAllByRole('link', { name: 'Send proof' })).toHaveLength(1);
  });
});
