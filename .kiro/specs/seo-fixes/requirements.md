# Requirements Document

## Introduction

Neon Noir Casino is a React SPA (single-page application) built with Vite. Its current Lighthouse SEO score is 91. The robots.txt has been corrected; the remaining audit gaps are a missing `sitemap.xml`, absent Open Graph / social meta tags in `index.html`, a single generic document title and meta description shared by all pages, and an unverified heading hierarchy. This feature closes those gaps to target a Lighthouse SEO score of 95 or above.

**Constraints that apply to every requirement:**
- No modifications to routing, authentication, game logic, RNG, payouts, wallet, or Supabase schema.
- No production domain is known; a placeholder domain (`https://www.neonnoircasino.com`) is used in the sitemap and Open Graph `og:url` tags.
- The existing Neon Noir UI design and colour scheme must be preserved.
- All title/description management must be client-side only (no server-side rendering).

## Glossary

- **SEO_Module**: The collection of files, utilities, and React hooks added or modified by this feature to improve search-engine discoverability.
- **Sitemap**: The `public/sitemap.xml` file that lists all publicly crawlable URLs for search engine indexers.
- **Open_Graph_Tags**: The `<meta property="og:*">` and `<meta name="twitter:*">` elements in `index.html` that control how the site appears when shared on social platforms.
- **Page_Title_Hook**: A React custom hook (`usePageMeta`) that updates `document.title` and the `<meta name="description">` content element imperatively on each page mount.
- **Public_Routes**: The eight SPA routes accessible without authentication: `/`, `/jackpots`, `/live-tables`, `/vip`, `/contact`, `/faq`, `/privacy-policy`, `/terms`.
- **Placeholder_Domain**: `https://www.neonnoircasino.com` — used wherever an absolute URL is required until a production domain is confirmed.

---

## Requirements

### Requirement 1: Sitemap Generation

**User Story:** As a search engine crawler, I want a valid `sitemap.xml` listing all public URLs, so that I can discover and index every crawlable page of Neon Noir Casino.

#### Acceptance Criteria

1. THE SEO_Module SHALL create a file at `public/sitemap.xml` that is served as a static asset.
2. THE Sitemap SHALL declare the XML namespace `xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"`.
3. THE Sitemap SHALL contain exactly one `<url>` entry for each of the eight Public_Routes: `/`, `/jackpots`, `/live-tables`, `/vip`, `/contact`, `/faq`, `/privacy-policy`, `/terms`.
4. WHEN constructing each `<url>` entry, THE Sitemap SHALL use the Placeholder_Domain to form absolute `<loc>` values (e.g. `https://www.neonnoircasino.com/jackpots`).
5. THE Sitemap SHALL include a `<lastmod>` element in `YYYY-MM-DD` format on each `<url>` entry.
6. THE Sitemap SHALL include a `<changefreq>` element on each `<url>` entry with a value appropriate to the page's update frequency (`weekly` for `/`, `/jackpots`, `/live-tables`; `monthly` for all others).
7. THE Sitemap SHALL include a `<priority>` element on each `<url>` entry with a value between 0.1 and 1.0.
8. THE Sitemap SHALL assign `<priority>1.0</priority>` to the root URL `/` and lower priorities to secondary pages.
9. IF the `sitemap.xml` file already exists at `public/sitemap.xml`, THEN THE SEO_Module SHALL replace it with the new version.
10. THE `robots.txt` file SHALL already contain the line `Sitemap: /sitemap.xml` — THE SEO_Module SHALL NOT modify `robots.txt`.

---

### Requirement 2: Open Graph and Social Meta Tags

**User Story:** As a social media platform (e.g. Twitter/X, Facebook, WhatsApp), I want structured Open Graph meta tags in the page `<head>`, so that link previews for Neon Noir Casino display a consistent title, description, type, and URL.

#### Acceptance Criteria

1. THE SEO_Module SHALL add the following meta tags to `index.html` inside the `<head>` element, before the closing `</head>` tag:
   - `<meta property="og:type" content="website">`
   - `<meta property="og:title" content="Neon Noir Casino — Cyberpunk iGaming Experience">`
   - `<meta property="og:description" content="Play progressive jackpots, live dealer tables, and cyberpunk slots at Neon Noir Casino.">`
   - `<meta property="og:url" content="https://www.neonnoircasino.com">`
   - `<meta name="twitter:card" content="summary_large_image">`
   - `<meta name="theme-color" content="#0a0014">`
2. THE SEO_Module SHALL NOT remove or alter any existing `<meta>` elements, `<link>` elements, or the Content Security Policy header already present in `index.html`.
3. WHEN a social platform fetches the page root URL, THE Open_Graph_Tags SHALL provide at minimum `og:title`, `og:description`, `og:type`, and `og:url` values so that a link preview can be rendered without error.
4. THE `theme-color` meta tag SHALL use the value `#0a0014`, which matches the dark background of the Neon Noir colour scheme.
5. THE SEO_Module SHALL NOT add an `og:image` tag until a production image asset is available; that tag is explicitly out of scope for this feature.

