# Requirements Document

## Introduction

When a player switches the Neon Noir Casino App from English to Swahili, parts of the interface remain in English. The existing i18n layer (`src/i18n/translations.ts`, `src/i18n/useTranslation.ts`) and the persisted language setting (`src/store/settingsStore.ts`, selected in `src/components/SettingsModal.tsx`) already work; the defect is coverage. Only `src/components/Navbar.tsx`, `src/pages/SlotMachine.tsx`, `src/pages/SlotMachine/SpinControls.tsx`, and `src/pages/SlotMachine/BettingControls.tsx` currently consume `useTranslation()`, while the majority of player-facing components render hardcoded English strings — for example `src/components/BottomNav.tsx` (`Home`, `Promos`, `Spin`, `History`, `Support`), `src/components/Footer.tsx` (link columns, newsletter validation messages, responsible-gambling notice), `src/components/SettingsModal.tsx` (tab labels, section titles, button captions, inline validation messages), `src/components/AuthModal.tsx` (`SIGN IN`, placeholders, error text), `src/pages/VIPPage.tsx` (tier, cashback, and leaderboard copy), and `src/components/JackpotWinToast.tsx` (`JACKPOT WON!`, `Won by`).

This feature completes Swahili localization across the entire player-facing experience: a full audit of hardcoded strings, Swahili translations for every player-facing surface (navigation, authentication, wallet, gameplay, notifications, settings, promotions, legal/static pages, footer, tooltips, placeholders, validation messages), localization of frontend-rendered dynamic messages (loading, success, error, empty, transaction-status, and game-outcome states), and enforcement of centralized translation-key management — all while preserving the existing UI, layout, styling, functionality, and game mechanics, and without regressing the existing English and French locales.

## Glossary

- **Application**: The Neon Noir Casino player-facing web app served from `src/App.tsx` (React + Vite), including all player routes and their components, excluding the Admin Panel.
- **Translation_Layer**: The existing i18n architecture in `src/i18n/translations.ts` (typed `Translations` interface plus per-locale dictionaries `en`, `sw`, `fr`, exported as `TRANSLATIONS`) and `src/i18n/useTranslation.ts` (the `useTranslation()` hook that resolves the active locale from `settings.language` with English fallback).
- **Translation_Key**: A named property of the `Translations` interface (e.g. `nav_slots`, `deposit_amount`) whose localized value is rendered instead of a literal string.
- **Locale**: A value of the `Locale` type defined in `src/i18n/translations.ts`: `'en'`, `'sw'`, or `'fr'`. This feature targets `'en'` and `'sw'`; `'fr'` must keep working exactly as before.
- **Hardcoded_String**: A user-facing English literal rendered in JSX, passed to `setTitle`/message state, used as a `placeholder`, `aria-label`, `title`/tooltip, or option label in any player-facing component, instead of being resolved through the Translation_Layer.
- **Player-Facing UI**: All routes and components reachable by a player: pages under `src/pages/` except `src/pages/admin/`, components under `src/components/` except `src/components/admin/` (Navbar, BottomNav, Footer, all modals: AuthModal, DepositModal, WithdrawalModal, ChangeMpesaModal, SettingsModal, LeaderboardModal, JackpotDetailsModal, JackpotWinModal, PaytableModal; toasts: JackpotWinToast, NearMissToast, NotificationBell; auth components under `src/components/auth/`; live components under `src/components/live/`; mini-game components under `src/components/miniGames/` including `games/`; slot views under `src/pages/SlotMachine/`; and `src/pixi/GameCanvas.tsx`).
- **Admin Panel**: The super-admin-only route tree under `src/pages/admin/` with components under `src/components/admin/`. Internal tooling; explicitly out of localization scope for this feature.
- **Proper_Noun**: Brand names and intentionally untranslated terms — `Neon Noir`, game titles such as `Neon Jungle Fruits`, `Mega Moolah Noir`, `Neon Samurai`, `Lucky Wheel`, `Crystal Match`, `Mystery Multiplier`, `Scratch Card`, `Treasure Chest`; payment brands `M-PESA`, `Airtel Money`, `VISA`, `Mastercard`; currency code `KES`; and technical terms `RTP`, `VIP`. Proper_Nouns SHALL remain identical in every locale.
- **Dynamic_Message**: Text whose content originates at runtime rather than from static JSX: frontend-rendered Supabase error/status strings mapped from codes the Application controls (deposit/withdraw transaction statuses, auth error results, jackpot and mini-game outcome events), loading states, success/error/empty states, and locally generated notification titles/bodies. It excludes raw backend-authored free text that the Application merely surfaces verbatim (e.g. notification rows written by backend jobs), which is classified as Backend-Authored Text.
- **Backend-Authored Text**: Notification/message content stored in Supabase (`notifications` table `title`/`message`) that is produced by backend jobs and displayed as-is; out of scope for Swahili translation in this feature, and SHALL remain displayable unchanged.
- **Language Persistence**: The persisted `settings.language` value stored by `src/store/settingsStore.ts` under the zustand `persist` key `neon-noir-settings-v2` and synced to Supabase `user_preferences`.

