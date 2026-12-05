
import { test, expect, type Page } from '@playwright/test';

import {
    waitForPageReady,
    waitForAuthUI
} from './helpers/waitHelpers';

// ============================================================
// DEPOSIT MODAL HELPERS
// ============================================================

/**
 * Returns the M-PESA deposit modal.
 * The modal is rendered inside a fixed-position overlay.
 */
function getDepositModal(page: Page) {
    return page.locator('.fixed').filter({
        has: page.locator('h2').filter({
            hasText: /^m-pesa deposit$/i
        })
    }).first();
}

/**
 * Waits for the authenticated navbar and opens the deposit modal.
 *
 * The test fails if:
 * - The Deposit button is missing.
 * - The Deposit button is disabled.
 * - The modal does not open.
 */
async function openDepositModal(page: Page): Promise<void> {

    const depositButton = page
        .locator('nav')
        .getByRole('button', { name: /^deposit$/i });

    await expect(
        depositButton,
        'Deposit button should be visible in the authenticated navbar'
    ).toBeVisible({ timeout: 12_000 });

    await expect(
        depositButton,
        'Deposit button should be enabled'
    ).toBeEnabled();

    await depositButton.click();

    const modal = getDepositModal(page);

    await expect(
        modal.locator('h2').filter({
            hasText: /^m-pesa deposit$/i
        }),
        'M-PESA Deposit modal should open'
    ).toBeVisible({ timeout: 5_000 });
}

// ============================================================
// WITHDRAWAL MODAL HELPERS
// ============================================================

/**
 * WithdrawalModal uses createPortal(modal, document.body).
 *
 * The outermost modal element has:
 * fixed inset-0 z-[200]
 */
function getWithdrawOverlay(page: Page) {
    return page.locator('.fixed.inset-0.z-\\[200\\]');
}

/**
 * Waits for the authenticated navbar and opens the withdrawal modal.
 *
 * The test fails if:
 * - The Withdraw button is missing.
 * - The Withdraw button is disabled.
 * - The modal does not open.
 */
async function openWithdrawModal(page: Page): Promise<void> {

    const withdrawButton = page
        .locator('nav')
        .getByRole('button', { name: /^withdraw$/i });

    await expect(
        withdrawButton,
        'Withdraw button should be visible in the authenticated navbar'
    ).toBeVisible({ timeout: 12_000 });

    await expect(
        withdrawButton,
        'Withdraw button should be enabled'
    ).toBeEnabled();

    await withdrawButton.click();

    const overlay = getWithdrawOverlay(page);

    await expect(
        overlay.locator('h2').filter({
            hasText: /^withdraw$/i
        }),
        'Withdrawal modal should open'
    ).toBeVisible({ timeout: 5_000 });
}

// ============================================================
// AUTHENTICATION SETUP
// ============================================================

/**
 * Both suites require an authenticated user.
 *
 * Authentication failure is a test failure, not a skipped test.
 */
async function verifyAuthenticatedSession(page: Page): Promise<void> {

    // waitForAuthUI returns void and throws on timeout — that throw is the
    // failure signal. Capturing the return value and comparing to true always
    // fails because the return type is void (undefined).
    await waitForAuthUI(page).catch(() => {
        throw new Error(
            'Authentication must complete before testing deposit and withdrawal functionality'
        );
    });
}

// ============================================================
// DEPOSIT MODAL TESTS
// ============================================================

