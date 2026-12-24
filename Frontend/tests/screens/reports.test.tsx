import { screen, waitFor, within } from '@testing-library/react';
import { delay } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fail, ok, onGet, onPost, page } from '../msw/api';
import { citizen, reportDetail, reportItem } from '../support/fixtures';
import { photoFile, renderApp } from '../support/renderApp';

type AppUser = ReturnType<typeof renderApp>['user'];
const created = { requestId: 'report-1', jobId: 'job-1', status: 'SUBMITTED' };

async function fillReport(user: AppUser, { photo = true, pin = true } = {}) {
  if (photo) await user.upload(await screen.findByLabelText('Gallery'), photoFile());
  if (pin) await user.click(await screen.findByRole('button', { name: 'tap map' }));
  await user.click(await screen.findByRole('button', { name: 'Household' }));
  await user.type(screen.getByLabelText('Details'), 'Kachra yahan hai');
}
const send = (user: AppUser) => user.click(screen.getByRole('button', { name: 'Send report' }));

afterEach(() => vi.unstubAllGlobals());

describe('report form', () => {
  it('sends the contract fields and opens the new report', async () => {
    let form: FormData | undefined;
    onPost('/requests', async ({ request }) => {
      form = await request.formData();
      return ok(created, undefined, 201);
    });
    onGet('/requests/report-1', () => ok(reportDetail));
    const { user, url } = renderApp('/report', { user: citizen });
    await fillReport(user);
    await send(user);

    await waitFor(() => expect(url()).toBe('/activity/reports/report-1'));
    expect(await screen.findByText('Report sent.')).toBeVisible();
    expect([...new Set(form?.keys())].sort()).toEqual([
      'category',
      'clientRequestId',
      'description',
      'lat',
      'lng',
      'photos',
      'type',
    ]);
    expect(form?.get('type')).toBe('GARBAGE_REPORT');
    expect(form?.get('lat')).toBe('24.930000');
    expect(form?.get('lng')).toBe('67.110000');
    expect(sessionStorage.getItem('saaf-karachi.report-draft')).toBeNull();
  });

  it('is not sent without a photo or a location (T06)', async () => {
    const { user } = renderApp('/report', { user: citizen });
    await fillReport(user, { photo: false, pin: false });
    await send(user);
    expect(await screen.findByText('Add at least one photo.')).toBeVisible();
    expect(screen.getByText('Choose the place on the map.')).toBeVisible();
  });

  it('sends one request for a double tap (T07)', async () => {
    let calls = 0;
    onPost('/requests', async () => {
      calls += 1;
      await delay(50);
      return ok(created, undefined, 201);
    });
    onGet('/requests/report-1', () => ok(reportDetail));
    const { user, url } = renderApp('/report', { user: citizen });
    await fillReport(user);
    await user.dblClick(screen.getByRole('button', { name: 'Send report' }));
    await waitFor(() => expect(url()).toBe('/activity/reports/report-1'));
    expect(calls).toBe(1);
  });

  it('retries with the same clientRequestId and the same content (T08)', async () => {
    const ids: unknown[] = [];
    onPost('/requests', async ({ request }) => {
      ids.push((await request.formData()).get('clientRequestId'));
      return ids.length === 1 ? fail(500, 'INTERNAL_ERROR') : ok(created, undefined, 200);
    });
    onGet('/requests/report-1', () => ok(reportDetail));
    const { user, url } = renderApp('/report', { user: citizen });
    await fillReport(user);
    await send(user);
    expect(await screen.findByText('Server problem. Please try again.')).toBeVisible();
    expect(screen.getByLabelText('Details')).toHaveValue('Kachra yahan hai');

    await send(user);
    await waitFor(() => expect(url()).toBe('/activity/reports/report-1'));
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe(ids[1]);
  });

  it('works with a map pin when location is denied (T09)', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      onLine: true,
      userAgent: navigator.userAgent,
      geolocation: {
        getCurrentPosition: (_success: unknown, failure: (error: object) => void) =>
          failure({ code: 1, PERMISSION_DENIED: 1 }),
      },
    });
    onPost('/requests', () => ok(created, undefined, 201));
    onGet('/requests/report-1', () => ok(reportDetail));
    const { user, url } = renderApp('/report', { user: citizen });
    await user.click(await screen.findByRole('button', { name: 'Use my location' }));
    expect(await screen.findByText('Location is off. Put the pin on the map.')).toBeVisible();
    await fillReport(user);
    await send(user);
    await waitFor(() => expect(url()).toBe('/activity/reports/report-1'));
  });

  it.each([
    [413, 'FILE_TOO_LARGE', 'Photo must be under 5 MB.'],
    [415, 'UNSUPPORTED_MEDIA', 'Only JPG, PNG or WebP.'],
  ])('shows %i at the photos and keeps the form (T10)', async (status, code, message) => {
    onPost('/requests', () => fail(status, code));
    const { user } = renderApp('/report', { user: citizen });
    await fillReport(user);
    await send(user);
    const photos = await screen.findByRole('group', { name: 'Photos (1 to 3)' });
    expect(await within(photos).findByText(message)).toBeVisible();
    expect(within(photos).getByRole('button', { name: 'Remove photo 1' })).toBeVisible();
    expect(screen.getByLabelText('Details')).toHaveValue('Kachra yahan hai');
  });

  it('asks before leaving a filled form, and keeps the text as a draft', async () => {
    onGet('/requests/mine', () => page([]));
    const { user, url } = renderApp('/report', { user: citizen });
    await user.type(await screen.findByLabelText('Details'), 'Draft text');
    await user.click(screen.getByRole('link', { name: 'My activity' }));
    expect(await screen.findByRole('dialog', { name: 'Leave this report?' })).toBeVisible();
    expect(url()).toBe('/report');
    await user.click(screen.getByRole('button', { name: 'Leave' }));
    await waitFor(() => expect(url()).toBe('/activity'));
    expect(sessionStorage.getItem('saaf-karachi.report-draft')).toContain('Draft text');
  });

  it('allows at most three photos', async () => {
    const { user } = renderApp('/report', { user: citizen });
    await user.upload(
      await screen.findByLabelText('Gallery'),
      ['1', '2', '3', '4'].map((name) => photoFile(`${name}.jpg`)),
    );
    expect(await screen.findByText('You can add up to 3 photos.')).toBeVisible();
    expect(screen.getAllByRole('button', { name: /Remove photo/ })).toHaveLength(3);
    expect(screen.getByLabelText('Camera')).toBeDisabled();
  });
});