## Requirements

### Requirement 1: Localization Scope and Exclusions

**User Story:** As a product owner, I want an explicit localization scope, so that Swahili coverage is measured against a precise, auditable boundary instead of a sample of pages.

#### Acceptance Criteria

1. THE Application SHALL render every Player-Facing UI string through the Translation_Layer with complete `en` and `sw` values when the respective locale is selected.
2. WHERE the Admin Panel is displayed, THE Application SHALL keep Admin Panel text in English without translation keys, because the Admin Panel is internal Super-Admin tooling.
3. WHERE a string is a Proper_Noun, THE Application SHALL render the string identically in the `en` and `sw` locales.
4. WHERE content is Backend-Authored Text, THE Application SHALL display that content verbatim in both locales without altering the stored data.
5. WHERE a player selects the `fr` locale, THE Application SHALL resolve translations through the existing `fr` dictionary and English fallback exactly as before this feature.

### Requirement 2: Translation Audit

**User Story:** As a developer, I want a complete inventory of untranslated player-facing strings, so that translation work can be derived mechanically from a list instead of ad-hoc discovery.

#### Acceptance Criteria

1. WHEN the audit is performed on the Player-Facing UI sources under `src/pages/` (excluding `src/pages/admin/`), `src/components/` (excluding `src/components/admin/`), `src/pixi/GameCanvas.tsx`, and `src/store/` modules that produce user-facing message strings, THE Application repository SHALL contain an audit artifact listing each Hardcoded_String with its source file and the Translation_Key that replaces it.
2. WHEN the audit identifies conditional UI content, dynamically composed strings (template literals producing visible messages), placeholders, `aria-label`s, `title` tooltips, button labels, validation messages, empty-state texts, and loading texts, THE audit artifact SHALL include each occurrence with its rendering context.
3. WHEN the audit is complete, THE Application source code SHALL contain no Hardcoded_String in Player-Facing UI components outside the documented Proper_Noun, Admin Panel, and Backend-Authored Text exclusions.

### Requirement 3: Navigation and Shell Localization

**User Story:** As a Swahili-speaking player, I want the navigation shell fully in Swahili, so that I can orient myself on every page.

#### Acceptance Criteria

1. WHEN the `sw` locale is active, THE Application SHALL render the desktop Navbar (`src/components/Navbar.tsx`), mobile BottomNav (`src/components/BottomNav.tsx`) including all item labels (`Home`, `Promos`, `Spin`, `History`, `Support`), page titles/headings, and all shared shell controls through Translation_Keys with Swahili values.
2. WHEN the `sw` locale is active, THE Application SHALL render every Footer (`src/components/Footer.tsx`) element through Translation_Keys: link-column headings (`Casino Games`, `Player Account`, `Support`), every footer link label (Slots, Live Tables, Progressive Jackpots, VIP Club, Leaderboard, Login, Register, Deposit, Withdraw, Responsible Gambling, Help Center, FAQ, Contact Support, Terms & Conditions, Privacy Policy, AML Policy, Cookies Policy, Privacy, Terms, Sitemap), the brand description paragraph, newsletter label and `JOIN` button, responsible-gambling notice, payment-methods caption, and copyright line.
3. WHEN the `sw` locale is active, THE Application SHALL render scroll-to-top, back-to-game, and close-control accessible labels (`aria-label`, `title`) in Swahili.

