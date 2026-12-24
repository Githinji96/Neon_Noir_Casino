# Tasks — Swahili Localization

## Task 1: Extend translations.ts with all new keys

**Requirement refs:** R1, R11

Add every new key from the design's Key Inventory to the `Translations` interface and provide values in all three locale dictionaries (`en`, `sw`, `fr`). `fr` values may mirror `en` where no French translation is provided, but the key must be present so the build stays green.

- [x] Add all `nav_*` new keys (nav_home, nav_promos, nav_spin, nav_history, nav_support, nav_logout, nav_settings, nav_scroll_to_top)
- [x] Add all `footer_*` keys
- [x] Add all `wallet_*` keys and deposit/withdraw status keys
- [x] Add all `auth_*` new keys (sign-up, reset, callback, modal)
- [x] Add all `jackpot_*` keys
- [x] Add all `vip_*` and `leaderboard_*` keys
- [x] Add all `settings_*` tab/section/field/validation keys
- [x] Add all `mini_*` keys
- [x] Add all `live_*` keys
- [x] Add all `notif_*` keys
- [x] Add all `legal_*` keys
- [x] Add all `guard_*` keys
- [x] Add all `error_*` keys
- [x] Add new `slot_*` keys (volatility, lines, max_bet, win_display, near_miss, paytable_title, paytable_symbol, paytable_payout, free_spins_won, insufficient_funds)
- [x] Run `npm run lint` and confirm zero errors before proceeding

## Task 2: Localize shell navigation (BottomNav + Footer)

**Requirement refs:** R3

- [x] `src/components/BottomNav.tsx` — move `NAV_ITEMS` array inside the component, resolve labels from `useTranslation()` using new `nav_*` keys; update `aria-label` attributes
- [x] `src/components/Footer.tsx` — call `useTranslation()`, move `CASINO_LINKS`, `ACCOUNT_LINKS`, `SUPPORT_LINKS`, `BOTTOM_LINKS` inside the component and replace hardcoded label strings with `footer_*` keys; replace newsletter validation messages, newsletter label/button, responsible-gambling notice, payment-methods caption, copyright line, and scroll-to-top `aria-label` with translation keys
- [x] `src/components/Navbar.tsx` — verify existing nav keys still resolve; replace any remaining hardcoded strings (logout button, settings icon `aria-label`)
- [x] Run `npm run lint`

## Task 3: Localize authentication surfaces

**Requirement refs:** R4

- [x] `src/components/AuthModal.tsx` — replace `SIGN IN`, input placeholders, submit/loading captions, no-account prompt, close `aria-label`, and all error strings with keys; wire Supabase error codes to `ERROR_KEYS` map → `error_*` keys
- [x] `src/pages/auth/LoginPage.tsx` — replace all headings, field labels, placeholders, helper texts, button captions, and error text with keys
- [x] `src/pages/auth/SignUpPage.tsx` — replace all strings with keys; use `auth_sign_up_title`, `auth_full_name`, `auth_phone`, `auth_country`, `auth_confirm_password`, `auth_creating_account`, `auth_already_account`
- [x] `src/pages/auth/ForgotPasswordPage.tsx` — use `auth_reset_subtitle`, `auth_email`, `auth_send_reset`, `auth_sign_in`
- [x] `src/pages/auth/ResetPasswordPage.tsx` — use `auth_reset_title`, `auth_new_password`, `auth_update_password`
- [x] `src/pages/auth/AuthCallbackPage.tsx` — use `auth_callback_verifying`
- [ ] Run `npm run lint`

## Task 4: Localize wallet modals

**Requirement refs:** R5

- [x] `src/components/DepositModal.tsx` — replace any remaining hardcoded strings (pending/success/failed states, error text); add `ERROR_KEYS` map for Supabase error codes → `error_*` / `deposit_*` keys
- [ ] `src/components/WithdrawalModal.tsx` — replace hardcoded strings (available balance label, limits, button, processing note, status strings) with keys
- [x] `src/components/ChangeMpesaModal.tsx` — replace all labels, placeholders, validation messages, and button text with `wallet_*` keys
- [x] `src/pages/NotificationsPage.tsx` — replace transaction-status strings (pending/success/failed) with `wallet_*` status keys where the page renders them
- [ ] Run `npm run lint`

## Task 5: Localize slot machine

**Requirement refs:** R6