describe('my reports', () => {
  it('shows the job status and loads more without repeating items', async () => {
    onGet('/requests/mine', ({ request }) =>
      new URL(request.url).searchParams.get('page') === '1'
        ? page([reportItem], { hasMore: true })
        : page([reportItem, { ...reportItem, id: 'report-2', status: 'RESOLVED' }], { page: 2 }),
    );
    const { user } = renderApp('/activity', { user: citizen });
    expect(await screen.findByText('Needs a volunteer')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Show more' }));
    expect(await screen.findByText('Resolved')).toBeVisible();
    expect(screen.getAllByRole('link', { name: /Household/ })).toHaveLength(2);
  });

  it('offers a retry after an error', async () => {
    let calls = 0;
    onGet('/requests/mine', () => {
      calls += 1;
      return calls === 1 ? fail(500, 'INTERNAL_ERROR') : page([reportItem]);
    });
    const { user } = renderApp('/activity', { user: citizen });
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Block 13, Gulshan')).toBeVisible();
  });
});

describe('report detail', () => {
  it('shows progress and proof when the job is done', async () => {
    onGet('/requests/report-1', () =>
      ok({
        ...reportDetail,
        status: 'RESOLVED',
        job: {
          ...reportDetail.job,
          status: 'DONE',
          claimedAt: '2026-12-25T10:00:00.000Z',
          completedAt: '2026-12-25T11:00:00.000Z',
          afterPhotos: [{ url: 'https://cdn.test/after.jpg' }],
        },
      }),
    );
    renderApp('/activity/reports/report-1', { user: citizen });
    expect(await screen.findByText('Resolved')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Proof of cleaning' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Open After, photo 1' })).toBeVisible();
    expect(screen.getByText('A volunteer took it')).toBeVisible();
  });

  it('leaves out steps that have not happened', async () => {
    onGet('/requests/report-1', () => ok(reportDetail));
    renderApp('/activity/reports/report-1', { user: citizen });
    expect(await screen.findByText('Report submitted')).toBeVisible();
    expect(screen.queryByText('A volunteer took it')).toBeNull();
  });

  it("shows someone else's report as not found (T22)", async () => {
    onGet('/requests/report-9', () => fail(404, 'NOT_FOUND'));
    renderApp('/activity/reports/report-9', { user: citizen });
    expect(await screen.findByText('This report was not found')).toBeVisible();
  });
});
