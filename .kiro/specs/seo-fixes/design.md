# Technical Design Document — seo-fixes

## Overview

This feature adds the remaining SEO infrastructure to Neon Noir Casino: a `sitemap.xml`, Open Graph meta tags in `index.html`, a `usePageMeta` hook for per-page titles and descriptions, and a heading hierarchy verification pass. All work is client-side and static-file based — no server changes, no routing changes, no third-party libraries.

---

## Architecture

### File map

```
public/
  robots.txt        ← already implemented, no changes
  sitemap.xml       ← Task 1: new static file

index.html          ← Task 2: add OG/social meta tags

src/
  hooks/
    usePageMeta.ts  ← Task 3: new custom hook

  pages/
    CasinoLobby.tsx       ← Task 4a: add usePageMeta call
    JackpotsPage.tsx      ← Task 4b: add usePageMeta call
    LiveTablesPage.tsx    ← Task 4c: add usePageMeta call
    VIPPage.tsx           ← Task 4d: add usePageMeta call
    ContactPage.tsx       ← Task 4e: add usePageMeta call
    FAQPage.tsx           ← Task 4f: add usePageMeta call
    PrivacyPolicyPage.tsx ← Task 4g: add usePageMeta call
    TermsAndConditionsPage.tsx ← Task 4h: add usePageMeta call
```

---

## Task 1 — sitemap.xml

A plain XML file placed in `public/` so Vite copies it to `dist/` as-is during build. It is served as a static asset at `/sitemap.xml`.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://www.neonnoircasino.com/</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/jackpots</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/live-tables</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/vip</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/contact</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/faq</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/privacy-policy</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>
  <url>
    <loc>https://www.neonnoircasino.com/terms</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>
</urlset>
```

---

## Task 2 — Open Graph tags in index.html

Add six meta tags before `</head>`. Do not touch any existing elements.

```html
<!-- Open Graph / social sharing -->
<meta property="og:type" content="website" />
<meta property="og:title" content="Neon Noir Casino — Cyberpunk iGaming Experience" />
<meta property="og:description" content="Play progressive jackpots, live dealer tables, and cyberpunk slots at Neon Noir Casino." />
<meta property="og:url" content="https://www.neonnoircasino.com" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#0a0014" />
```

---

## Task 3 — usePageMeta hook

```ts
// src/hooks/usePageMeta.ts
import { useEffect } from 'react';

const FALLBACK_TITLE = 'Neon Noir Casino';
const FALLBACK_DESC  = 'Neon Noir Casino — Cyberpunk iGaming Experience';

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;

    let el = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', 'description');
      document.head.appendChild(el);
    }
    el.setAttribute('content', description);

    return () => {
      document.title = FALLBACK_TITLE;
      const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', FALLBACK_DESC);
    };
  }, [title, description]);
}
```

---

## Task 4 — Wire usePageMeta into each public page

Each page component imports and calls `usePageMeta` with its specific title and description at the top of the component body (alongside existing `useEffect` hooks). No JSX changes.

| Page file | Title | Description |
|---|---|---|
| `CasinoLobby.tsx` | `Neon Noir Casino — Cyberpunk iGaming Experience` | `Play progressive jackpots, live dealer tables, and cyberpunk slots. Join Neon Noir Casino today.` |
| `JackpotsPage.tsx` | `Progressive Jackpots — Neon Noir Casino` | `Spin for life-changing progressive jackpot prizes. Every bet grows the pool at Neon Noir Casino.` |
| `LiveTablesPage.tsx` | `Live Casino Tables — Neon Noir Casino` | `Play Roulette, Blackjack, and Baccarat with real dealers in real time at Neon Noir Casino.` |
| `VIPPage.tsx` | `VIP Club — Neon Noir Casino` | `Earn points, unlock exclusive rewards, and rise through Bronze to Diamond tiers in the Neon Noir VIP Club.` |
| `ContactPage.tsx` | `Contact Support — Neon Noir Casino` | `Reach the Neon Noir Casino support team by email, phone, or live chat. We respond within 24 hours.` |
| `FAQPage.tsx` | `FAQ — Neon Noir Casino` | `Answers to common questions about accounts, deposits, withdrawals, games, and responsible gambling at Neon Noir Casino.` |
| `PrivacyPolicyPage.tsx` | `Privacy Policy — Neon Noir Casino` | `Read the Neon Noir Casino Privacy Policy to understand how we collect, use, and protect your personal data.` |
| `TermsAndConditionsPage.tsx` | `Terms & Conditions — Neon Noir Casino` | `Read the Neon Noir Casino Terms and Conditions governing account registration, gameplay, and withdrawals.` |

---

## Task 5 — Heading hierarchy verification (already complete)

Inspection confirmed all eight public pages have exactly one `<h1>`. No code changes needed. Task is a documentation-only confirmation.

---

## Constraints

- No third-party libraries added.
- No routing, auth, game logic, or Supabase schema changes.
- `usePageMeta` uses only `useEffect` and standard DOM APIs.
- The placeholder domain `https://www.neonnoircasino.com` must be replaced with the real domain before production deployment.