- [x] `src/pages/SlotMachine/BettingControls.tsx` — replace any hardcoded strings with new `slot_*` keys
- [x] `src/pages/SlotMachine/SpinControls.tsx` — replace any hardcoded strings with new `slot_*` keys
- [x] `src/pages/SlotMachine/FreeSpinsBanner.tsx` — use `slot_free_spins`, `slot_free_spins_won`
- [x] `src/pages/SlotMachine/WinDisplay.tsx` — use `slot_win_display`, `slot_win`
- [x] `src/pages/SlotMachine/ReelGrid.tsx` / `ReelColumn.tsx` / `SymbolCell.tsx` — confirm no visible strings; no changes needed unless strings are found
- [x] `src/pages/SlotMachine.tsx` — replace any remaining hardcoded strings with keys
- [x] `src/components/PaytableModal.tsx` — use `slot_paytable_title`, `slot_paytable_symbol`, `slot_paytable_payout`, `close`
- [x] `src/pixi/GameCanvas.tsx` — replace hardcoded overlay text strings with `slot_no_funds`, `slot_free_spins`, `loading`
- [ ] Run `npm run lint`

## Task 6: Localize jackpot surfaces

**Requirement refs:** R6

- [x] `src/components/JackpotCard.tsx` — replace all visible strings with `jackpot_*` keys
- [x] `src/components/JackpotDetailsModal.tsx` — replace all visible strings with `jackpot_*` keys
- [x] `src/components/JackpotWinModal.tsx` — use `jackpot_win_modal_title`, `jackpot_win_modal_body`, `jackpot_win_modal_amount`, `confirm`
- [x] `src/components/JackpotWinToast.tsx` — use `jackpot_toast_title`, `jackpot_won_by`
- [x] `src/pages/ProgressiveJackpotsSection.tsx` — replace visible strings with `jackpot_*` keys
- [x] `src/pages/JackpotsPage.tsx` — use `jackpot_title`; verify child component keys flow through
- [ ] Run `npm run lint`

## Task 7: Localize mini-games

**Requirement refs:** R6

- [-] `src/components/miniGames/MiniJackpotGamesSection.tsx` — use `mini_title`, `mini_play`
- [~] `src/components/miniGames/MiniGameCard.tsx` — replace all strings with `mini_*` keys
- [~] `src/components/miniGames/MiniGameModal.tsx` — replace all strings with `mini_*` keys, `close`
- [~] `src/components/miniGames/MiniGameLayout.tsx` — use `mini_instructions`, `close`
- [ ] `src/components/miniGames/MiniGameHistoryPanel.tsx` — use `mini_history`, `mini_no_history`, `mini_result`, `mini_prize`, `mini_date`
- [ ] `src/components/miniGames/games/LuckyWheelGame.tsx` — use `mini_spin_wheel`, `mini_win`, `mini_try_again`
- [ ] `src/components/miniGames/games/ScratchCardGame.tsx` — use `mini_scratch`, `mini_reveal`
- [ ] `src/components/miniGames/games/CrystalMatchGame.tsx` — use `mini_match`, `mini_win`, `mini_try_again`
- [ ] `src/components/miniGames/games/TreasureChestGame.tsx` — use `mini_chest_open`, `mini_win`, `mini_try_again`
- [ ] `src/components/miniGames/games/MysteryMultiplierGame.tsx` — use `mini_multiplier_pick`, `mini_win`, `mini_try_again`
- [ ] `src/components/miniGames/games/MiniSlotGame.tsx` — use `mini_slot_spin`, `mini_win`, `mini_try_again`
- [ ] Run `npm run lint`

## Task 8: Localize live tables

**Requirement refs:** R6

- [x] `src/components/live/TableCard.tsx` — replace all strings with `live_*` keys
- [x] `src/pages/LiveTablesPage.tsx` — use `live_title`, `live_no_tables`, and other `live_*` keys
- [x] `src/pages/LiveTableRoom.tsx` — use `live_join`, `live_back`, seat/bet prompt labels via `live_*` keys
- [ ] Run `npm run lint`

## Task 9: Localize VIP, cashback, and leaderboard

**Requirement refs:** R7

- [ ] `src/pages/VIPPage.tsx` — replace all headings, tier labels, benefit lines, points labels, progress text, guest sign-in prompts, and how-to-earn copy with `vip_*` keys
- [ ] `src/components/WeeklyCashbackCard.tsx` — use `vip_weekly_cashback`, `vip_cashback`, `loading`
- [ ] `src/components/WeeklyCashbackHistory.tsx` — use `vip_cashback_history`, `vip_no_cashback`, `vip_cashback_earned`, `vip_cashback_paid`
- [ ] `src/components/LeaderboardModal.tsx` — use `leaderboard_*` keys
- [ ] Run `npm run lint`