test.describe('Deposit Modal', () => {

    test.use({
        viewport: {
            width: 1440,
            height: 900
        }
    });

    test.beforeEach(async ({ page }) => {

        await page.goto('/');

        await waitForPageReady(page);

        await verifyAuthenticatedSession(page);

    });

    // --------------------------------------------------------
    // DEPOSIT MODAL DISPLAY
    // --------------------------------------------------------

    test('M-PESA DEPOSIT heading is visible', async ({ page }) => {

        await openDepositModal(page);

        await expect(
            getDepositModal(page).locator('h2')
        ).toHaveText(/m-pesa deposit/i);

    });

    test('"Deposit To" phone row is displayed', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        await expect(
            modal.locator('label').filter({
                hasText: /deposit to/i
            })
        ).toBeVisible();

    });

    test('CURRENT BALANCE row is displayed', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        // Balance row contains CURRENT BALANCE and a KES amount.

        await expect(
            modal.locator('span').filter({
                hasText: /^current balance$/i
            }).first()
        ).toBeVisible();

    });

    test('amount input is present', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        // Input uses type="text" with inputMode="numeric".

        const input = modal.locator(
            'input[inputmode="numeric"]'
        );

        await expect(input).toBeVisible();

        await expect(input).toBeEnabled();

    });

    test('quick-amount buttons 100 and 500 are present', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        await expect(
            modal.getByRole('button', {
                name: /^100$/
            })
        ).toBeVisible();

        await expect(
            modal.getByRole('button', {
                name: /^500$/
            })
        ).toBeVisible();

    });

    test('DEPOSIT VIA M-PESA button is visible', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        const depositButton = modal.getByRole('button', {
            name: /deposit via m-pesa/i
        });

        await expect(depositButton).toBeVisible();

        await expect(depositButton).toBeEnabled();

    });

    // --------------------------------------------------------
    // DEPOSIT AMOUNT VALIDATION
    // --------------------------------------------------------

    test('amount below KES 10 minimum shows error', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        const input = modal.locator(
            'input[inputmode="numeric"]'
        );

        const depositButton = modal.getByRole('button', {
            name: /deposit via m-pesa/i
        });

        await expect(input).toBeVisible();

        await expect(input).toBeEnabled();

        await input.fill('5');

        await depositButton.click();

        // Invalid amount should produce a validation error.
        // No real payment should be initiated.

        await expect(
            modal.locator('[data-testid="deposit-error"]')
        ).toBeVisible({
            timeout: 5_000
        });

    });

    test('amount above KES 150,000 maximum shows error', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        const input = modal.locator(
            'input[inputmode="numeric"]'
        );

        const depositButton = modal.getByRole('button', {
            name: /deposit via m-pesa/i
        });

        await expect(input).toBeVisible();

        await expect(input).toBeEnabled();

        await input.fill('200000');

        await depositButton.click();

        // Invalid amount should produce a validation error.

        await expect(
            modal.locator('[data-testid="deposit-error"]')
        ).toBeVisible({
            timeout: 5_000
        });

    });

    // --------------------------------------------------------
    // DEPOSIT MODAL CLOSING
    // --------------------------------------------------------

    test('modal closes when ✕ is clicked', async ({ page }) => {

        await openDepositModal(page);

        const modal = getDepositModal(page);

        const closeButton = modal.locator('button').filter({
            hasText: '✕'
        });

        await expect(closeButton).toBeVisible();

        await closeButton.click();

        await expect(
            modal.locator('h2').filter({
                hasText: /^m-pesa deposit$/i
            })
        ).not.toBeVisible({
            timeout: 5_000
        });

    });

});

// ============================================================
// WITHDRAWAL MODAL TESTS
// ============================================================

test.describe('Withdrawal Modal', () => {

    test.use({
        viewport: {
            width: 1440,
            height: 900
        }
    });

    test.beforeEach(async ({ page }) => {

        await page.goto('/');

        await waitForPageReady(page);

        await verifyAuthenticatedSession(page);

    });

    // --------------------------------------------------------
    // WITHDRAWAL MODAL DISPLAY
    // --------------------------------------------------------

    test('WITHDRAW heading is visible', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        await expect(
            overlay.locator('h2').filter({
                hasText: /^withdraw$/i
            })
        ).toBeVisible();

    });

    test('AVAILABLE balance label is displayed', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        await expect(
            overlay.locator('span').filter({
                hasText: /^available$/i
            })
        ).toBeVisible();

    });

    test('Min / Max / Daily limit labels are displayed', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        await expect(
            overlay.locator('p').filter({
                hasText: /^Min$/
            })
        ).toBeVisible();

        await expect(
            overlay.locator('p').filter({
                hasText: /^Max$/
            })
        ).toBeVisible();

        await expect(
            overlay.locator('p').filter({
                hasText: /^Daily$/
            })
        ).toBeVisible();

    });

    test('"Withdraw To" label is shown', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        await expect(
            overlay.locator('label').filter({
                hasText: /withdraw to/i
            })
        ).toBeVisible();

    });

    test('amount input is present', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        const input = overlay.locator(
            'input[inputmode="numeric"]'
        );

        await expect(input).toBeVisible();

        await expect(input).toBeEnabled();

    });

    test('REQUEST WITHDRAWAL button is visible', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        const requestButton = overlay.getByRole('button', {
            name: /request withdrawal/i
        });

        await expect(requestButton).toBeVisible();

        await expect(requestButton).toBeEnabled();

    });

    // --------------------------------------------------------
    // WITHDRAWAL AMOUNT VALIDATION
    // --------------------------------------------------------

    test('amount below KES 50 minimum shows validation error', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        const input = overlay.locator(
            'input[inputmode="numeric"]'
        );

        const requestButton = overlay.getByRole('button', {
            name: /request withdrawal/i
        });

        await expect(input).toBeVisible();

        await expect(input).toBeEnabled();

        await input.fill('5');

        await requestButton.click();

        // Invalid amount should produce a withdrawal validation error.

        await expect(
            overlay.locator('[data-testid="withdrawal-error"]')
        ).toBeVisible({
            timeout: 5_000
        });

    });

    // --------------------------------------------------------
    // WITHDRAWAL PROCESSING INFORMATION
    // --------------------------------------------------------

    test('processing time notice is visible', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        await expect(
            overlay.getByText(/admin review required/i)
        ).toBeVisible();

    });

    // --------------------------------------------------------
    // WITHDRAWAL MODAL CLOSING
    // --------------------------------------------------------

    test('modal closes when ✕ is clicked', async ({ page }) => {

        await openWithdrawModal(page);

        const overlay = getWithdrawOverlay(page);

        const closeButton = overlay.locator('button').filter({
            hasText: '✕'
        }).first();

        await expect(closeButton).toBeVisible();

        await closeButton.click();

        await expect(overlay).not.toBeVisible({
            timeout: 5_000
        });

    });

});
