import type { Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';

/**
 * Wait for Framer Motion animations to settle (default transition is ~300 ms).
 * Pass a longer delay for spring-based animations if needed.
 */
export async function waitForAnimation(page: Page, ms = 400): Promise<void> {
  await page.waitForTimeout(ms);
}

/**
 * Dismiss any full-screen loading spinners before interacting with the page.
 * Keeps tests from flaking while the auth store initialises.
 */
export async function waitForPageReady(page: Page, timeout = 8_000): Promise<void> {
  // Wait for the page to reach network idle (all initial fetches done)
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {
    /* Timeout waiting for network idle — page may still work */
  });

  // Additionally wait until any spinning loader (border-t-transparent) is gone
  await page
    .locator('[class*="animate-spin"]')
    .first()
    .waitFor({ state: 'hidden', timeout: 3_000 })
    .catch(() => {
      /* No spinner visible — page is already ready */
    });
}

/**
 * Wait for the authenticated navbar UI to appear.
 *
 * authStore.init() calls supabase.auth.getSession() then fetches the player
 * profile — this can take up to ~5 s on first load. Auth-gated elements
 * (⚙️ button, bell, DEPOSIT/WITHDRAW buttons) only render after that
 * completes, so a plain isVisible() check immediately after waitForPageReady
 * returns false and silently skips the test.
 *
 * This helper waits for the navbar balance element (data-testid="navbar-balance")
 * which appears as soon as the session is confirmed and profile is loaded.
 * Returns true when authenticated, false when no session could be confirmed
 * within the timeout.
 */
export async function waitForAuthUI(page: Page, timeout = 12_000): Promise<void> {
  await page
    .getByTestId('navbar-balance')
    .waitFor({ state: 'visible', timeout });
}

/**
 * Ensures the page has a valid, non-expired Supabase session before proceeding.
 *
 * Strategy:
 * 1. Wait up to 8s for the navbar balance to appear (fast path — token is fresh).
 * 2. If that fails, the stored token is likely expired. Sign in fresh via the
 *    Supabase SDK in Node context, inject the new session into the page's
 *    localStorage, then reload and wait again (up to 20s).
 *
 * This makes game-room beforeEach hooks resilient to stale auth-state.json
 * without requiring the JWT expiry to be extended on the Supabase dashboard.
 */
export async function ensureAuthAndWait(page: Page): Promise<void> {
  // Fast path: token is still valid
  const appeared = await page
    .getByTestId('navbar-balance')
    .waitFor({ state: 'visible', timeout: 8_000 })
    .then(() => true)
    .catch(() => false);

  if (appeared) return;

  // Slow path: token expired — get a fresh one from Node context and inject it
  const supabaseUrl = process.env.VITE_SUPABASE_URL ?? '';
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY ?? '';
  const email       = process.env.TEST_USER_EMAIL ?? '';
  const password    = process.env.TEST_USER_PASSWORD ?? '';

  if (!supabaseUrl || !supabaseKey || !email || !password) {
    throw new Error('[ensureAuthAndWait] Missing Supabase env vars — cannot re-authenticate');
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  let data: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>['data'];
  let error: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>['error'];
  try {
    ({ data, error } = await supabase.auth.signInWithPassword({ email, password }));
  } catch (networkErr) {
    throw new Error(
      `[ensureAuthAndWait] Network error reaching Supabase — check connectivity: ${networkErr}`
    );
  }
  if (error || !data.session) {
    throw new Error(`[ensureAuthAndWait] Re-authentication failed: ${error?.message ?? 'no session'}`);
  }

  const session    = data.session;
  const projectRef = supabaseUrl.replace('https://', '').split('.')[0];
  const storageKey = `sb-${projectRef}-auth-token`;

  // Inject the fresh session into the live page's localStorage and reload
  await page.evaluate(({ key, value }) => {
    localStorage.setItem(key, value);
  }, { key: storageKey, value: JSON.stringify(session) });

  await page.reload({ waitUntil: 'domcontentloaded' });

  // Now wait for the balance to appear with the fresh session
  await page
    .getByTestId('navbar-balance')
    .waitFor({ state: 'visible', timeout: 20_000 });
}

/**
 * Scroll to the bottom of the page so lazy-rendered sections (e.g. Footer)
 * enter the viewport and become visible.
 */
export async function scrollToBottom(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
}

/**
 * Measure horizontal overflow — returns true when the page body is wider than
 * the viewport (horizontal scroll bar would appear).
 */
export async function hasHorizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
}
