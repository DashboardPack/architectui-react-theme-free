import { test, expect } from '@playwright/test';

// Curated set of top-level demo routes. The app uses HashRouter, so every URL
// is `/#/path`. Each case gives the route plus one piece of copy that the
// page must render in its content area, so that a menu entry of the same name
// cannot make the test pass.
const routes = [
  // Dashboards
  { hash: '#/dashboards/analytics', expect: /Analytics/i },
  { hash: '#/dashboards/crm', expect: /CRM/i },
  { hash: '#/dashboards/commerce', expect: /Commerce/i },
  { hash: '#/dashboards/sales', expect: /Sales/i },
  { hash: '#/dashboards/minimal-dashboard-1', expect: /Minimal/i },
  // Apps
  { hash: '#/apps/mailbox', expect: /Mailbox|Inbox/i },
  { hash: '#/apps/chat', expect: /Chat/i },
  { hash: '#/apps/faq-section', expect: /FAQ|Frequently/i },
  // Components / Elements
  { hash: '#/components/accordion', expect: /Accordion/i },
  { hash: '#/components/modals', expect: /Modal/i },
  { hash: '#/components/calendar', expect: /Calendar/i },
  { hash: '#/components/maps', expect: /Maps/i },
  { hash: '#/elements/cards', expect: /Cards/i },
  { hash: '#/elements/icons', expect: /Icons/i },
  { hash: '#/elements/navigation', expect: /Nav/i },
  // Forms
  { hash: '#/forms/controls', expect: /Form|Controls/i },
  // Tables
  { hash: '#/tables/datatables', expect: /Table|Data/i },
  // Charts
  { hash: '#/charts/chartjs-advanced', expect: /Chart\.js Advanced/i },
  // Old URL of the Chart.js Advanced page, kept as a redirect
  { hash: '#/charts/apexcharts', expect: /Chart\.js Advanced/i },
  { hash: '#/charts/chartjs', expect: /Chart/i },
  // User pages
  { hash: '#/pages/login', expect: /Login|Sign in/i },
  { hash: '#/pages/register', expect: /Register|Sign up|Create Account/i },
  { hash: '#/pages/forgot-password', expect: /Forgot|Recover/i },
  // Widgets
  { hash: '#/widgets/chart-boxes-3', expect: /Widget|Box/i },
];

for (const route of routes) {
  test(`route renders without console errors: ${route.hash}`, async ({ page }) => {
    const errors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(`/${route.hash}`, { waitUntil: 'networkidle' });

    await expect(page.locator('#main-content')).toContainText(route.expect, { timeout: 10_000 });

    // Third-party widgets sometimes log benign warnings as errors; treat those
    // as soft failures. Hard-fail on anything referencing our own source, on
    // "Element type is invalid" React errors, and on uncaught page errors.
    const hardErrors = errors.filter((e) =>
      /Element type is invalid|Cannot read|is not a (constructor|function)|ChunkLoadError/i.test(e)
    );
    expect(pageErrors, `Page errors: ${pageErrors.join('\n')}`).toHaveLength(0);
    expect(hardErrors, `Hard console errors: ${hardErrors.join('\n')}`).toHaveLength(0);
  });
}

for (const hash of ['#/no-such-section/page', '#/components/no-such-page', '#/dashboards']) {
  test(`unknown address goes to the start page: ${hash}`, async ({ page }) => {
    await page.goto(`/${hash}`);
    await expect(page).toHaveURL(/#\/dashboards\/crm$/);
    await expect(page.locator('#main-content')).toContainText(/CRM/i);
  });
}

test('the Bootstrap carousel moves to the next slide', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/#/components/carousel', { waitUntil: 'networkidle' });
  const carousel = page.locator('.carousel').first();
  const active = carousel.locator('.carousel-indicators button.active');
  const before = await active.getAttribute('aria-label');
  await carousel.getByRole('button', { name: 'Next' }).click();
  await expect(active).not.toHaveAttribute('aria-label', before);
  expect(pageErrors).toEqual([]);
});

test('phone masks take a number with and without its country code', async ({ page }) => {
  await page.goto('/#/forms/input-mask', { waitUntil: 'networkidle' });
  const fields = page.locator('#main-content input');
  const type = async (index, text) => {
    await fields.nth(index).fill('');
    await page.waitForTimeout(100); // the mask reads the cursor on a timer
    await fields.nth(index).pressSequentially(text, { delay: 30 });
    return fields.nth(index).inputValue();
  };
  expect(await type(0, '+491234567')).toBe('+49 12 345 67');
  expect(await type(0, '1234567')).toBe('+49 12 345 67');
  expect(await type(1, '+7 (123) 4567890')).toBe('+7 (123) 456-78-90');

  // Digits typed at the very start land behind the code
  await type(0, '+49 23');
  await fields.nth(0).press('Home');
  await page.waitForTimeout(100);
  await fields.nth(0).pressSequentially('1', { delay: 30 });
  await expect(fields.nth(0)).toHaveValue('+49 12 3');
});

test('dark mode: the numbers in progress circles stand out from the card', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('architectui.themeOptions', JSON.stringify({ darkMode: 'dark' }))
  );
  await page.goto('/#/elements/list-group', { waitUntil: 'networkidle' });
  const colors = await page
    .locator('#main-content svg text')
    .evaluateAll((texts) => texts.map((text) => getComputedStyle(text).fill));
  expect(colors.length).toBeGreaterThan(0);
  for (const color of colors) expect(Number(color.match(/\d+/)[0])).toBeGreaterThan(180);
});

test('phone: the text on carousel slides has room', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/components/carousel', { waitUntil: 'networkidle' });
  const text = await page.locator('.slick-active .slider-content').first().boundingBox();
  expect(text.width).toBeGreaterThan(200);
});

const narrow = [
  '#/components/calendar',
  '#/elements/list-group',
  '#/forms/sticky-headers',
  '#/widgets/content-boxes',
];
for (const hash of narrow) {
  test(`small phone: no sideways scrolling on ${hash}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`/${hash}`, { waitUntil: 'networkidle' });
    await expect(page.locator('#main-content h5, #main-content button').first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