### Requirement 4: Authentication Localization

**User Story:** As a Swahili-speaking player, I want every authentication surface in Swahili, so that I can register, sign in, recover my password, and sign out without reading English.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and an authentication page is displayed (Login `src/pages/auth/LoginPage.tsx`, SignUp `src/pages/auth/SignUpPage.tsx`, ForgotPassword `src/pages/auth/ForgotPasswordPage.tsx`, ResetPassword `src/pages/auth/ResetPasswordPage.tsx`, AuthCallback `src/pages/auth/AuthCallbackPage.tsx`), THE Application SHALL render all headings, sub-headings, field labels, placeholders, helper texts, and action buttons through Translation_Keys with Swahili values.
2. WHEN the `sw` locale is active and `src/components/AuthModal.tsx` is opened, THE Application SHALL render the modal title (`SIGN IN`), input placeholders (`Email`, `Password`), submit/loading button captions, no-account prompt, close-button accessible label, and error text through Translation_Keys with Swahili values.
3. WHEN the `sw` locale is active, THE Application SHALL render Logout controls (Navbar item, Settings sidebar entry, all-devices logout) through Translation_Keys with Swahili values.

### Requirement 5: Wallet and Transactions Localization

**User Story:** As a Swahili-speaking player, I want deposit, withdrawal, balance, and transaction-history surfaces in Swahili, so that I can manage money confidently.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and `src/components/DepositModal.tsx` is opened, THE Application SHALL render every visible string through Translation_Keys with Swahili values, including title, target field, amount field, limits text, action button, pending/verified states, and failure messages.
2. WHEN the `sw` locale is active and `src/components/WithdrawalModal.tsx` is opened, THE Application SHALL render every visible string through Translation_Keys with Swahili values, including available balance, limits, action button, and processing explanations.
3. WHEN the `sw` locale is active and `src/components/ChangeMpesaModal.tsx` is opened, THE Application SHALL render every visible label, placeholder, validation message, and button in Swahili through Translation_Keys.
4. WHEN the `sw` locale is active and balance, transaction-history, game-history, or pending-status values are displayed anywhere in Player-Facing UI (Navbar pending chip, Settings account tab, notifications page transaction list), THE Application SHALL render their labels and status texts through Translation_Keys with Swahili values.

### Requirement 6: Gameplay and Game-Related Message Localization