---

### Requirement 3: Per-Page Document Titles and Meta Descriptions

**User Story:** As a search engine, I want each public page to have a unique, descriptive `<title>` and `<meta name="description">` value, so that search result listings show relevant page-specific information rather than the site-wide fallback.

#### Acceptance Criteria

1. THE SEO_Module SHALL provide a `usePageMeta` custom React hook that accepts a `title` string and a `description` string as arguments.
2. WHEN the `usePageMeta` hook is called on component mount, THE Page_Title_Hook SHALL set `document.title` to the provided `title` value.
3. WHEN the `usePageMeta` hook is called on component mount, THE Page_Title_Hook SHALL locate the `<meta name="description">` element in `document.head` and update its `content` attribute to the provided `description` value.
4. WHEN the component that called `usePageMeta` unmounts, THE Page_Title_Hook SHALL restore `document.title` to the site-wide fallback `"Neon Noir Casino"`.
5. WHEN the component that called `usePageMeta` unmounts, THE Page_Title_Hook SHALL restore the `<meta name="description">` content to the site-wide fallback `"Neon Noir Casino — Cyberpunk iGaming Experience"`.
6. THE SEO_Module SHALL call `usePageMeta` in each of the eight page components for the Public_Routes, passing page-specific title and description values according to the following table:

   | Route            | `document.title`                                      | Meta description                                                                                   |
   |------------------|-------------------------------------------------------|----------------------------------------------------------------------------------------------------|
   | `/`              | `Neon Noir Casino — Cyberpunk iGaming Experience`     | `Play progressive jackpots, live dealer tables, and cyberpunk slots. Join Neon Noir Casino today.` |
   | `/jackpots`      | `Progressive Jackpots — Neon Noir Casino`             | `Spin for life-changing progressive jackpot prizes. Every bet grows the pool at Neon Noir Casino.` |
   | `/live-tables`   | `Live Casino Tables — Neon Noir Casino`               | `Play Roulette, Blackjack, and Baccarat with real dealers in real time at Neon Noir Casino.`        |
   | `/vip`           | `VIP Club — Neon Noir Casino`                         | `Earn points, unlock exclusive rewards, and rise through Bronze to Diamond tiers in the Neon Noir VIP Club.` |
   | `/contact`       | `Contact Support — Neon Noir Casino`                  | `Reach the Neon Noir Casino support team by email, phone, or live chat. We respond within 24 hours.` |
   | `/faq`           | `FAQ — Neon Noir Casino`                              | `Answers to common questions about accounts, deposits, withdrawals, games, and responsible gambling at Neon Noir Casino.` |
   | `/privacy-policy`| `Privacy Policy — Neon Noir Casino`                   | `Read the Neon Noir Casino Privacy Policy to understand how we collect, use, and protect your personal data.` |
   | `/terms`         | `Terms & Conditions — Neon Noir Casino`               | `Read the Neon Noir Casino Terms and Conditions governing account registration, gameplay, and withdrawals.` |

7. WHEN multiple public pages are navigated to in sequence within the same SPA session, THE Page_Title_Hook SHALL update `document.title` and the meta description independently for each page without accumulating stale values.
8. IF the `<meta name="description">` element does not exist in `document.head` at the time `usePageMeta` is invoked, THEN THE Page_Title_Hook SHALL create and append that element before updating its content.
9. THE SEO_Module SHALL NOT use any third-party head-management library (e.g. `react-helmet`) — the hook SHALL update the DOM imperatively using standard browser APIs (`document.title`, `querySelector`, `setAttribute`).

---

### Requirement 4: Heading Hierarchy Verification

**User Story:** As a developer, I want confirmation that every public page has exactly one `<h1>` element, so that the heading hierarchy is correct and consistent before the SEO audit is re-run.

#### Acceptance Criteria

1. THE SEO_Module SHALL verify that each of the eight Public_Routes renders exactly one `<h1>` element in its page component or a direct child component.
2. IF any public page renders zero `<h1>` elements, THEN THE SEO_Module SHALL add a semantically appropriate `<h1>` to that page component.
3. IF any public page renders more than one `<h1>` element, THEN THE SEO_Module SHALL demote the secondary headings to `<h2>` or lower as appropriate to the content hierarchy.
4. THE SEO_Module SHALL NOT change the visible text, styling, or colour of any existing heading element while performing hierarchy corrections.
5. WHEN heading hierarchy corrections are made, THE SEO_Module SHALL preserve the existing Tailwind classes and inline `style` props on all modified heading elements.
