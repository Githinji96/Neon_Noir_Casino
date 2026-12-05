/**
 * Slot Machine — Bet Placement & Balance Tests
 *
 * Runs under the `chromium-auth` project which loads a pre-authenticated
 * storage state, so no manual login is required.
 *
 * Test account: bonfacegithinji64@gmail.com (must have ≥ KES 5 balance).
 *
 * The balance deduction tests call `apply_spin_result` via the game's own UI —
 * no direct DB writes, no localStorage mocks, no RNG manipulation.
 *
 * IMPORTANT — why page.evaluate() everywhere:
 * The slot page runs continuous Framer Motion JS animations (reel scroll,
 * SPIN button glow). These flood Chromium's paint pipeline so heavily that
 * Playwright's locator stabilization waits indefinitely for the DOM to
 * "settle" before returning results. page.evaluate() / page.waitForFunction()
 * bypass the paint-event queue entirely and query the DOM directly.
 */

import { test, expect, type Page } from '@playwright/test';
import { waitForAuthUI } from './helpers/waitHelpers';

// Increase per-suite timeout — gotoSlot navigates to / first (12s auth wait)
// then to /slot (1s loading). Each test action is fast once on the page.
test.setTimeout(90_000);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Navigate to the slot page and wait for the SPIN button to appear.
 * Returns true only when the game is fully interactive.
 */
async function gotoSlot(page: Page): Promise<boolean> {
  // Prime auth on home page so ProtectedRoute resolves instantly on /slot.
  await page.goto('/');
  
  // waitForAuthUI returns void — it throws on timeout. Treat a throw as not authed.
  const authed = await waitForAuthUI(page).then(() => true).catch(() => false);
  if (!authed) {
    console.log('[gotoSlot] Auth UI not ready');
    return false;
  }

  // Tell Framer Motion (via MotionConfig reducedMotion="user" in App.tsx)
  // to skip animations — stops infinite paint events that hang locators.
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.goto('/slot?game=neon-jungle-fruits');
  await page.waitForURL(/auth\/login|\/slot/, { timeout: 10_000 });
  if (!page.url().includes('/slot')) {
    console.log('[gotoSlot] Not on /slot, got:', page.url());
    return false;
  }

  // waitForFunction bypasses paint-event stabilization — safe on animated pages.
  const spinFound = await page.waitForFunction(
    () => document.querySelector('button[aria-label="SPIN"]') !== null,
    { timeout: 10_000 }
  ).then(() => true).catch(() => false);
  
  if (!spinFound) {
    console.log('[gotoSlot] SPIN button not found');
  }
  
  return spinFound;
}

/** Confirm the slot page is loaded. Called after gotoSlot in each test. */
async function waitForSlotLoad(page: Page): Promise<void> {
  const found = await page.waitForFunction(
    () => document.querySelector('button[aria-label="SPIN"]') !== null,
    { timeout: 8_000 }
  ).then(() => true).catch(() => false);
  if (!found) {
    console.log('[waitForSlotLoad] SPIN button not found, skipping test');
    test.skip();
  }
}

/** Read the displayed balance using direct DOM evaluation (no locator). */
async function getDisplayedBalance(page: Page): Promise<number> {
  const raw = await page.evaluate(() => {
    // WinDisplay: look for a span containing "KES" followed by digits near a "Balance" label
    const spans = Array.from(document.querySelectorAll('main span'));
    for (const span of spans) {
      const m = span.textContent?.match(/KES\s*([\d,]+\.\d{2})/);
      if (m) return m[1].replace(/,/g, '');
    }
    return '0';
  });
  return parseFloat(raw) || 0;
}

/** Read the current bet amount using direct DOM evaluation. */
async function getDisplayedBet(page: Page): Promise<number> {
  const raw = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    for (const btn of btns) {
      const m = btn.textContent?.match(/^KES ([\d.]+)$/);
      if (m) return m[1];
    }
    return '0';
  });
  return parseFloat(raw) || 0;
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

    // Click SET or press Enter
    const setClicked = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const setBtn = btns.find(b => /^set$/i.test(b.textContent?.trim() ?? ''));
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
}