## Task 10: Localize settings modal

**Requirement refs:** R8

- [ ] `src/components/SettingsModal.tsx` — replace all six tab labels, logout entry, every section title, row label, toggle caption, select-option label, input placeholder, footer caption, inline validation messages (`settings_passwords_no_match`, `settings_min_8_chars`, `settings_password_updated`), and suspend/delete/self-exclusion copy with `settings_*` keys
- [ ] Wire password-change Supabase errors to `error_*` keys via `ERROR_KEYS` map
- [ ] Run `npm run lint`

## Task 11: Localize notifications, toasts, and inactivity guard

**Requirement refs:** R9

- [x] `src/components/NotificationBell.tsx` — use `notif_title`, `notif_empty`, `notif_mark_all_read`, `notif_just_now`
- [x] `src/components/NearMissToast.tsx` — use `notif_near_miss_title`, `notif_near_miss_body`
- [x] `src/pages/NotificationsPage.tsx` — use `notif_title`, `notif_empty`, `notif_mark_all_read`, `notif_clear_all`; replace timestamp-adjacent labels
- [x] `src/components/PlayerInactivityGuard.tsx` — use `guard_title`, `guard_body`, `guard_continue`, `guard_logout`
- [ ] Run `npm run lint`

## Task 12: Localize static / legal pages and lobby sections

**Requirement refs:** R9

- [x] `src/pages/ContactPage.tsx` — use all `legal_contact_*` keys
- [x] `src/pages/FAQPage.tsx` — use `legal_faq_title`, `legal_read_time`
- [x] `src/pages/TermsAndConditionsPage.tsx` — use `legal_terms_title`, `legal_read_time`
- [x] `src/pages/PrivacyPolicyPage.tsx` — use `legal_privacy_title`, `legal_read_time`
- [x] `src/pages/HeroSection.tsx` — use existing `lobby_featured`, `lobby_play_now`; replace any remaining hardcoded strings
- [x] `src/pages/NewArrivalsSection.tsx` — use `lobby_all_games`, `lobby_see_all`, `lobby_play_now`; replace remaining strings
- [x] `src/pages/PopularChoicesSection.tsx` — use `lobby_featured`, `lobby_play_now`; replace remaining strings
- [x] `src/components/GameCard.tsx` — use `lobby_play_now`; replace remaining visible strings
- [ ] Run `npm run lint`

## Task 13: Property-based translation completeness tests

**Requirement refs:** R14

Create `src/i18n/__tests__/translations.property.test.ts`:

- [x] Assert `Object.keys(en).sort()` deep-equals `Object.keys(sw).sort()` and `Object.keys(fr).sort()`
- [x] Assert every value in `sw` dictionary is a non-empty string (fast-check property)
- [x] Assert every key in `PROPER_NOUN_KEYS` list has `sw[key] === en[key]`
- [x] Define `ERROR_KEYS` map (error code → key name) and assert every mapped key is present and non-empty in both `en` and `sw`
- [ ] Assert `sw.error_generic` is a non-empty string
- [ ] Run `npm run test` and confirm all assertions pass

## Task 14: E2E locale scenarios

**Requirement refs:** R12, R14

Add `sw` locale describe blocks to these existing spec files using the `localStorage` injection pattern from the design:

- [ ] `e2e/home.spec.ts` — `sw` locale: assert lobby heading / nav item in Swahili; assert Proper_Noun `Neon Noir` unchanged
- [ ] `e2e/auth.spec.ts` — `sw` locale: assert login modal shows `INGIA`; assert English `SIGN IN` absent
- [ ] `e2e/settings.spec.ts` — `sw` locale: assert settings panel heading shows `MIPANGILIO`
- [ ] `e2e/notifications.spec.ts` — `sw` locale: assert notifications heading in Swahili
- [ ] `e2e/jackpots.spec.ts` — `sw` locale: assert jackpot page heading in Swahili
- [ ] `e2e/slot.spec.ts` — `sw` locale: assert spin button shows `ZUNGUKA`
- [ ] Run `npm run test:e2e` and confirm new scenarios pass (or skip if environment not configured)
