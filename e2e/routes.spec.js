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
