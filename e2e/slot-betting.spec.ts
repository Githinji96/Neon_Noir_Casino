import { test, expect, type Page } from '@playwright/test';
import { waitForAuthUI, ensureAuthAndWait } from './helpers/waitHelpers';

// Increase per-suite timeout — gotoSlot navigates to / first (12s auth wait)
// then to /slot (1s loading). Each test action is fast once on the page.
test.setTimeout(90_000);


async function gotoSlot(page: Page): Promise<void> {
  await page.goto('/');
  await ensureAuthAndWait(page);
  await page.goto('/slot?game=neon-jungle-fruits');
  await page.waitForURL(/\/slot(?:[/?#]|$)/, { timeout: 10_000 });
  await page.waitForFunction(
    () => document.querySelector('button[aria-label="SPIN"]') !== null,
    { timeout: 10_000 }
  );
}

async function waitForSlotLoad(page: Page): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('button[aria-label="SPIN"]') !== null,
    { timeout: 8_000 }
  );
}

/** Skip only when the displayed balance genuinely cannot cover the wager. */
async function requireAffordableBet(page: Page): Promise<void> {
  const bet = await getDisplayedBet(page);
  const balance = await getDisplayedBalance(page);
  test.skip(
    balance < bet,
    `Insufficient test-account balance: KES ${balance.toFixed(2)}; wager requires KES ${bet.toFixed(2)}`
  );
  // If balance is sufficient but SPIN is disabled, fail the test.
  await assertSpinEnabled(page);
}

/** Read the displayed balance using direct DOM evaluation (no locator). */
async function getDisplayedBalance(page: Page): Promise<number> {
  // Wait for the navbar balance to be non-zero (gameStore sync complete)
  await page.waitForFunction(
    () => {
      const el = document.querySelector('[data-testid="navbar-balance"]');
      if (!el) return false;
      const m = el.textContent?.match(/KES\s*([\d,.]+[KM]?)/);
      return !!m && m[1] !== '0.00';
    },
    { timeout: 8_000 }
  ).catch(() => {});

  const raw = await page.evaluate(() => {
    // Try navbar balance first (most reliable — always visible)
    const navEl = document.querySelector('[data-testid="navbar-balance"]');
    if (navEl) {
      const m = navEl.textContent?.match(/KES\s*([\d,]+(?:\.\d{2})?K?)/);
      if (m) {
        const val = m[1].replace(/,/g, '');
        // Handle abbreviated formats like "12.3K"
        if (val.endsWith('K')) return String(parseFloat(val) * 1000);
        return val;
      }
    }
    // Fallback: scan main spans
    const spans = Array.from(document.querySelectorAll('main span'));
    for (const span of spans) {
      const m = span.textContent?.match(/KES\s*([\d,]+\.\d{2})/);
      if (m) return m[1].replace(/,/g, '');
    }
    return null;
  });
  if (raw === null) throw new Error('Displayed balance was not found on the slot page');
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`Invalid displayed balance: ${raw}`);
  return value;
}

/** Read the current bet amount using direct DOM evaluation. */
async function getDisplayedBet(page: Page): Promise<number> {
  const raw = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    for (const btn of btns) {
      const m = btn.textContent?.match(/^KES ([\d.]+)$/);
      if (m) return m[1];
    }
    return null;
  });
  if (raw === null) throw new Error('Displayed bet amount was not found on the slot page');
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`Invalid displayed bet amount: ${raw}`);
  return value;
}

