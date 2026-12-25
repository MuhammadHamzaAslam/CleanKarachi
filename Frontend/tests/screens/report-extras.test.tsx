import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fail, ok, onGet, onPost } from '../msw/api';
import { citizen, reportDetail } from '../support/fixtures';
import { photoFile, renderApp } from '../support/renderApp';

type AppUser = ReturnType<typeof renderApp>['user'];
const BOTTLE = { name: 'Bottle', material: 'PLASTIC', recyclable: true, tip: 'Dho kar rakhein' };
const created = { requestId: 'report-1', jobId: 'job-1', status: 'SUBMITTED' };
const detect = 'Find recyclable things in the photo';

async function fillReport(user: AppUser) {
  await user.upload(await screen.findByLabelText('Gallery'), photoFile());
  await user.click(await screen.findByRole('button', { name: 'tap map' }));
  await user.click(screen.getByRole('button', { name: 'Household' }));
  await user.type(screen.getByLabelText('Details'), 'Kachra');
}
const sendReport = (user: AppUser) =>
  user.click(screen.getByRole('button', { name: 'Send report' }));

/** Returns the forms that arrived at the reports endpoint. */
function acceptReports() {
  const forms: FormData[] = [];
  onPost('/requests', async ({ request }) => {
    forms.push(await request.formData());
    return ok(created, undefined, 201);
  });
  onGet('/requests/report-1', () => ok({ ...reportDetail, recyclables: [BOTTLE] }));
  return forms;
}

describe('recyclables', () => {
  it('are asked for on request, sent with the report and shown in it', async () => {
    let photos: unknown[] = [];
    onPost('/ai/recyclables', async ({ request }) => {
      photos = (await request.formData()).getAll('photo');
      return ok({
        items: [BOTTLE, { ...BOTTLE, name: 'Box', material: 'WOOD', recyclable: false }],
      });
    });
    const forms = acceptReports();
    const { user, url } = renderApp('/report', { user: citizen });
    expect(await screen.findByRole('button', { name: 'Add a photo first' })).toBeDisabled();
    await fillReport(user);
    await user.click(screen.getByRole('button', { name: detect }));

    expect(
      await screen.findByText('Dho kar rakhein', { selector: 'li:first-child p' }),
    ).toBeVisible();
    expect(screen.getByText('AI suggestion')).toBeVisible();
    expect(screen.getByText('Cannot be recycled')).toBeVisible();
    expect(photos).toHaveLength(1);

    await sendReport(user);
    await waitFor(() => expect(url()).toBe('/activity/reports/report-1'));
    expect(JSON.parse(String(forms[0]?.get('recyclables')))).toEqual([
      BOTTLE,
      { ...BOTTLE, name: 'Box', material: 'OTHER', recyclable: false },
    ]);
    expect(await screen.findByText('Bottle')).toBeVisible();
  });

  it.each([
    ['fails', () => fail(502, 'AI_UNAVAILABLE')],
    ['answers nonsense', () => ok({ items: 'Bottle' })],
  ])('never hold up a report when the AI %s', async (_, answer) => {
    onPost('/ai/recyclables', answer);
    const forms = acceptReports();
    const { user, url } = renderApp('/report', { user: citizen });
    await fillReport(user);
    await user.click(screen.getByRole('button', { name: detect }));
    expect(
      await screen.findByText('AI is not working now. You can still send the report.'),
    ).toBeVisible();
    await sendReport(user);
    await waitFor(() => expect(url()).toBe('/activity/reports/report-1'));
    expect(forms[0]?.has('recyclables')).toBe(false);
  });

  it('disappear when the photo changes', async () => {
    onPost('/ai/recyclables', () => ok({ items: [BOTTLE] }));
    const { user } = renderApp('/report', { user: citizen });
    await user.upload(await screen.findByLabelText('Gallery'), photoFile());
    await user.click(screen.getByRole('button', { name: detect }));
    expect(await screen.findByText('Bottle')).toBeVisible();
    await user.upload(screen.getByLabelText('Gallery'), photoFile('second.jpg'));
    await waitFor(() => expect(screen.queryByText('Bottle')).toBeNull());
  });
});

describe('duplicate suggestions', () => {
  const nearby = {
    jobId: 'job-9',
    category: 'HOUSEHOLD',
    distanceM: 40,
    createdAt: '2026-12-25T09:00:00.000Z',
    status: 'OPEN',
  };

  it('are shown once place and category are known, and do not block the report', async () => {
    let query: URLSearchParams | undefined;
    onGet('/requests/duplicates', ({ request }) => {
      query = new URL(request.url).searchParams;
      return ok([nearby, { ...nearby, jobId: 'job-10', status: 'CLAIMED' }]);
    });
    const forms = acceptReports();
    const { user } = renderApp('/report', { user: citizen });
    await fillReport(user);
    expect(await screen.findByText('There may already be a report near here')).toBeVisible();
    expect(Object.fromEntries(query ?? [])).toEqual({
      lat: '24.93',
      lng: '67.11',
      category: 'HOUSEHOLD',
    });
    const links = screen.getAllByRole('link', { name: 'See that job' });
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/cleanups/job-9']);

    await user.click(screen.getByRole('button', { name: 'My report is different' }));
    expect(screen.queryByText('There may already be a report near here')).toBeNull();
    await sendReport(user);
    await waitFor(() => expect(forms).toHaveLength(1));
  });

  it('stay silent when the search fails', async () => {
    let asked = false;
    onGet('/requests/duplicates', () => {
      asked = true;
      return fail(500, 'INTERNAL_ERROR');
    });
    const { user } = renderApp('/report', { user: citizen });
    await fillReport(user);
    await waitFor(() => expect(asked).toBe(true));
    expect(screen.queryByText('Server problem. Please try again.')).toBeNull();
    expect(screen.getByRole('button', { name: 'Send report' })).toBeEnabled();
  });
});
