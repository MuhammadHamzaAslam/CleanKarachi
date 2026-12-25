import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getSession } from '@/features/auth/session';
import { fail, ok, onGet, onPost, page } from '../msw/api';
import type { User } from '@/features/auth';
import { citizen, reportItem } from '../support/fixtures';
import { renderApp } from '../support/renderApp';
import { setDesktop } from '../support/viewport';

const session = { accessToken: 'token-1', refreshToken: 'refresh-1', user: citizen };

async function fillLogin(user: ReturnType<typeof renderApp>['user']) {
  await user.type(await screen.findByLabelText('Email'), ' Ali@Example.com ');
  await user.type(screen.getByLabelText('Password'), 'correct-horse');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('register', () => {
  it('sends only the allowed fields and signs the user in (T01)', async () => {
    let body: unknown;
    onPost('/auth/register', async ({ request }) => {
      body = await request.json();
      return ok(session, undefined, 201);
    });
    onGet('/requests/mine', () => page([]));
    const { user, url } = renderApp('/register');

    await user.type(await screen.findByLabelText('Name'), 'Ali');
    await user.type(screen.getByLabelText('Email'), 'ali@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(url()).toBe('/'));
    expect(body).toEqual({
      name: 'Ali',
      email: 'ali@example.com',
      password: 'correct-horse',
      language: 'en',
    });
    expect(getSession()?.accessToken).toBe('token-1');
  });

  it('shows a taken email under the field and keeps the form (T02)', async () => {
    onPost('/auth/register', () => fail(409, 'EMAIL_TAKEN'));
    const { user } = renderApp('/register');
    await user.type(await screen.findByLabelText('Name'), 'Ali');
    await user.type(screen.getByLabelText('Email'), 'ali@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(screen.getByLabelText('Email')).toBeInvalid());
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(/account exists/);
    expect(screen.getByLabelText('Name')).toHaveValue('Ali');
    expect(screen.getByLabelText('Password')).toHaveValue('correct-horse');
  });

  it('validates before sending anything', async () => {
    const { user } = renderApp('/register');
    await user.type(await screen.findByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('The password needs at least 8 characters.')).toBeVisible();
    expect(screen.getByLabelText('Name')).toBeInvalid();
    expect(screen.getByLabelText('Email')).toBeInvalid();
  });
});

describe('login', () => {
  it('shows one general error for wrong credentials (T03)', async () => {
    onPost('/auth/login', () => fail(401, 'INVALID_CREDENTIALS'));
    const { user } = renderApp('/login');
    await fillLogin(user);
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is wrong.');
    expect(screen.getByLabelText('Password')).toHaveValue('correct-horse');
  });

  it('sends a guest to login and back to the page they wanted (T04)', async () => {
    let body: unknown;
    onPost('/auth/login', async ({ request }) => {
      body = await request.json();
      return ok(session);
    });
    onGet('/jobs/claimed', () => page([]));
    const { user, url } = renderApp('/activity?tab=cleanups');
    await waitFor(() => expect(url()).toBe('/login?next=%2Factivity%3Ftab%3Dcleanups'));
    await fillLogin(user);
    await waitFor(() => expect(url()).toBe('/activity?tab=cleanups'));
    expect(body).toEqual({ email: 'ali@example.com', password: 'correct-horse' });
  });

  it('ignores an external next target (T05)', async () => {
    onPost('/auth/login', () => ok(session));
    onGet('/requests/mine', () => page([]));
    const { user, url } = renderApp('/login?next=//evil.com');
    await fillLogin(user);
    await waitFor(() => expect(url()).toBe('/'));
  });
});

describe('session', () => {
  it('sends the token with requests', async () => {
    let authorization: string | null = null;
    onGet('/requests/mine', ({ request }) => {
      authorization = request.headers.get('authorization');
      return page([]);
    });
    renderApp('/activity', { user: citizen });
    await screen.findByText('No reports yet');
    expect(authorization).toBe('Bearer token-1');
  });

  it('replaces an expired token once for all requests, and the user notices nothing', async () => {
    const refreshes: unknown[] = [];
    const fresh = ({ request }: { request: Request }) =>
      request.headers.get('authorization') === 'Bearer token-2';
    onPost('/auth/refresh', async ({ request }) => {
      refreshes.push(await request.json());
      return ok({ accessToken: 'token-2', refreshToken: 'refresh-2' });
    });
    renderApp('/', { user: citizen });
    onGet('/auth/me', (info) => (fresh(info) ? ok(citizen) : fail(401, 'UNAUTHENTICATED')));
    onGet('/requests/mine', (info) =>
      fresh(info) ? page([reportItem]) : fail(401, 'UNAUTHENTICATED'),
    );
    onGet('/jobs/claimed', (info) => (fresh(info) ? page([]) : fail(401, 'UNAUTHENTICATED')));

    expect(await screen.findByText('Block 13, Gulshan')).toBeVisible();
    expect(refreshes).toEqual([{ refreshToken: 'refresh-1' }]);
    expect(getSession()).toEqual({
      accessToken: 'token-2',
      refreshToken: 'refresh-2',
      user: citizen,
    });
  });

  it('uses the token that another tab already fetched', async () => {
    renderApp('/activity', { user: citizen });
    const newer = { accessToken: 'token-2', refreshToken: 'refresh-2', user: citizen };
    localStorage.setItem('saaf-karachi.session', JSON.stringify(newer));
    onGet('/requests/mine', ({ request }) =>
      request.headers.get('authorization') === 'Bearer token-2'
        ? page([reportItem])
        : fail(401, 'UNAUTHENTICATED'),
    );
    expect(await screen.findByText('Block 13, Gulshan')).toBeVisible();
    expect(getSession()?.refreshToken).toBe('refresh-2');
  });

  it('ends when the refresh is refused, and returns to login (T23)', async () => {
    onGet('/requests/mine', () => fail(401, 'UNAUTHENTICATED'));
    onPost('/auth/refresh', () => fail(401, 'UNAUTHENTICATED'));
    const { url } = renderApp('/activity', { user: citizen });
    await waitFor(() => expect(url()).toBe('/login?next=%2Factivity'));
    expect(getSession()).toBeNull();
    expect(await screen.findByText('Please log in again.')).toBeVisible();
  });

  it('survives a refresh that fails for another reason', async () => {
    onGet('/requests/mine', () => fail(401, 'UNAUTHENTICATED'));
    onPost('/auth/refresh', () => fail(500, 'INTERNAL_ERROR'));
    const { url } = renderApp('/activity', { user: citizen });
    expect(await screen.findByText('Server problem. Please try again.')).toBeVisible();
    expect(url()).toBe('/activity');
    expect(getSession()).not.toBeNull();
  });

  it.each([
    ['accepts it', () => ok(null)],
    ['is unavailable', () => fail(500, 'INTERNAL_ERROR')],
  ])('logout tells the server and clears this device when the server %s', async (_, answer) => {
    let body: unknown;
    onPost('/auth/logout', async ({ request }) => {
      body = await request.json();
      return answer();
    });
    sessionStorage.setItem('saaf-karachi.report-draft', '{}');
    const { user, url } = renderApp('/profile', { user: citizen });
    expect(await screen.findByText('ali@example.com')).toBeVisible();
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(url()).toMatch(/^\/login/));
    expect(body).toEqual({ refreshToken: 'refresh-1' });
    expect(getSession()).toBeNull();
    expect(sessionStorage.getItem('saaf-karachi.report-draft')).toBeNull();
  });
});

describe('navigation by role', () => {
  const linksOf = async (role: User['role']) => {
    renderApp('/profile', { user: { ...citizen, role } });
    const nav = await screen.findByRole('navigation', { name: 'Main menu' });
    return within(nav)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
  };

  it('gives citizens reports and clean-ups', async () => {
    expect(await linksOf('CITIZEN')).toEqual([
      '/report',
      '/',
      '/cleanups',
      '/activity',
      '/heat',
      '/map',
      '/profile',
    ]);
  });

  it('gives admins the places', async () => {
    expect(await linksOf('ADMIN')).toEqual(['/', '/admin/places', '/heat', '/map', '/profile']);
  });

  it.each(['SUPERVISOR', 'TEAM_HEAD'] as const)('gives a %s only what exists', async (role) => {
    expect(await linksOf(role)).toEqual(['/', '/heat', '/map', '/profile']);
  });

  it.each([
    ['/report', 'ADMIN'],
    ['/cleanups', 'SUPERVISOR'],
    ['/admin/places', 'CITIZEN'],
    ['/admin/places', 'SUPERVISOR'],
  ] as const)('keeps %s closed for a %s', async (path, role) => {
    renderApp(path, { user: { ...citizen, role } });
    expect(await screen.findByRole('heading', { name: 'Not allowed' })).toBeVisible();
  });

  it('uses the bottom bar and a menu on a phone', async () => {
    setDesktop(false);
    const { user } = renderApp('/profile', { user: citizen });
    expect(await screen.findByRole('navigation', { name: 'Quick menu' })).toBeVisible();
    expect(screen.queryByRole('navigation', { name: 'Main menu' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Open the menu' }));
    expect(await screen.findByRole('navigation', { name: 'Main menu' })).toBeVisible();
  });
});
