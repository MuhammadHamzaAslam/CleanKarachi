import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getSession } from '@/features/auth/session';
import { fail, ok, onGet, onPost, page } from '../msw/api';
import { citizen } from '../support/fixtures';
import { renderApp } from '../support/renderApp';

const session = { accessToken: 'token-1', user: citizen };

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

  it('ends on a 401 and returns to login (T23)', async () => {
    onGet('/requests/mine', () => fail(401, 'UNAUTHENTICATED'));
    const { url } = renderApp('/activity', { user: citizen });
    await waitFor(() => expect(url()).toBe('/login?next=%2Factivity'));
    expect(getSession()).toBeNull();
    expect(await screen.findByText('Please log in again.')).toBeVisible();
  });

  it('logout clears the session and the report draft', async () => {
    sessionStorage.setItem('saaf-karachi.report-draft', '{}');
    const { user, url } = renderApp('/profile', { user: citizen });
    expect(await screen.findByText('ali@example.com')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(url()).toMatch(/^\/login/));
    expect(getSession()).toBeNull();
    expect(sessionStorage.getItem('saaf-karachi.report-draft')).toBeNull();
  });

  it('keeps staff out of citizen screens', async () => {
    renderApp('/report', { user: { ...citizen, role: 'ADMIN' } });
    expect(await screen.findByRole('heading', { name: 'Not allowed' })).toBeVisible();
    expect(screen.queryByRole('navigation', { name: 'Main menu' })).toBeNull();
  });
});
