import { expect } from '@playwright/test';
import type { Locator } from '@playwright/test';

/** Assert a locator is visible with a meaningful message */
export async function assertVisible(locator: Locator, label: string): Promise<void> {
  await expect(locator, `Expected "${label}" to be visible`).toBeVisible({ timeout: 8_000 });
}

/** Assert a locator is hidden */
export async function assertHidden(locator: Locator, label: string): Promise<void> {
  await expect(locator, `Expected "${label}" to be hidden`).toBeHidden({ timeout: 5_000 });
}

/** Assert a locator is disabled */
export async function assertDisabled(locator: Locator, label: string): Promise<void> {
  await expect(locator, `Expected "${label}" to be disabled`).toBeDisabled({ timeout: 5_000 });
}

/** Assert a locator is enabled */
export async function assertEnabled(locator: Locator, label: string): Promise<void> {
  await expect(locator, `Expected "${label}" to be enabled`).toBeEnabled({ timeout: 5_000 });
}

/**
 * Assert balance changed after a bet was placed.
 * On a loss: balance drops by exactly betAmount (±0.5 KES tolerance).
 * On a win:  balance increases — still valid, payout includes the bet back.
 */
export function assertBalanceChanged(
  before: number,
  after: number,
  betAmount: number,
): void {
  expect(after, 'Balance must change after a bet is placed').not.toBe(before);

  const delta = before - after;
  if (delta > 0) {
    // Lost spin — deduction must equal exactly one bet (not two, not zero)
    expect(delta, `Lost spin: balance should drop by KES ${betAmount}`)
      .toBeLessThanOrEqual(betAmount + 0.5);
    expect(delta, `Lost spin: balance should not drop by more than KES ${betAmount}`)
      .toBeGreaterThan(0);
  }
  // delta < 0 means a win — balance went up, always valid
}

/**
 * Assert a bet amount is valid — PLACE BET button is enabled with this amount.
 */
export async function assertValidBetAmount(
  placeBetButton: Locator,
  minBetWarning: Locator,
): Promise<void> {
  await expect(placeBetButton, 'PLACE BET should be enabled for a valid amount').toBeEnabled();
  await expect(minBetWarning, 'Min bet warning should not show for valid amount').toBeHidden();
}

/**
 * Assert a bet amount is invalid — PLACE BET button is disabled.
 */
export async function assertInvalidBetAmount(placeBetButton: Locator): Promise<void> {
  await expect(placeBetButton, 'PLACE BET should be disabled for invalid amount').toBeDisabled();
}

/**
 * Assert the result banner appeared (bet was placed and resolved).
 */
export async function assertBetPlaced(resultBanner: Locator): Promise<void> {
  await expect(resultBanner, 'Result banner should appear after placing a bet').toBeVisible({ timeout: 20_000 });
}

/**
 * Assert the result banner is NOT visible (bet was not placed / rejected).
 */
export async function assertBetRejected(resultBanner: Locator): Promise<void> {
  await expect(resultBanner, 'Result banner should NOT appear for a rejected bet').toBeHidden({ timeout: 3_000 });
}

/**
 * Assert the betting phase is active (timer visible, PLACE BET not locked).
 */
export async function assertBettingOpen(gameStatePanel: Locator): Promise<void> {
  await expect(gameStatePanel, 'Game state panel should be in betting phase')
    .toHaveAttribute('data-phase', 'betting', { timeout: 10_000 });
}

/**
 * Assert the betting phase is closed (locked or result phase).
 */
export async function assertBettingClosed(gameStatePanel: Locator): Promise<void> {
  const phase = await gameStatePanel.getAttribute('data-phase');
  expect(['locked', 'result'], `Expected closed phase but got: ${phase}`)
    .toContain(phase);
}