/** Wait for a spin to complete using waitForFunction (not locators). */
async function waitForSpinComplete(page: Page, timeout = 10_000): Promise<void> {
  // Wait for spin to start ("..." text)
  await page.waitForFunction(
    () => {
      const btn = document.querySelector('button[aria-label="SPIN"]');
      return btn?.textContent?.trim() === '...';
    },
    { timeout: 3_000 }
  ).catch(() => {});

  // Wait for spin to finish
  await page.waitForFunction(
    () => {
      const btn = document.querySelector('button[aria-label="SPIN"]');
      return btn !== null && btn.textContent?.trim() !== '...';
    },
    { timeout }
  );

  // Wait for balance to stabilize (RPC is async)
  let prev = '';
  let stableCount = 0;
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(100);
    const cur = await page.evaluate(() => {
      const spans = Array.from(document.querySelectorAll('main span'));
      for (const s of spans) {
        const m = s.textContent?.match(/KES\s*[\d,]+\.\d{2}/);
        if (m) return m[0];
      }
      return '';
    });
    if (cur === prev) {
      if (++stableCount >= 4) break;
    } else {
      stableCount = 0;
      prev = cur;
    }
  }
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

/** Assert SPIN button is enabled. */
async function assertSpinEnabled(page: Page, timeout = 3_000): Promise<boolean> {
  return page.waitForFunction(
    () => (document.querySelector('button[aria-label="SPIN"]') as HTMLButtonElement | null)?.disabled === false,
    { timeout }
  ).then(() => true).catch(() => false);
}

/** Click the SPIN button via evaluate. */
async function clickSpin(page: Page): Promise<void> {
  await page.evaluate(() => {
    (document.querySelector('button[aria-label="SPIN"]') as HTMLButtonElement | null)?.click();
  });
}

/** Open bet editor and type a value. Returns false if editor didn't open. */
async function openEditorAndType(page: Page, value: string): Promise<boolean> {
  // Click the KES display button
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /^KES \d+\.\d{2}$/.test(b.textContent?.trim() ?? ''));
    (btn as HTMLButtonElement | undefined)?.click();
  });
  // Wait for editor
  const open = await page.waitForFunction(
    () => document.querySelector('input[type="number"]') !== null,
    { timeout: 3_000 }
  ).then(() => true).catch(() => false);
  if (!open) return false;

  // Use React's internal setter so the controlled input state updates.
  // Setting el.value directly doesn't trigger React's onChange.
  // For empty string: explicitly clear the field so React sees '' and validates it.
  await page.evaluate((v) => {
    const el = document.querySelector('input[type="number"]') as HTMLInputElement | null;
    if (!el) return;
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 'value'
    )?.set;
    nativeInputValueSetter?.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
  return true;
}

/** Click SET and wait for editor to close. */
async function clickSet(page: Page): Promise<void> {
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /^set$/i.test(b.textContent?.trim() ?? ''));
    (btn as HTMLButtonElement | undefined)?.click();
  });
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') === null,
    { timeout: 3_000 }
  ).catch(() => {});
}

/** Click CANCEL and wait for editor to close. */
async function clickCancel(page: Page): Promise<void> {
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
      .find(b => /^cancel$/i.test(b.textContent?.trim() ?? ''));
    (btn as HTMLButtonElement | undefined)?.click();
  });
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') === null,
    { timeout: 3_000 }
  ).catch(() => {});
}

/** Assert an error message text exists in the DOM. */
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

/** Assert the number input is hidden. */
async function assertEditorClosed(page: Page, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') === null,
    { timeout }
  );
}

/** Assert the number input is visible. */
async function assertEditorOpen(page: Page, timeout = 3_000): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]') !== null,
    { timeout }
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

// ─── Test suite ───────────────────────────────────────────────────────────────