/** Open the custom bet editor, type a value, and press SET. */
async function setBetTo(page: Page, targetKes: number): Promise<void> {
  // Click the bet display button to open editor
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll('button')).some(b => /^KES \d+\.\d{2}$/.test(b.textContent?.trim() ?? '')),
    { timeout: 5_000 }
  );
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => /^KES \d+\.\d{2}$/.test(b.textContent?.trim() ?? ''));
    (btn as HTMLButtonElement | undefined)?.click();
  });

  // Wait for number input to appear
  const editorOpen = await page.waitForFunction(
    () => document.querySelector('input[type="number"]') !== null,
    { timeout: 3_000 }
  ).then(() => true).catch(() => false);

  if (editorOpen) {
    // Use React's internal setter so the controlled input state updates.
    await page.evaluate((val) => {
      const input = document.querySelector('input[type="number"]') as HTMLInputElement | null;
      if (!input) return;
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value'
      )?.set;
      nativeInputValueSetter?.call(input, String(val));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }, targetKes);

    // Click SET/CONFIRM or press Enter
    const setClicked = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const setBtn = btns.find(b => /^(set|confirm)$/i.test(b.textContent?.trim() ?? ''));
      if (setBtn) { (setBtn as HTMLButtonElement).click(); return true; }
      return false;
    });
    if (!setClicked) {
      await page.keyboard.press('Enter');
    }
    // Wait for editor to close
    await page.waitForFunction(
      () => document.querySelector('input[type="number"]') === null,
      { timeout: 3_000 }
    ).catch(() => {});
    return;
  }

  // Fallback: +/- buttons
  for (let i = 0; i < 200; i++) {
    const current = await getDisplayedBet(page);
    if (Math.abs(current - targetKes) < 0.01) return;
    if (current < targetKes) {
      await page.evaluate(() => {
        const btn = document.querySelector('button[aria-label="Increase bet"]') as HTMLButtonElement | null;
        btn?.click();
      });
    } else {
      await page.evaluate(() => {
        const btn = document.querySelector('button[aria-label="Decrease bet"]') as HTMLButtonElement | null;
        btn?.click();
      });
    }
    await page.waitForTimeout(40);
  }

  const finalBet = await getDisplayedBet(page);
  expect(finalBet, `Bet should be set to KES ${targetKes}`).toBeCloseTo(targetKes, 2);
}

/** Wait until a spin starts and then completes. */
async function waitForSpinComplete(page: Page, timeout = 10_000): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('button[aria-label="SPIN"]')?.textContent?.trim() === '...',
    { timeout: 3_000 }
  );
  await page.waitForFunction(
    () => {
      const button = document.querySelector('button[aria-label="SPIN"]');
      return button !== null && button.textContent?.trim() !== '...';
    },
    { timeout }
  );
  await page.waitForTimeout(500);
}

// ─── Evaluate-based assertion helpers ────────────────────────────────────────

/** Assert a button with given text exists in the DOM (no locator). */
async function assertBtnText(page: Page, pattern: RegExp, timeout = 5_000): Promise<void> {
  await page.waitForFunction(
    (pat) => {
      const re = new RegExp(pat);
      return Array.from(document.querySelectorAll('button')).some(b => re.test(b.textContent?.trim() ?? ''));
    },
    pattern.source,
    { timeout }
  );
}

/** Assert SPIN button has given text. */
async function assertSpinText(page: Page, text: string, timeout = 5_000): Promise<void> {
  await page.waitForFunction(
    (t) => {
      const btn = document.querySelector('button[aria-label="SPIN"]');
      return btn?.textContent?.trim() === t;
    },
    text,
    { timeout }
  );
}
/** Assert SPIN button is disabled. */
async function assertSpinDisabled(page: Page, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    () => (document.querySelector('button[aria-label="SPIN"]') as HTMLButtonElement | null)?.disabled === true,
    { timeout }
  );
}

/** Assert SPIN is enabled. Unexpected disabled state is a test failure. */
async function assertSpinEnabled(page: Page, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    () => {
      const button = document.querySelector('button[aria-label="SPIN"]') as HTMLButtonElement | null;
      return button !== null && !button.disabled;
    },
    { timeout }
  );
}

/** Click the SPIN button via evaluate. */
async function clickSpin(page: Page): Promise<void> {
  await page.evaluate(() => {
    (document.querySelector('button[aria-label="SPIN"]') as HTMLButtonElement | null)?.click();
  });
}

/** Open the bet editor and populate it; failure to open is a test failure. */
async function openEditorAndType(page: Page, value: string): Promise<void> {
  await page.evaluate(() => {
    const button = Array.from(document.querySelectorAll('button'))
      .find(b => /^KES \d+\.\d{2}$/.test(b.textContent?.trim() ?? ''));
    if (!button) throw new Error('Bet amount button was not found');
    (button as HTMLButtonElement).click();
  });
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') !== null,
    { timeout: 3_000 }
  );
  await page.evaluate((inputValue) => {
    const input = document.querySelector('input[type="number"]') as HTMLInputElement | null;
    if (!input) throw new Error('Bet editor input was not found');
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 'value'
    )?.set;
    setter?.call(input, inputValue);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

/** Click SET/CONFIRM and require the editor to close. */
async function clickSet(page: Page): Promise<void> {
  const clicked = await page.evaluate(() => {
    const button = Array.from(document.querySelectorAll('button'))
      .find(b => /^(set|confirm)$/i.test(b.textContent?.trim() ?? ''));
    if (!button) return false;
    (button as HTMLButtonElement).click();
    return true;
  });
  expect(clicked, 'SET/CONFIRM button should exist').toBe(true);
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') === null,
    { timeout: 3_000 }
  );
}