**User Story:** As a Swahili-speaking player, I want the slot machine, mini-games, live tables, and jackpots fully in Swahili, so that betting, spinning, and outcomes are understandable in my language.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and the slot experience is displayed (`src/pages/SlotMachine.tsx` and `src/pages/SlotMachine/` subcomponents: `BettingControls`, `SpinControls`, `FreeSpinsBanner`, `WinDisplay`, `ReelGrid`, `SymbolCell`, `PaytableModal`, `src/pixi/GameCanvas.tsx`), THE Application SHALL render every visible control, banner, win/loss/payout label, funds error, free-spin counter, paytable content, and lobby-return control through Translation_Keys with Swahili values.
2. WHEN the `sw` locale is active and a mini-game is displayed (`src/components/miniGames/` including `MiniGameCard`, `MiniGameModal`, `MiniGameHistoryPanel`, `MiniGameLayout`, `MiniJackpotGamesSection`, and `games/` entries: CrystalMatchGame, LuckyWheelGame, MiniSlotGame, MysteryMultiplierGame, ScratchCardGame, TreasureChestGame), THE Application SHALL render every instruction, status, history, and button string through Translation_Keys with Swahili values.
3. WHEN the `sw` locale is active and live-table surfaces are displayed (`src/pages/LiveTablesPage.tsx`, `src/pages/LiveTableRoom.tsx`, `src/components/live/TableCard.tsx`, including table names in `src/config/liveTablesData.ts` that are descriptive copy rather than Proper_Nouns), THE Application SHALL render every visible label, seat/bet prompt, and status string through Translation_Keys with Swahili values.
4. WHEN the `sw` locale is active and jackpot surfaces are displayed (`src/pages/JackpotsPage.tsx`, `src/pages/ProgressiveJackpotsSection.tsx`, `src/components/JackpotCard.tsx`, `src/components/JackpotDetailsModal.tsx`, `src/components/JackpotWinModal.tsx`, `src/components/JackpotWinToast.tsx`), THE Application SHALL render headings, countdown/reset labels, prize descriptions, win-modal text, and toast text (`JACKPOT WON!`, `Won by`) through Translation_Keys with Swahili values.

### Requirement 7: VIP, Promotions, and Leaderboard Localization

**User Story:** As a Swahili-speaking player, I want the VIP club, promotions, bonuses, cashback, and leaderboard in Swahili, so that loyalty and reward information is clear in my language.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and `src/pages/VIPPage.tsx` is displayed, THE Application SHALL render every heading, tier label, tier-benefit line, points label, progress text, guest sign-in prompts, and how-to-earn copy through Translation_Keys with Swahili values, while tier names defined in `src/config/vipConfig.ts` remain treated per the Proper_Noun rule where they are brand-style tier names.
2. WHEN the `sw` locale is active and cashback components are displayed (`src/components/WeeklyCashbackCard.tsx`, `src/components/WeeklyCashbackHistory.tsx`), THE Application SHALL render amounts-context labels, headings, empty states, and history entries through Translation_Keys with Swahili values, formatting numeric amounts identically to the English locale.
3. WHEN the `sw` locale is active and the leaderboard is displayed (`src/components/LeaderboardModal.tsx` and VIP leaderboard section), THE Application SHALL render its title, column headings, rank/points labels, empty-state text, and placeholder username text through Translation_Keys with Swahili values.

### Requirement 8: Settings, Account, and Responsible Gaming Localization

**User Story:** As a Swahili-speaking player, I want account settings and responsible-gaming tools in Swahili, so that I can configure limits and account actions safely.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and `src/components/SettingsModal.tsx` is opened, THE Application SHALL render all six sidebar tab labels (`Account`, `Wallet & Limits`, `Game`, `Notifications`, `Security`, `Preferences`), the `Logout` entry, every section title, row label, toggle caption, select-option label, input placeholder, and footer caption through Translation_Keys with Swahili values.
2. WHEN the `sw` locale is active and the player uses the Security tab flows, THE Application SHALL render password-change labels and inline messages (`Passwords do not match`, `Min 8 characters`, success confirmation), suspend/self-exclusion copy and confirmations, delete-account copy and confirmations, and their loading button captions through Translation_Keys with Swahili values.
3. WHEN the `sw` locale is active and the player uses responsible-gaming controls (limits enablement, deposit/loss limit fields, `0 = no limit` placeholders), THE Application SHALL render every label and helper text through Translation_Keys with Swahili values.
4. WHEN the `sw` locale is active and any settings operation fails, THE Application SHALL present the failure through a localized message key rather than a raw English literal.

### Requirement 9: Notifications, Toasts, and Static Page Localization

