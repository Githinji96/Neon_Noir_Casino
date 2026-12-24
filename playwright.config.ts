import { defineConfig } from '@playwright/test';

// .env.test is loaded automatically via the npm script (see package.json)
// or by passing --env-file=.env.test to node directly.

/**
 * Neon Noir Casino — Playwright configuration
 *
 * Run all tests:         npm run test:e2e
 * Interactive UI mode:   npm run test:e2e:ui
 * Single spec:           npx playwright test e2e/home.spec.ts
 * By project:            npx playwright test --project=chromium-auth
 *
 * Projects:
 *   desktop, laptop, tablet, mobile  — viewport variants, all specs, authenticated
 *   chromium-auth                    — desktop viewport, all specs, authenticated
 *   live-tables                      — liveTables.spec.ts only, 60s timeout
 *   registration                     — registration.spec.ts only, no auth state
 */

const BASE_URL   = process.env.BASE_URL   ?? 'http://localhost:5173';
const AUTH_STATE = 'e2e/.auth/auth-state.json';

const BROWSER_CHANNEL = process.env.BROWSER_CHANNEL ?? 'msedge';
const resolvedChannel = BROWSER_CHANNEL || undefined;

/** Specs excluded from the 4 viewport projects (desktop/laptop/tablet/mobile).
 *
 *  slot-betting: Real money bets. Running 5× across viewports deducts balance
 *                5× per test — excluded from viewport projects, runs only on chromium-auth.
 *  liveTables:   Needs 60s timeout for Supabase Realtime rounds.
 *  registration: Needs empty storageState (no active auth session).
 */
const VIEWPORT_IGNORE = [
  '**/liveTables.spec.ts',
  '**/registration.spec.ts',
  '**/slot-betting.spec.ts',
];

/** Specs excluded from chromium-auth (they have their own dedicated projects). */
const CHROMIUM_AUTH_IGNORE = [
  '**/liveTables.spec.ts',
  '**/registration.spec.ts',
];

export default defineConfig({
  testDir: './e2e',
  tsconfig: './e2e/tsconfig.json',

  timeout: 35_000,
  expect: { timeout: process.env.CI ? 20_000 : 10_000 },
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 5,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  globalSetup: './e2e/helpers/globalSetup.ts',

  use: {
    baseURL: BASE_URL,
    screenshot: 'only-on-failure',
    trace:      'on-first-retry',
    video:      'on-first-retry',
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
    channel: resolvedChannel,
    storageState: AUTH_STATE,
    launchOptions: {
      args: [
        '--disable-gpu',
        '--disable-gpu-compositing',
        '--disable-software-rasterizer',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        // Disable CSS animations/transitions — prevents browser crashes caused
        // by Framer Motion's infinite boxShadow animations running without GPU.
        '--animation-duration-scale=0',
      ],
    },
  },

  projects: [
    /* ── Desktop (1440×900) ───────────────────────────────────────── */
    {
      name: 'desktop',
      use: { channel: resolvedChannel, viewport: { width: 1440, height: 900 } },
      testIgnore: VIEWPORT_IGNORE,
    },

    /* ── Laptop (1366×768) ────────────────────────────────────────── */
    {
      name: 'laptop',
      use: { channel: resolvedChannel, viewport: { width: 1366, height: 768 } },
      testIgnore: VIEWPORT_IGNORE,
    },

    /* ── Tablet (768×1024) ────────────────────────────────────────── */
    {
      name: 'tablet',
      use: { channel: resolvedChannel, viewport: { width: 768, height: 1024 } },
      testIgnore: VIEWPORT_IGNORE,
    },

    /* ── Mobile (390×844) ─────────────────────────────────────────── */
    {
      name: 'mobile',
      use: {
        channel: resolvedChannel,
        viewport: { width: 390, height: 844 },
        userAgent:
          'Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 ' +
          '(KHTML, like Gecko) Chrome/90.0.4430.212 Mobile Safari/537.36',
        hasTouch: true,
        isMobile: true,
      },
      testIgnore: VIEWPORT_IGNORE,
    },

    /* ── chromium-auth (1440×900, authenticated) ──────────────────── */
    /* slot-betting runs here — excluded from viewport projects to avoid  */
    /* 5× real-money balance deductions, but runs once here on desktop.  */
    {
      name: 'chromium-auth',
      use: {
        channel: resolvedChannel,
        viewport: { width: 1440, height: 900 },
        storageState: AUTH_STATE,
      },
      testIgnore: CHROMIUM_AUTH_IGNORE,
    },

    /* ── Live Tables — dedicated, 60s timeout ─────────────────────── */
    {
      name: 'live-tables',
      use: {
        channel: resolvedChannel,
        viewport: { width: 1440, height: 900 },
        storageState: AUTH_STATE,
      },
      testMatch: ['**/liveTables.spec.ts'],
      timeout: 60_000,
    },

    /* ── Registration — dedicated, no auth state ──────────────────── */
    {
      name: 'registration',
      use: {
        channel: resolvedChannel,
        viewport: { width: 1440, height: 900 },
        storageState: { cookies: [], origins: [] },
      },
      testMatch: ['**/registration.spec.ts'],
      timeout: 60_000,
    },
  ],

  webServer: {
    command: process.env.CI ? 'npx vite preview --port 4173 --host' : 'npm run dev',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