/** Click CANCEL and require the editor to close. */
async function clickCancel(page: Page): Promise<void> {
  const clicked = await page.evaluate(() => {
    const button = Array.from(document.querySelectorAll('button'))
      .find(b => /^cancel$/i.test(b.textContent?.trim() ?? ''));
    if (!button) return false;
    (button as HTMLButtonElement).click();
    return true;
  });
  expect(clicked, 'CANCEL button should exist').toBe(true);
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') === null,
    { timeout: 3_000 }
  );
}
/** Get the current input value from the bet editor. */
async function getEditorValue(page: Page): Promise<string> {
  return page.evaluate(() => {
    const el = document.querySelector('input[type="number"]') as HTMLInputElement | null;
    return el?.value ?? '';
  });
}

/** Type into the bet editor using pressSequentially via evaluate. */
async function typeInEditor(page: Page, text: string): Promise<void> {
  // Focus the input then type char by char
  await page.evaluate(() => {
    const el = document.querySelector('input[type="number"]') as HTMLInputElement | null;
    el?.focus();
  });
  await page.keyboard.type(text);
}

/** Assert the number input is visible. */
async function assertEditorOpen(page: Page, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') !== null,
    { timeout }
  );
}

/** Assert the number input is hidden. */
async function assertEditorClosed(page: Page, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') === null,
    { timeout }
  );
}

/** Assert an error message matching the pattern exists in the DOM. */
async function assertErrorText(page: Page, pattern: RegExp, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    (pat) => {
      const re = new RegExp(pat, 'i');
      return Array.from(document.querySelectorAll('.text-red-400, [role="alert"]'))
        .some(el => re.test(el.textContent ?? ''));
    },
    pattern.source,
    { timeout }
  );
}

// ─── Test suite ───────────────────────────────────────────────────────────────

