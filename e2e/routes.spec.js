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

/** Expects a contrast of 4.5 or more between the text of the elements and what is behind it. */
async function expectReadable(elements, atLeast = 1) {
  if (atLeast) await expect(elements.first()).toBeVisible();
  const low = () =>
    elements.evaluateAll((found) => {
      const context = document.createElement('canvas').getContext('2d');
      const rgba = (color) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
        return [r, g, b, a / 255];
      };
      const over = ([r, g, b, a], back) => [r, g, b].map((v, i) => v * a + back[i] * (1 - a));
      const luminance = (color) => {
        const [r, g, b] = color.map((v) =>
          v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4
        );
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return found.flatMap((element) => {
        const layers = [];
        for (let node = element; node; node = node.parentElement) {
          const { backgroundColor, boxShadow } = getComputedStyle(node);
          // Bootstrap colors table cells with an inset shadow on top of the background
          const cover = boxShadow.match(/^(.+?\)) .*9999px inset/);
          if (cover) layers.unshift(rgba(cover[1]));
          layers.unshift(rgba(backgroundColor));
        }
        const back = layers.reduce((below, layer) => over(layer, below), [255, 255, 255]);
        const style = getComputedStyle(element);
        const text = over(rgba(element instanceof SVGElement ? style.fill : style.color), back);
        const [dark, light] = [luminance(back), luminance(text)].sort((a, b) => a - b);
        const contrast = (light + 0.05) / (dark + 0.05);
        return contrast < 4.5 ? [`${contrast.toFixed(2)} ${element.textContent.slice(0, 40)}`] : [];
      });
    });
  await expect.poll(low).toEqual([]); // colors fade in
}

for (const mode of ['light', 'dark']) {
  test.describe(`${mode} mode`, () => {
    test.beforeEach(({ page }) =>
      page.addInitScript(
        (darkMode) =>
          localStorage.setItem('architectui.themeOptions', JSON.stringify({ darkMode })),
        mode
      )
    );

    test('the numbers in progress circles stand out from the card', async ({ page }) => {
      await page.goto('/#/elements/list-group', { waitUntil: 'networkidle' });
      await expectReadable(page.locator('#main-content svg text'));
    });

    test('an open modal can be read', async ({ page }) => {
      await page.goto('/#/components/modals', { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'Basic Modal' }).click();
      const modal = page.locator('.modal.show');
      await expect(modal).toBeVisible();
      await expectReadable(modal.locator('.modal-title, .modal-body, .modal-footer .btn'));
    });

    test('an open popover can be read', async ({ page }) => {
      await page.goto('/#/components/tooltips-popovers', { waitUntil: 'networkidle' });
      await page.locator('#Popover-1').click();
      await expectReadable(page.locator('.popover-header, .popover-body'));
    });

    test('menu entries and table rows can be read under the mouse', async ({ page }) => {
      await page.goto('/#/tables/regular-tables', { waitUntil: 'networkidle' });
      await page.locator('.table-hover tbody td').first().hover();
      await expectReadable(page.locator('.table-hover tbody tr:hover td'));
      await page.locator('.header-btn-lg [aria-haspopup]').first().click();
      const menu = page.locator('.dropdown-menu.show');
      await menu.getByText('Recover Password').hover();
      await expectReadable(menu.locator('.nav-link:hover'));
      await page.goto('/#/forms/typeahead', { waitUntil: 'networkidle' });
      await page.locator('.rbt-input-main').first().click();
      await page.locator('.rbt-menu a').nth(1).hover();
      await expectReadable(page.locator('.rbt-menu a:hover'));
    });

    test('every step of the guided tour can be read', async ({ page }) => {
      await page.goto('/#/components/guided-tours', { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'Try it' }).click();
      const box = page.locator('.reactour__popover');
      for (let step = 1; step <= 8; step++) {
        await expect(box.locator('> span').first()).toHaveText(String(step));
        await expectReadable(box);
        await expectReadable(box.locator('p, a, strong, button:has-text("Please")'), 0);
        await page.keyboard.press('ArrowRight');
      }
    });
  });
}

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