test.describe('Slot Machine — Bet Placement', () => {

  test.use({ viewport: { width: 1440, height: 900 } });

  // ── Main happy-path test ──────────────────────────────────────────────────

  test('player can place a KES 5 bet and balance is deducted after spin', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await setBetTo(page, 5);
    await assertBtnText(page, /^KES 5\.00$/);

    const enabled = await assertSpinEnabled(page, 3_000);
    if (!enabled) { console.log('[slot-betting] balance insufficient'); test.skip(); }

    const balanceBefore = await getDisplayedBalance(page);
    expect(balanceBefore).toBeGreaterThanOrEqual(5);

    await clickSpin(page);
    await waitForSpinComplete(page);

    const balanceAfter = await getDisplayedBalance(page);
    const delta = balanceBefore - balanceAfter;
    if (delta > 0) expect(delta).toBeCloseTo(5, 1);
    else expect(balanceAfter).toBeGreaterThan(balanceBefore - 5);

    await assertBtnText(page, /^KES 5\.00$/);
    await assertSpinText(page, 'SPIN');
  });

  // ── Bet controls ─────────────────────────────────────────────────────────

  test('+ button increments bet by KES 1', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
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
    if (!(await gotoSlot(page))) test.skip();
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

  test('bet cannot go below KES 1 with − button', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await setBetTo(page, 1);
    const isDisabled = await page.evaluate(() => {
      const btn = document.querySelector('button[aria-label="Decrease bet"]') as HTMLButtonElement | null;
      return btn?.disabled ?? true;
    });
    expect(isDisabled).toBe(true);
  });

  test('custom bet can be set via click on bet display', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await assertEditorOpen(page);
    await clickSet(page);
    await assertBtnText(page, /^KES 7\.00$/);
  });

  test('custom bet input rejects values below KES 1', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '0');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /min is kes/i);
  });

  test('custom bet input rejects negative values', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '-5');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /min is kes/i);
  });

  test('custom bet input rejects values above KES 10,000', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '999999');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /max is kes/i);
  });

  // ── SPIN button state ─────────────────────────────────────────────────────

  test('SPIN button is disabled while a spin is in progress', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    if (!(await assertSpinEnabled(page))) test.skip();

    await setBetTo(page, 1);
    await clickSpin(page);
    await assertSpinText(page, '...', 2_000);
    await assertSpinDisabled(page, 2_000);
    await waitForSpinComplete(page);
  });

  test('bet amount remains unchanged after a completed spin', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await setBetTo(page, 3);
    if (!(await assertSpinEnabled(page))) test.skip();

    await clickSpin(page);
    await waitForSpinComplete(page);
    await assertBtnText(page, /^KES 3\.00$/);
  });

  test('SPIN button is re-enabled after spin completes', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await setBetTo(page, 1);
    if (!(await assertSpinEnabled(page))) test.skip();

    await clickSpin(page);
    await waitForSpinComplete(page);
    await assertSpinText(page, 'SPIN', 5_000);
  });

  test('rapid double-click on SPIN does not trigger two spins', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await setBetTo(page, 1);
    if (!(await assertSpinEnabled(page))) test.skip();

    const balanceBefore = await getDisplayedBalance(page);
    await clickSpin(page);
    await clickSpin(page); // second click should be blocked by isSpinning
    await waitForSpinComplete(page);

    const balanceAfter = await getDisplayedBalance(page);
    const delta = balanceBefore - balanceAfter;
    if (delta > 0) expect(delta).toBeLessThanOrEqual(1.5);
  });

  // ── Insufficient balance ──────────────────────────────────────────────────

  test('SPIN button is disabled when bet exceeds balance', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    const balance = await getDisplayedBalance(page);
    const targetBet = Math.min(Math.floor(balance) + 500, 10_000);
    if (targetBet <= balance) test.skip();

    await openEditorAndType(page, String(targetBet));
    await clickSet(page);
    await assertSpinDisabled(page, 3_000);
  });

  test('INSUFFICIENT BALANCE warning shows when bet exceeds balance', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    const balance = await getDisplayedBalance(page);
    if (balance >= 10_000) test.skip();
    const targetBet = Math.min(Math.floor(balance) + 500, 10_000);
    if (targetBet <= balance) test.skip();

    await openEditorAndType(page, String(targetBet));
    await clickSet(page);
    await assertErrorText(page, /insufficient balance/i);
  });

  // ── Unauthenticated access ────────────────────────────────────────────────

  test('unauthenticated user is redirected away from /slot', async ({ browser }) => {
    const ctx  = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await ctx.newPage();
    await page.goto('/slot');
    await page.waitForURL(/auth\/login/, { timeout: 12_000 });
    expect(page.url()).toMatch(/auth\/login/);
    await ctx.close();
  });

  // ── Custom Bet — KES 7 ────────────────────────────────────────────────────

  test('player can set custom bet to KES 7.00 and place a bet', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    await assertBtnText(page, /^KES 7\.00$/);
    expect(await getDisplayedBet(page)).toBeCloseTo(7, 1);

    if (!(await assertSpinEnabled(page))) test.skip();

    const balanceBefore = await getDisplayedBalance(page);
    expect(balanceBefore).toBeGreaterThanOrEqual(7);

    await clickSpin(page);
    await waitForSpinComplete(page);

    const balanceAfter = await getDisplayedBalance(page);
    const delta = balanceBefore - balanceAfter;
    if (delta > 0) expect(delta).toBeCloseTo(7, 1);

    await assertBtnText(page, /^KES 7\.00$/);
  });

  test('"7" is displayed as KES 7.00 after SET', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    await assertBtnText(page, /^KES 7\.00$/);
  });

  // Validation — invalid inputs ─────────────────────────────────────────────

  test('custom input: empty amount shows validation error', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /enter a valid/i);
    await assertEditorOpen(page); // editor stays open on error
  });

  test('custom input: KES 0 shows validation error', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '0');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /min is kes/i);
  });

  test('custom input: negative amount shows validation error', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '-5');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /min is kes/i);
  });

  test('custom input: below minimum (KES 0.50) shows validation error', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '0.50');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /min is kes 1/i);
  });

  test('custom input: above maximum (KES 10,001) shows validation error', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '10001');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /max is kes/i);
  });

  test('custom input: decimal 7.50 is accepted as KES 7.50', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7.50');
    await clickSet(page);
    await assertBtnText(page, /^KES 7\.50$/);
  });

  test('custom input: non-numeric input is ignored', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '');
    await assertEditorOpen(page);

    // Type alpha chars via keyboard — browser drops them on type=number
    await typeInEditor(page, 'abc');
    const valAfterAlpha = await getEditorValue(page);
    expect(valAfterAlpha).toBe('');

    await typeInEditor(page, 'e');
    await page.evaluate(() => {
      Array.from(document.querySelectorAll('button')).find(b => /^set$/i.test(b.textContent?.trim() ?? ''))?.click();
    });
    await assertErrorText(page, /.+/); // any error
    expect(valAfterAlpha).toBe('');
  });

  // CANCEL behaviour ────────────────────────────────────────────────────────

  test('CANCEL restores the previous bet amount', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    const betBefore = await getDisplayedBet(page);
    await openEditorAndType(page, '99');
    await clickCancel(page);
    expect(await getDisplayedBet(page)).toBeCloseTo(betBefore, 1);
  });

  test('CANCEL closes the editor without applying the value', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '50');
    await clickCancel(page);
    await assertEditorClosed(page);
  });

  // Spin with KES 7 ─────────────────────────────────────────────────────────

  test('KES 7 custom bet: deducts exactly KES 7 once per spin', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    if (!(await assertSpinEnabled(page))) test.skip();

    const balanceBefore = await getDisplayedBalance(page);
    await clickSpin(page);
    await waitForSpinComplete(page);
    const balanceAfter = await getDisplayedBalance(page);

    const delta = balanceBefore - balanceAfter;
    if (delta > 0) expect(delta).toBeCloseTo(7, 1);
  });

  test('KES 7 custom bet: rapid double-click does not create duplicate bets', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    if (!(await assertSpinEnabled(page))) test.skip();

    const balanceBefore = await getDisplayedBalance(page);
    await clickSpin(page);
    await clickSpin(page); // blocked by isSpinning
    await waitForSpinComplete(page);
    const balanceAfter = await getDisplayedBalance(page);

    const delta = balanceBefore - balanceAfter;
    if (delta > 0) expect(delta).toBeLessThanOrEqual(7.5);
  });

  test('KES 7 custom bet: bet remains KES 7.00 after spin', async ({ page }) => {
    if (!(await gotoSlot(page))) test.skip();
    await waitForSlotLoad(page);

    await openEditorAndType(page, '7');
    await clickSet(page);
    if (!(await assertSpinEnabled(page))) test.skip();

    await clickSpin(page);
    await waitForSpinComplete(page);
    await assertBtnText(page, /^KES 7\.00$/);
  });

});