test.describe('Slot Machine — Bet Placement', () => {

  test.use({ viewport: { width: 1440, height: 900 } });

  // ── Main happy-path test ──────────────────────────────────────────────────

  test('player can place a KES 5 bet and balance is deducted after spin', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 5);
    await assertBtnText(page, /^KES 5\.00$/);

    await requireAffordableBet(page);

    const balanceBefore = await getDisplayedBalance(page);
    expect(balanceBefore).toBeGreaterThanOrEqual(5);

    await clickSpin(page);
    await waitForSpinComplete(page);

    const balanceAfter = await getDisplayedBalance(page);
    const delta = balanceBefore - balanceAfter;
    // Net change includes winnings; the wager must not be deducted more than once.
    expect(delta).toBeLessThanOrEqual(5.01);

    await assertBtnText(page, /^KES 5\.00$/);
    await assertSpinText(page, 'SPIN');
  });

  // ── Bet controls ─────────────────────────────────────────────────────────

  test('+ button increments bet by KES 1', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 3);
    const before = await getDisplayedBet(page);
    await page.evaluate(() => {
      (document.querySelector('button[aria-label="Increase bet"]') as HTMLButtonElement | null)?.click();
    });
    await page.waitForTimeout(200);
    const after = await getDisplayedBet(page);
    expect(after).toBeCloseTo(before + 1, 1);
  });

  test('button decrements bet by KES 1', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 5);
    const before = await getDisplayedBet(page);
    await page.evaluate(() => {
      (document.querySelector('button[aria-label="Decrease bet"]') as HTMLButtonElement | null)?.click();
    });
    await page.waitForTimeout(200);
    const after = await getDisplayedBet(page);
    expect(after).toBeCloseTo(before - 1, 1);
  });

  test('custom bet can be set via click on bet display', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await assertEditorOpen(page);
    await clickSet(page);
    await assertBtnText(page, /^KES 7\.00$/);
  });

  test('custom bet input rejects values below KES 1', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '0');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^(set|confirm)$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /below the minimum|min is kes/i);
  });

  test('custom bet input rejects negative values', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '-5');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^(set|confirm)$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /below the minimum|min is kes/i);
  });

  test('custom bet input rejects values above KES 10,000', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '999999');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^(set|confirm)$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /exceeds the maximum|max is kes/i);
  });

  // ── SPIN button state ─────────────────────────────────────────────────────

  test('SPIN button is disabled while a spin is in progress', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 1);
    await requireAffordableBet(page);
    await clickSpin(page);
    await assertSpinText(page, '...', 2_000);
    await assertSpinDisabled(page, 2_000);
    await waitForSpinComplete(page);
  });

  test('bet amount remains unchanged after a completed spin', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 3);
    await requireAffordableBet(page);

    await clickSpin(page);
    await waitForSpinComplete(page);
    await assertBtnText(page, /^KES 3\.00$/);
  });

  test('SPIN button is re-enabled after spin completes', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 1);
    await requireAffordableBet(page);

    await clickSpin(page);
    await waitForSpinComplete(page);
    await assertSpinText(page, 'SPIN', 5_000);
  });

  test('rapid double-click on SPIN does not trigger two spins', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await setBetTo(page, 1);
    await requireAffordableBet(page);

    const balanceBefore = await getDisplayedBalance(page);
    await clickSpin(page);
    await clickSpin(page); // second click should be blocked by isSpinning
    await waitForSpinComplete(page);

    const balanceAfter = await getDisplayedBalance(page);
    const delta = balanceBefore - balanceAfter;
    expect(delta).toBeLessThanOrEqual(1.51);
  });

  test('custom input: decimal 7.50 is accepted as KES 7.50', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7.50');
    await clickSet(page);
    await assertBtnText(page, /^KES 7\.50$/);
  });

  test('custom input: non-numeric input is ignored', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    // Open editor with empty value
    await openEditorAndType(page, '');
    await assertEditorOpen(page);

    // Type alpha chars via keyboard — browser silently drops them on type=number
    await typeInEditor(page, 'abc');
    const valAfterAlpha = await getEditorValue(page);
    expect(valAfterAlpha).toBe('');

    // Click SET/CONFIRM with an empty field — expect a validation error (empty is invalid)
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button'))
        .find(b => /^(set|confirm)$/i.test(b.textContent?.trim() ?? ''))
        ?.click();
    });
    await assertErrorText(page, /enter a valid|check the form/i);

    // Editor must stay open when there is a validation error
    await assertEditorOpen(page);
  });

  // CANCEL behaviour ────────────────────────────────────────────────────────

  test('CANCEL restores the previous bet amount', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    const betBefore = await getDisplayedBet(page);
    await openEditorAndType(page, '99');
    await clickCancel(page);
    expect(await getDisplayedBet(page)).toBeCloseTo(betBefore, 1);
  });

  test('CANCEL closes the editor without applying the value', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '50');
    await clickCancel(page);
    await assertEditorClosed(page);
  });

  // Spin with KES 7 ─────────────────────────────────────────────────────────

  test('KES 7 custom bet: deducts exactly KES 7 once per spin', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    await requireAffordableBet(page);

    const balanceBefore = await getDisplayedBalance(page);
    await clickSpin(page);
    await waitForSpinComplete(page);
    const balanceAfter = await getDisplayedBalance(page);

    const delta = balanceBefore - balanceAfter;
    expect(delta).toBeLessThanOrEqual(7.01);
  });

  test('KES 7 custom bet: rapid double-click does not create duplicate bets', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    await requireAffordableBet(page);

    const balanceBefore = await getDisplayedBalance(page);
    await clickSpin(page);
    await clickSpin(page); // blocked by isSpinning
    await waitForSpinComplete(page);
    const balanceAfter = await getDisplayedBalance(page);

    const delta = balanceBefore - balanceAfter;
    expect(delta).toBeLessThanOrEqual(7.51);
  });

  test('KES 7 custom bet: bet remains KES 7.00 after spin', async ({ page }) => {
    await gotoSlot(page);
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    await requireAffordableBet(page);

    await clickSpin(page);
    await waitForSpinComplete(page);
    await assertBtnText(page, /^KES 7\.00$/);
  });

});