import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fail, ok, onDelete, onGet, onPatch, onPost, page } from '../msw/api';
import { adminPlace, citizen } from '../support/fixtures';
import { renderApp } from '../support/renderApp';

const admin = { ...citizen, role: 'ADMIN' as const };
const PATH = '/admin/places';
const open = () => renderApp(PATH, { user: admin });

describe('admin places', () => {
  it('lists every place and filters by type', async () => {
    const types: Array<string | null> = [];
    onGet(PATH, ({ request }) => {
      types.push(new URL(request.url).searchParams.get('type'));
      return page([adminPlace, { ...adminPlace, id: 'place-2', name: 'Bin 7', isActive: false }]);
    });
    const { user, url } = open();
    expect(await screen.findByRole('switch', { name: 'Water Point is active' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Bin 7 is active' })).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Dustbin' }));
    await waitFor(() => expect(types).toEqual([null, 'DUSTBIN']));
    expect(url()).toBe('/admin/places?type=DUSTBIN');
  });

  it('adds a place', async () => {
    const places: unknown[] = [];
    let body: unknown;
    onGet(PATH, () => page(places));
    onPost(PATH, async ({ request }) => {
      body = await request.json();
      places.push(adminPlace);
      return ok(adminPlace, undefined, 201);
    });
    const { user } = open();
    await user.click(await screen.findByRole('button', { name: 'Add a place' }));
    const dialog = await screen.findByRole('dialog', { name: 'New place' });
    await user.click(within(dialog).getByRole('button', { name: 'Add a place' }));
    expect(await within(dialog).findByText('Choose the place on the map.')).toBeVisible();
    expect(within(dialog).getByLabelText('Name')).toBeInvalid();

    await user.type(within(dialog).getByLabelText('Name'), ' Water Point ');
    await user.click(await within(dialog).findByRole('button', { name: 'tap map' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add a place' }));
    expect(await screen.findByRole('switch', { name: 'Water Point is active' })).toBeVisible();
    expect(body).toEqual({
      name: 'Water Point',
      type: 'WATER',
      address: '',
      location: { lat: 24.93, lng: 67.11 },
      isActive: true,
      isDemo: false,
    });
    expect(screen.getByText('Place added.')).toBeVisible();
  });

  it('edits a place and hides it with the switch', async () => {
    let place = adminPlace;
    const changes: unknown[] = [];
    onGet(PATH, () => page([place]));
    onPatch(`${PATH}/place-1`, async ({ request }) => {
      const change = (await request.json()) as Partial<typeof adminPlace>;
      changes.push(change);
      place = { ...place, ...change };
      return ok(place);
    });
    const { user } = open();
    await user.click(await screen.findByRole('button', { name: 'Edit Water Point' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit place' });
    const name = within(dialog).getByLabelText('Name');
    expect(name).toHaveValue('Water Point');
    await user.clear(name);
    await user.type(name, 'New name');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    const toggle = await screen.findByRole('switch', { name: 'New name is active' });
    await user.click(toggle);
    await waitFor(() => expect(toggle).not.toBeChecked());
    expect(changes).toHaveLength(2);
    expect(changes[1]).toEqual({ isActive: false });
  });

  it('keeps the form and marks the field that the server refused', async () => {
    onGet(PATH, () => page([adminPlace]));
    onPatch(`${PATH}/place-1`, () => fail(400, 'VALIDATION_ERROR', [{ path: ['address'] }]));
    const { user } = open();
    await user.click(await screen.findByRole('button', { name: 'Edit Water Point' }));
    await user.click(await screen.findByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(screen.getByLabelText('Address (optional)')).toBeInvalid());
    expect(screen.getByLabelText('Name')).toHaveValue('Water Point');
  });

  it('deletes only after a confirmation', async () => {
    let deleted = false;
    onGet(PATH, () => page(deleted ? [] : [adminPlace]));
    onDelete(`${PATH}/place-1`, () => {
      deleted = true;
      return ok(null);
    });
    const { user } = open();
    await user.click(await screen.findByRole('button', { name: 'Delete Water Point' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete this place?' });
    expect(deleted).toBe(false);
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('No places of this type yet')).toBeVisible();
    expect(screen.getByText('Place deleted.')).toBeVisible();
  });
});