**User Story:** As a Swahili-speaking player, I want notifications, toasts, alerts, and informational pages in Swahili, so that no visible surface remains in English.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and notification surfaces are displayed (`src/components/NotificationBell.tsx`, `src/components/NearMissToast.tsx`, `src/pages/NotificationsPage.tsx`), THE Application SHALL render list headings, empty states, mark-read/clear actions, timestamps-adjacent labels, and locally generated notification titles/bodies (Dynamic_Messages the Application composes itself) through Translation_Keys with Swahili values.
2. WHEN the `sw` locale is active and static informational pages are displayed (`src/pages/ContactPage.tsx`, `src/pages/FAQPage.tsx`, `src/pages/TermsAndConditionsPage.tsx`, `src/pages/PrivacyPolicyPage.tsx`, `src/pages/HeroSection.tsx`, `src/pages/NewArrivalsSection.tsx`, `src/pages/PopularChoicesSection.tsx`), THE Application SHALL render headings, body copy, button captions, form labels/placeholders, and validation messages through Translation_Keys with Swahili values.
3. WHEN the `sw` locale is active and `src/components/PlayerInactivityGuard.tsx` or session-expiry prompts are displayed, THE Application SHALL render their message and action buttons through Translation_Keys with Swahili values.

### Requirement 10: Dynamic Message and Error Localization

**User Story:** As a Swahili-speaking player, I want runtime-generated messages in Swahili, so that errors and statuses during real flows are not English leftovers.

#### Acceptance Criteria

1. WHEN the `sw` locale is active and the Application renders a frontend-composed Dynamic_Message (loading, success, error, empty state, deposit/withdraw transaction status, auth error, game-outcome message), THE Application SHALL select the message text from a Translation_Key keyed by the message's stable code or identifier rather than from an English literal.
2. WHEN a Supabase or edge-function call returns an error the Application maps to a displayed message, THE Application SHALL map the error/status code to a Translation_Key and render the Swahili value when the `sw` locale is active, covering at minimum: invalid credentials, session expired, insufficient funds, deposit pending/success/failed, withdrawal requested/processing/failed, network timeout, and validation failures.
3. WHEN the Application cannot map an error/status code to a Translation_Key, THE Application SHALL render a localized generic failure message for the active locale instead of an untranslated English fallback string.
4. WHILE a loading, spinning, or pending state is visible in the `sw` locale, THE Application SHALL display the localized loading text from the Translation_Layer (`loading` key family) rather than an English literal.

### Requirement 11: Centralized Translation-Key Management

**User Story:** As a developer, I want all player-facing strings to live in the centralized translation dictionaries, so that adding or auditing translations has a single source of truth.

#### Acceptance Criteria

1. THE Translation_Layer (`src/i18n/translations.ts`) SHALL define every Translation_Key once in the typed `Translations` interface with a value provided in each of the `en` and `sw` dictionaries, and in `fr` for every key that exists at the start of this feature.
2. THE Translation_Layer SHALL name keys by domain-area prefix consistent with the existing conventions (`nav_`, `auth_`, `lobby_`, `slot_`, `deposit_`, `withdraw_`, `settings_`, plus new prefixes for wallet, gameplay, mini-games, live tables, jackpots, vip/promotions, notifications, legal/static pages, errors/statuses, and settings-account areas) without duplicate or conflicting keys.
3. WHEN a new Player-Facing UI component is created, THE component SHALL obtain its visible strings via `useTranslation()` Translation_Keys instead of Hardcoded_Strings, preserving this constraint in repository guidance (i18n header comment in `translations.ts` and component conventions).
4. WHEN any dictionary value for the `sw` locale is missing or empty for a Translation_Key, THE build/type-check (`npm run lint` → `tsc --noEmit`) SHALL fail, because the typed `Translations` interface enforces key presence for every locale dictionary.
5. THE Application SHALL retain the existing English-fallback behavior in `useTranslation()` for unknown locale values, while both `en` and `sw` dictionaries remain complete so that the fallback is never exercised by a supported locale.

### Requirement 12: Language Switching and Persistence

**User Story:** As a Swahili-speaking player, I want instant, durable language switching, so that my language choice applies everywhere and survives navigation and refresh.

#### Acceptance Criteria

