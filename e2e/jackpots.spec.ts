
import { test, expect } from '@playwright/test';
import { JackpotsPage } from './pages/JackpotsPage';

test.describe('Jackpots Page', () => {

  // The page uses real-time animations and Supabase subscriptions.
  // Avoid networkidle because subscriptions may remain open.
  test.setTimeout(60_000);

  test.beforeEach(async ({ page }) => {
    await page.goto('/jackpots', {
      waitUntil: 'commit'
    });
  });

  // ── Page heading ───────────────────────────────────────────────────

  test('page heading is visible', async ({ page }) => {
    const heading = page.getByRole('heading', {
      level: 1,
      name: /progressive jackpots/i
    });

    await expect(heading).toBeVisible({
      timeout: 20_000
    });
  });

  // ── Sub-heading ────────────────────────────────────────────────────

  test('sub-heading describes jackpot mechanics', async ({ page }) => {
    const jp = new JackpotsPage(page);

    await expect(jp.subHeading).toBeVisible({
      timeout: 15_000
    });
  });

  // ── SPIN NOW button ────────────────────────────────────────────────

  test('at least one SPIN NOW button is present', async ({ page }) => {
    const jp = new JackpotsPage(page);

    await expect(jp.spinBtns.first()).toBeVisible({
      timeout: 20_000
    });
  });

  test('SPIN NOW buttons are enabled', async ({ page }) => {
    const jp = new JackpotsPage(page);

    await expect(jp.spinBtns.first()).toBeVisible({
      timeout: 20_000
    });

    await expect(jp.spinBtns.first()).toBeEnabled();
  });

  // ── Jackpot navigation ─────────────────────────────────────────────

  test('clicking SPIN NOW navigates to slot machine', async ({ page }) => {
    const jp = new JackpotsPage(page);

    const spinBtn = jp.spinBtns.first();

    await expect(spinBtn).toBeVisible({
      timeout: 20_000
    });

    await expect(spinBtn).toBeEnabled();

    // Confirm the authenticated navbar is available.
    const navBalance = page.getByTestId('navbar-balance');

    await expect(navBalance).toBeAttached({
      timeout: 10_000
    });

    await spinBtn.scrollIntoViewIfNeeded();
    await spinBtn.click();

    await expect(page).toHaveURL(/\/slot\/?$/, {
      timeout: 25_000
    });
  });

  // ── Jackpot amount ─────────────────────────────────────────────────

  test('jackpot amount in KES is visible on at least one card', async ({
    page
  }) => {
    const jackpotAmount = page
      .getByText(/KES\s*[\d,]+(?:\.\d{1,2})?/i)
      .first();

    await expect(jackpotAmount).toBeVisible({
      timeout: 20_000
    });
  });

  // ── Horizontal overflow ────────────────────────────────────────────

  test('page has no horizontal overflow', async ({ page }) => {
    const heading = page.getByRole('heading', {
      level: 1,
      name: /progressive jackpots/i
    });

    await expect(heading).toBeVisible({
      timeout: 20_000
    });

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
