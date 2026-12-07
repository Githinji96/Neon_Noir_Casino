
import { test, expect } from '@playwright/test';
import { HomePage } from './pages/HomePage';
import {
  waitForPageReady,
  scrollToBottom
} from './helpers/waitHelpers';

test.describe('Home Page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForPageReady(page);
  });

  // ── Logo ───────────────────────────────────────────────────────────

  test('logo is visible and links to home', async ({ page }) => {
    const logo = page.locator('nav a').filter({
      hasText: /neon noir casino|N·N·C/i
    }).first();

    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', '/');

    await logo.click();

    await expect(page).toHaveURL('/');
  });

  // ── Desktop navigation ─────────────────────────────────────────────

  test('desktop nav shows Live Tables, Jackpots and VIP links', async ({
    page,
    viewport
  }) => {
    test.skip((viewport?.width ?? 0) < 1024,
      'Desktop navigation is not applicable below 1024px');

    await expect(
      page.locator('nav ul a[href="/live-tables"]')
    ).toBeVisible();

    await expect(
      page.locator('nav ul a[href="/jackpots"]')
    ).toBeVisible();

    await expect(
      page.locator('nav ul a[href="/vip"]')
    ).toBeVisible();
  });

  // ── Mobile quick navigation ────────────────────────────────────────

  test('mobile quick-nav shows Live Tables, Jackpots and VIP icons', async ({
    page,
    viewport
  }) => {
    test.skip((viewport?.width ?? 1440) >= 1024,
      'Mobile quick navigation is not applicable at 1024px or above');

    await expect(
      page.locator('a[href="/live-tables"].flex.flex-col').first()
    ).toBeVisible({ timeout: 10_000 });

    await expect(
      page.locator('a[href="/jackpots"].flex.flex-col').first()
    ).toBeVisible({ timeout: 10_000 });

    await expect(
      page.locator('a[href="/vip"].flex.flex-col').first()
    ).toBeVisible({ timeout: 10_000 });
  });

  // ── Authentication buttons ─────────────────────────────────────────

  test('LOGIN button is visible when logged out on desktop', async ({
    page,
    viewport
  }) => {
    test.skip((viewport?.width ?? 0) < 1024,
      'This test checks the desktop logged-out navigation');

    await page.context().clearCookies();

    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.reload();
    await waitForPageReady(page);

    const loginButton = page.locator('nav').getByRole('button', {
      name: /^login$/i
    }).first();

    await expect(loginButton).toBeVisible();
    await expect(loginButton).toBeEnabled();
  });

  // ── Desktop navigation routing ─────────────────────────────────────

  test('clicking Live Tables navigates to /live-tables', async ({
    page,
    viewport
  }) => {
    test.skip((viewport?.width ?? 0) < 1024,
      'Desktop navigation test');

    const link = page.locator('nav ul a[href="/live-tables"]');

    await expect(link).toBeVisible();
    await link.click();

    await expect(page).toHaveURL(/\/live-tables\/?$/);
  });

  test('clicking Jackpots navigates to /jackpots', async ({
    page,
    viewport
  }) => {
    test.skip((viewport?.width ?? 0) < 1024,
      'Desktop navigation test');

    const link = page.locator('nav ul a[href="/jackpots"]');

    await expect(link).toBeVisible();
    await link.click();

    await expect(page).toHaveURL(/\/jackpots\/?$/);
  });

  test('clicking VIP navigates to /vip', async ({
    page,
    viewport
  }) => {
    test.skip((viewport?.width ?? 0) < 1024,
      'Desktop navigation test');

    const link = page.locator('nav ul a[href="/vip"]');

    await expect(link).toBeVisible();
    await link.click();

    await expect(page).toHaveURL(/\/vip\/?$/);
  });

  // ── Hero section ───────────────────────────────────────────────────

  test('hero section has a visible primary CTA button', async ({ page }) => {
    const home = new HomePage(page);

    await expect(home.heroPlayBtn).toBeVisible();
    await expect(home.heroPlayBtn).toBeEnabled();
  });

  // ── SEE ALL ────────────────────────────────────────────────────────

  test('SEE ALL button is visible and enabled', async ({ page }) => {
    const home = new HomePage(page);

    await expect(home.seeAllBtn).toBeVisible();
    await expect(home.seeAllBtn).toBeEnabled();
  });

  // ── Jackpot section ────────────────────────────────────────────────

  test('progressive jackpots section is present', async ({ page }) => {
    await scrollToBottom(page);

    const section = page.locator('section').filter({
      hasText: /progressive jackpots/i
    }).first();

    await expect(section).toBeVisible();
  });

  // ── Footer ─────────────────────────────────────────────────────────

  test('footer element exists after scrolling to bottom', async ({ page }) => {
    await scrollToBottom(page);

    const footer = page.locator('footer[aria-label="Site footer"]');

    await expect(footer).toBeAttached();
    await expect(footer).toBeVisible();
  });

  // ── Horizontal overflow ─────────────────────────────────────────────

  test('home page has no horizontal overflow', async ({ page }) => {
    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth
    }));

    expect(
      dimensions.documentWidth,
      `Horizontal overflow detected: document width is ${dimensions.documentWidth}px, viewport width is ${dimensions.viewportWidth}px`
    ).toBeLessThanOrEqual(dimensions.viewportWidth);
  });

});