1. WHEN a player changes the language selection in `src/components/SettingsModal.tsx`, THE Application SHALL update every rendered Player-Facing UI string to the newly selected locale immediately through the reactive zustand `settings.language` state, without requiring a page reload or manual refresh.
2. WHEN the `sw` locale is active and the player navigates between routes or refreshes the page, THE Application SHALL restore the `sw` locale from Language Persistence (`neon-noir-settings-v2`) and Supabase `user_preferences` on session load, keeping all rendered text in Swahili.
3. WHEN a player toggles between `en` and `sw` repeatedly, THE Application SHALL render text consistent with the currently selected locale on every toggle, with no component retaining the previous locale's text.
4. WHEN the `fr` locale is selected, THE Application SHALL continue switching, persisting, and rendering French through the same mechanism, with behavior identical to before this feature.

### Requirement 13: UI Preservation and Layout Non-Regression

**User Story:** As a product owner, I want Swahili text to fit the existing design, so that localization introduces no visual or functional regressions.

#### Acceptance Criteria

1. WHILE the `sw` locale is active, THE Application SHALL keep all colors, layout, styling, animations, routes, functionality, and game mechanics unchanged relative to the `en` locale.
2. WHEN Swahili text is rendered in constrained controls (BottomNav labels, Navbar items, slot controls and buttons, modal headers, card captions, footer link columns), THE Application SHALL present the text without clipping, truncation, overflow, or overlapping neighboring elements on the mobile viewport widths covered by `e2e/helpers/viewports.ts` and the desktop layout.
3. WHEN Swahili translations are authored, THE translation values SHALL be chosen to fit the existing control dimensions where longer than their English equivalents, using concise phrasing rather than layout changes.
4. WHILE the `en` or `fr` locale is active, THE Application SHALL render pixel-equivalent layouts to the pre-feature baseline for those locales, with only Translation_Layer key plumbing changed.

### Requirement 14: Verification and Test Coverage

**User Story:** As a developer, I want automated verification of translation completeness and switching behavior, so that regressions in localization are caught before release.

#### Acceptance Criteria

1. WHEN the repository build and type-check run (`npm run lint`, `npm run build`), THE commands SHALL succeed with all Translation_Keys present in the `Translations` interface and every locale dictionary.
2. WHEN a property-based test enumerates every key of the `Translations` interface across locales, THE test SHALL assert key-set equality between `en` and `sw` (and `fr` for pre-existing keys) and shall assert that every `sw` value is a non-empty string.
3. WHEN a property-based test exercises the Dynamic_Message mapping used by Requirement 10, THE test SHALL assert that every mapped error/status code resolves to a non-empty Translation_Key value in each of `en` and `sw`, and that unmapped codes resolve to the localized generic failure key (error-condition property).
4. WHEN a property-based test enumerates the Proper_Noun exclusion list (brand names, game titles, payment brands, `KES`, `RTP`, `VIP`), THE test SHALL assert the `sw` value equals the `en` value for each excluded term key.
5. WHEN the existing Playwright suites run (`e2e/navigation.spec.ts`, `e2e/home.spec.ts`, `e2e/auth.spec.ts`, `e2e/registration.spec.ts`, `e2e/deposit-withdraw.spec.ts`, `e2e/settings.spec.ts`, `e2e/notifications.spec.ts`, `e2e/jackpots.spec.ts`, `e2e/slot.spec.ts`, `e2e/slot-betting.spec.ts`, `e2e/liveTables.spec.ts`, `e2e/vip.spec.ts`, `e2e/responsiveness.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/footer-legal.spec.ts`), THE suites SHALL pass with selectors/locators that remain locale-agnostic, extended with Swahili-locale scenarios that select `sw` and assert representative Swahili strings on the home, auth, wallet, slot, VIP, and notifications surfaces.
6. WHEN the `sw` locale is active and each Playwright locale scenario runs, THE scenarios SHALL assert that representative Proper_Noun strings remain unchanged and representative translated strings appear, and SHALL assert absence of the English literals that the audit replaced on those surfaces.
