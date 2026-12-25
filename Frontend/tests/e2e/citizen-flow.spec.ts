import { expect, test, type Browser, type Page } from '@playwright/test';

/**
 * Golden path (Section 12.4) against a real backend, in the web dashboard.
 * Point the backend at a throwaway database first: this test creates accounts and reports.
 */
const HERE = { latitude: 24.93, longitude: 67.11, accuracy: 18 };
const PHOTO = 'tests/fixtures/garbage.jpg';
const run = Date.now().toString(36);

async function newCitizen(browser: Browser, name: string): Promise<Page> {
  const context = await browser.newContext({ geolocation: HERE, permissions: ['geolocation'] });
  const page = await context.newPage();
  await page.goto('/register');
  await page.getByLabel('Naam').fill(name);
  await page.getByLabel('Email').fill(`${name.toLowerCase()}-${run}@example.com`);
  await page.getByLabel('Password', { exact: true }).fill('correct-horse');
  await page.getByRole('button', { name: 'Account banayein' }).click();
  await expect(page.getByRole('button', { name: 'Logout karein' })).toBeVisible();
  return page;
}

test('a report is claimed, cleaned and proven', async ({ browser }) => {
  const description = `Gali ke corner par kachra ${run}`;
  const reporter = await newCitizen(browser, 'Ayesha');

  await reporter
    .getByRole('navigation', { name: 'Main menu' })
    .getByRole('link', { name: 'Kachra report karein' })
    .click();
  await reporter.getByLabel('Gallery').setInputFiles(PHOTO);
  await reporter.getByRole('button', { name: 'Meri location lein' }).click();
  await expect(reporter.getByText('Location mil gayi, 18 m tak durust.')).toBeVisible();
  await reporter.getByRole('button', { name: 'Ghar ka kachra' }).click();
  await reporter.getByLabel('Tafseel').fill(description);
  await reporter.getByRole('button', { name: 'Report bhejein' }).click();
  await expect(reporter).toHaveURL(/\/activity\/reports\/[a-f0-9]{24}$/);
  await expect(reporter.getByText('Volunteer chahiye')).toBeVisible();

  const volunteer = await newCitizen(browser, 'Bilal');
  await volunteer.getByRole('link', { name: 'Qareebi safai', exact: true }).click();
  await volunteer.getByText(description).click();
  await volunteer.getByRole('button', { name: 'Yeh kaam main karunga' }).click();
  await volunteer.getByRole('button', { name: 'Samajh gaya, kaam lein' }).click();
  await expect(volunteer.getByText('23 ghante baqi')).toBeVisible();

  await volunteer.getByRole('link', { name: 'Saaf ho gaya, proof bhejein' }).click();
  await expect(
    volunteer.getByRole('button', { name: 'Saaf ho gaya, proof bhejein' }),
  ).toBeDisabled();
  await volunteer.getByLabel('Gallery').setInputFiles(PHOTO);
  await volunteer.getByRole('button', { name: 'Saaf ho gaya, proof bhejein' }).click();
  await expect(volunteer.getByText('Shukriya! Proof bhej diya gaya.')).toBeVisible();

  await reporter.reload();
  await expect(reporter.getByText('Hal ho gaya')).toBeVisible();
  await expect(reporter.getByRole('button', { name: 'Baad mein, photo 1 kholein' })).toBeVisible();
  await expect(reporter.getByText('Bilal')).toHaveCount(0);

  const reportUrl = reporter.url();
  await volunteer.goto(reportUrl);
  await expect(volunteer.getByText('Yeh report nahi mili')).toBeVisible();
});

test('a guest sees the heat, the map and the nearest water', async ({ browser }) => {
  const context = await browser.newContext({ geolocation: HERE, permissions: ['geolocation'] });
  const guest = await context.newPage();
  await guest.goto('/');
  await expect(guest.getByRole('region', { name: 'Kachra, paani aur saaya ka map' })).toBeVisible();
  await guest.getByRole('link', { name: 'Garmi aur paani' }).click();
  await expect(guest.getByRole('heading', { name: 'Garmi, paani aur saaya' })).toBeVisible();
  // Location was allowed before, so the page uses it without asking.
  await expect(guest.getByRole('button', { name: 'Jagah: Meri location. Badlein' })).toBeVisible();
});

test('an expired session is renewed, and ends on logout', async ({ browser }) => {
  const page = await newCitizen(browser, 'Danish');
  await page.evaluate((key) => {
    const session = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
    localStorage.setItem(key, JSON.stringify({ ...session, accessToken: 'expired' }));
  }, 'saaf-karachi.session');
  await page.goto('/activity');
  await expect(page.getByText('Abhi koi report nahi')).toBeVisible();
  await page.getByRole('button', { name: 'Logout karein' }).click();
  await expect(page).toHaveURL(/\/login/);
});
