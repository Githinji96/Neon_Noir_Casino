# Implementation Tasks — seo-fixes

## Task List

- [x] 1. Create `public/sitemap.xml`
  - Create the file at `public/sitemap.xml` with the XML content specified in design.md Task 1.
  - Include all eight public routes with correct `<loc>`, `<lastmod>`, `<changefreq>`, and `<priority>` values.
  - Verify the file is well-formed XML with the correct sitemap namespace.
  - _Requirements: 1.1–1.9_

- [x] 2. Add Open Graph and social meta tags to `index.html`
  - Add the six meta tags from design.md Task 2 immediately before `</head>`.
  - Do not alter any existing meta, link, or CSP elements.
  - _Requirements: 2.1–2.5_

- [x] 3. Implement `usePageMeta` custom hook
  - Create `src/hooks/usePageMeta.ts` with the implementation from design.md Task 3.
  - On mount: set `document.title` and update `<meta name="description">` content.
  - On unmount: restore both to the site-wide fallbacks.
  - Create the description meta element if it doesn't exist in `document.head`.
  - _Requirements: 3.1–3.9_

- [x] 4. Wire `usePageMeta` into all eight public page components
  - 4a. `src/pages/CasinoLobby.tsx` — add `usePageMeta` call with home page title and description
  - 4b. `src/pages/JackpotsPage.tsx` — add `usePageMeta` call with jackpots title and description
  - 4c. `src/pages/LiveTablesPage.tsx` — add `usePageMeta` call with live tables title and description
  - 4d. `src/pages/VIPPage.tsx` — add `usePageMeta` call with VIP title and description
  - 4e. `src/pages/ContactPage.tsx` — add `usePageMeta` call with contact title and description
  - 4f. `src/pages/FAQPage.tsx` — add `usePageMeta` call with FAQ title and description
  - 4g. `src/pages/PrivacyPolicyPage.tsx` — add `usePageMeta` call with privacy policy title and description
  - 4h. `src/pages/TermsAndConditionsPage.tsx` — add `usePageMeta` call with terms title and description
  - Use the exact title and description strings from the table in design.md Task 4.
  - _Requirements: 3.6_

- [x] 5. Verify heading hierarchy (documentation only — no code changes required)
  - Confirm all eight public pages have exactly one `<h1>` element.
  - All pages were verified during design phase: `/` (HeroSection), `/jackpots`, `/live-tables`, `/vip`, `/contact`, `/faq`, `/privacy-policy`, `/terms` each have one `<h1>`.
  - Mark complete — no implementation needed.
  - _Requirements: 4.1_
