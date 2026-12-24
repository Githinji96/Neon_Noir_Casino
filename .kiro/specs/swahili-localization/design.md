# Design Document — Swahili Localization

## Overview

The existing i18n layer (`src/i18n/translations.ts` + `src/i18n/useTranslation.ts`) is structurally complete: a typed `Translations` interface, per-locale dictionaries (`en`, `sw`, `fr`), and a `useTranslation()` hook that reads `settings.language` from the zustand `settingsStore`. The defect is coverage. Only five components currently call `useTranslation()`. Every other player-facing component renders hardcoded English strings.

This design extends the existing architecture — no new i18n library, no new files in `src/i18n/` — to achieve full Swahili coverage across the entire player-facing surface.

---

## Architecture

### Translation Layer (unchanged structure)

```
src/i18n/translations.ts   — Translations interface + en/sw/fr dictionaries
src/i18n/useTranslation.ts — useTranslation() hook (reads settingsStore.settings.language)
src/store/settingsStore.ts — persists language under key neon-noir-settings-v2
```

The only change to these files is additive: new keys on the `Translations` interface and corresponding values in all three locale dictionaries.

### Key Naming Convention

Keys follow the existing domain-area prefix pattern:

| Prefix | Domain |
|---|---|
| `nav_` | Navbar + BottomNav |
| `auth_` | All auth pages + AuthModal |
| `lobby_` | CasinoLobby, HeroSection, NewArrivalsSection, PopularChoicesSection |
| `slot_` | SlotMachine and all subcomponents + GameCanvas |
| `deposit_` | DepositModal |
| `withdraw_` | WithdrawalModal |
| `settings_` | SettingsModal (all tabs) |
| `footer_` | Footer |
| `wallet_` | ChangeMpesaModal, balance/transaction labels |
| `jackpot_` | JackpotCard, JackpotDetailsModal, JackpotWinModal, JackpotWinToast, ProgressiveJackpotsSection, JackpotsPage |
| `vip_` | VIPPage, WeeklyCashbackCard, WeeklyCashbackHistory, LeaderboardModal |
| `mini_` | All miniGames components |
| `live_` | LiveTablesPage, LiveTableRoom, TableCard |
| `notif_` | NotificationBell, NearMissToast, NotificationsPage |
| `legal_` | ContactPage, FAQPage, TermsAndConditionsPage, PrivacyPolicyPage |
| `guard_` | PlayerInactivityGuard |
| `error_` | Dynamic error/status message mapping |

### Component Integration Pattern

Every player-facing component that renders visible strings SHALL adopt the same pattern:

```tsx
import { useTranslation } from '../i18n/useTranslation';

export default function MyComponent() {
  const t = useTranslation();
  return <button>{t.nav_deposit}</button>;
}
```

For components that use static data arrays (e.g. `BottomNav.NAV_ITEMS`, `Footer.CASINO_LINKS`), the array is moved inside the component or the labels are looked up from `t` by id at render time, so they re-render reactively when the locale changes.

### Dynamic Message Mapping

Error codes and transaction statuses are mapped to Translation_Keys in a lookup table colocated with the components that use them. The pattern:

```ts
const ERROR_KEYS: Record<string, keyof Translations> = {
  'Invalid login credentials': 'error_invalid_credentials',
  'Email not confirmed':        'error_email_not_confirmed',
  'User already registered':    'error_user_exists',
  // ...
};

function mapError(msg: string): string {
  const key = ERROR_KEYS[msg] ?? 'error_generic';
  return t[key];
}
```

This mapping lives inside each modal/page that surfaces errors (AuthModal, DepositModal, WithdrawalModal, auth pages, SettingsModal security tab). An unmapped code always resolves to `error_generic`.

---

## Translation Key Inventory

Below is the complete set of new keys to add to the `Translations` interface. Keys already present in the interface are marked (existing).

### Already Existing (no change needed)
`nav_slots`, `nav_live_tables`, `nav_jackpots`, `nav_vip`, `nav_login`, `nav_signup`, `nav_deposit`, `nav_withdraw`, `nav_pending`, `auth_welcome_back`, `auth_sign_in_subtitle`, `auth_email`, `auth_password`, `auth_remember_me`, `auth_forgot_password`, `auth_sign_in`, `auth_no_account`, `auth_sign_up`, `lobby_featured`, `lobby_all_games`, `lobby_play_now`, `lobby_see_all`, `slot_spin`, `slot_auto`, `slot_turbo`, `slot_bet_amount`, `slot_paytable`, `slot_no_funds`, `slot_win`, `slot_balance`, `slot_last_payout`, `slot_free_spins`, `slot_free_spins_remaining`, `slot_lobby`, `deposit_title`, `deposit_to`, `deposit_amount`, `deposit_button`, `deposit_min_max`, `deposit_verified`, `deposit_no_phone`, `withdraw_title`, `withdraw_available`, `withdraw_to`, `withdraw_amount`, `withdraw_button`, `withdraw_min`, `withdraw_max`, `withdraw_daily`, `withdraw_processing`, `settings_title`, `settings_save`, `settings_saved`, `loading`, `cancel`, `confirm`, `close`, `or`

### New Navigation Keys
```
nav_home            — "Home" / "Nyumbani"
nav_promos          — "Promos" / "Matangazo"
nav_spin            — "Spin" / "Zunguka"
nav_history         — "History" / "Historia"
nav_support         — "Support" / "Msaada"
nav_logout          — "Logout" / "Toka"
nav_settings        — "Settings" / "Mipangilio"
nav_scroll_to_top   — "Back to top" / "Rudi juu"
```

### New Auth Keys
```
auth_sign_up_title       — "Create Account" / "Fungua Akaunti"
auth_sign_up_subtitle    — "Join Neon Noir Casino today" / "Jiunge na Neon Noir Casino leo"
auth_full_name           — "Full Name" / "Jina Kamili"
auth_phone               — "Phone Number" / "Nambari ya Simu"
auth_country             — "Country" / "Nchi"
auth_confirm_password    — "Confirm Password" / "Thibitisha Nywila"
auth_already_account     — "Already have an account?" / "Una akaunti tayari?"
auth_send_reset          — "SEND RESET LINK" / "TUMA KIUNGO CHA KUWEKA UPYA"
auth_reset_title         — "Reset Password" / "Weka Nywila Upya"
auth_reset_subtitle      — "Enter your email to receive a reset link" / "Weka barua pepe yako kupokea kiungo"
auth_new_password        — "New Password" / "Nywila Mpya"
auth_update_password     — "UPDATE PASSWORD" / "SASISHA NYWILA"
auth_callback_verifying  — "Verifying your session…" / "Inathibitisha kikao chako…"
auth_sign_out            — "SIGN OUT" / "ONDOKA"
auth_signing_in          — "SIGNING IN…" / "INAINGIA…"
auth_creating_account    — "CREATING ACCOUNT…" / "INAFUNGUA AKAUNTI…"
auth_modal_title         — "SIGN IN" / "INGIA"
auth_modal_no_account    — "Don't have an account?" / "Huna akaunti?"
```

### New Footer Keys
```
footer_brand_desc          — "Experience next-generation online casino entertainment…" / "Pata burudani ya kisasa ya kasino ya mtandaoni…"
footer_casino_games        — "Casino Games" / "Michezo ya Kasino"
footer_player_account      — "Player Account" / "Akaunti ya Mchezaji"
footer_support_col         — "Support" / "Msaada"
footer_slots               — "Slots" / "Nafasi"
footer_live_tables         — "Live Tables" / "Meza za Moja kwa Moja"
footer_jackpots            — "Progressive Jackpots" / "Jackpots Zinazokua"
footer_vip_club            — "VIP Club" / "Klabu ya VIP"
footer_leaderboard         — "Leaderboard" / "Orodha ya Wakubwa"
footer_login               — "Login" / "Ingia"
footer_register            — "Register" / "Jisajili"
footer_deposit             — "Deposit" / "Weka Pesa"
footer_withdraw            — "Withdraw" / "Toa Pesa"
footer_responsible_gambling — "Responsible Gambling" / "Kamari ya Busara"
footer_help_center         — "Help Center" / "Kituo cha Msaada"
footer_faq                 — "FAQ" / "Maswali Yanayoulizwa Mara Kwa Mara"
footer_contact             — "Contact Support" / "Wasiliana na Msaada"
footer_terms               — "Terms & Conditions" / "Masharti na Hali"
footer_privacy             — "Privacy Policy" / "Sera ya Faragha"
footer_aml                 — "AML Policy" / "Sera ya AML"
footer_newsletter          — "Newsletter" / "Jarida"
footer_newsletter_join     — "JOIN" / "JIUNGE"
footer_newsletter_success  — "Subscription successful." / "Usajili umefanikiwa."
footer_newsletter_required — "Email address is required." / "Anwani ya barua pepe inahitajika."
footer_newsletter_invalid  — "Please enter a valid email address." / "Tafadhali weka anwani sahihi ya barua pepe."
footer_responsible_notice  — "Play Responsibly." / "Cheza kwa Busara."
footer_responsible_body    — "Gambling can be addictive…Players must be 18+." / "Kamari inaweza kulevya…Wachezaji lazima wawe na umri wa miaka 18+."
footer_payment_methods     — "Payment Methods" / "Njia za Malipo"
footer_copyright           — "© 2026 Neon Noir Casino. All Rights Reserved." / "© 2026 Neon Noir Casino. Haki Zote Zimehifadhiwa."
footer_cookies             — "Cookies Policy" / "Sera ya Vidakuzi"
footer_sitemap             — "Sitemap" / "Ramani ya Tovuti"
footer_back_to_top         — "Back to top" / "Rudi juu"
footer_subscribe_aria      — "Join newsletter" / "Jiunge na jarida"
footer_subscribing         — "Subscribing…" / "Inasajili…"
```

### New Wallet Keys
```
wallet_change_mpesa_title   — "Change M-Pesa Number" / "Badilisha Nambari ya M-Pesa"
wallet_new_phone            — "New Phone Number" / "Nambari Mpya ya Simu"
wallet_confirm_phone        — "Confirm Phone Number" / "Thibitisha Nambari ya Simu"
wallet_current_password     — "Current Password" / "Nywila ya Sasa"
wallet_update_mpesa         — "UPDATE M-PESA NUMBER" / "SASISHA NAMBARI YA M-PESA"
wallet_updating             — "UPDATING…" / "INASASISHA…"
wallet_phone_mismatch       — "Phone numbers do not match" / "Nambari za simu hazifanani"
wallet_phone_invalid        — "Enter a valid phone number" / "Weka nambari sahihi ya simu"
wallet_pending_label        — "Pending" / "Inasubiri"
wallet_success_label        — "Success" / "Imefanikiwa"
wallet_failed_label         — "Failed" / "Imeshindwa"
wallet_processing_label     — "Processing" / "Inashughulikiwa"
wallet_transaction_history  — "Transaction History" / "Historia ya Miamala"
wallet_no_transactions      — "No transactions yet" / "Hakuna miamala bado"
deposit_pending             — "Deposit pending…" / "Amana inasubiri…"
deposit_success             — "Deposit successful!" / "Amana imefanikiwa!"
deposit_failed              — "Deposit failed. Please try again." / "Amana imeshindwa. Tafadhali jaribu tena."
withdraw_requested          — "Withdrawal requested" / "Kutoa pesa kumeombwa"
withdraw_processing_status  — "Withdrawal being processed" / "Kutoa pesa kunashughulikiwa"
withdraw_failed             — "Withdrawal failed. Please try again." / "Kutoa pesa kumeshindwa. Tafadhali jaribu tena."
withdraw_insufficient       — "Insufficient funds" / "Pesa haitoshi"
```

### New Slot Machine Keys
```
slot_back_to_lobby    — "← LOBBY" (existing as slot_lobby, alias kept)
slot_rtp              — "RTP" (Proper_Noun — same in both)
slot_volatility       — "Volatility" / "Msongo"
slot_auto_spin        — "AUTO SPIN" / "ZUNGUKO LA OTOMATIKI"
slot_stop             — "STOP" / "SIMAMA"
slot_lines            — "Lines" / "Mistari"
slot_max_bet          — "MAX BET" / "DAU LA JUU"
slot_win_display      — "YOU WIN" / "UMESHINDA"
slot_near_miss        — "So close!" / "Karibu sana!"
slot_gamble           — "GAMBLE" / "BAHATI"
slot_paytable_title   — "Paytable" / "Jedwali la Malipo"
slot_paytable_symbol  — "Symbol" / "Alama"
slot_paytable_payout  — "Payout" / "Malipo"
slot_free_spins_won   — "FREE SPINS WON!" / "UMEPATA ZUNGUKO BILA MALIPO!"
slot_insufficient_funds — "Insufficient funds to spin" / "Pesa haitoshi kuzunguka"
```

### New Jackpot Keys
```
jackpot_title           — "Progressive Jackpots" / "Jackpots Zinazokua"
jackpot_current_prize   — "Current Prize" / "Tuzo ya Sasa"
jackpot_next_reset      — "Next Reset" / "Upyaji Unaofuata"
jackpot_how_to_win      — "How to Win" / "Jinsi ya Kushinda"
jackpot_bet_to_qualify  — "Bet to Qualify" / "Dau la Kustahili"
jackpot_won_by          — "Won by" / "Alishinda"
jackpot_toast_title     — "JACKPOT WON!" / "JACKPOT IMESHINDWA!"
jackpot_locked          — "Locked" / "Imefungwa"
jackpot_unlocked        — "Active" / "Inafanya Kazi"
jackpot_last_won        — "Last Won" / "Ilishindwa Mwisho"
jackpot_prize_pool      — "Prize Pool" / "Kundi la Tuzo"
jackpot_view_details    — "View Details" / "Angalia Maelezo"
jackpot_play_now        — "PLAY NOW" / "CHEZA SASA"
jackpot_countdown       — "Resets in" / "Inafanywa upya katika"
jackpot_days            — "days" / "siku"
jackpot_hours           — "hrs" / "saa"
jackpot_minutes         — "min" / "dak"
jackpot_seconds         — "sec" / "sek"
jackpot_win_modal_title — "🎉 JACKPOT WIN!" / "🎉 UMESHINDA JACKPOT!"
jackpot_win_modal_body  — "Congratulations! You won the jackpot!" / "Hongera! Umeshinda jackpot!"
jackpot_win_modal_amount — "Your Winnings" / "Mshindo Wako"
```

### New VIP / Leaderboard Keys
```
vip_title               — "VIP Club" / "Klabu ya VIP"
vip_your_tier           — "Your Tier" / "Daraja Lako"
vip_points              — "Points" / "Pointi"
vip_cashback            — "Cashback" / "Marejesho ya Pesa"
vip_benefits            — "Benefits" / "Faida"
vip_progress            — "Progress to next tier" / "Maendeleo hadi daraja lijalo"
vip_sign_in_prompt      — "Sign in to view your VIP status" / "Ingia kuona hali yako ya VIP"
vip_how_to_earn         — "How to Earn Points" / "Jinsi ya Kupata Pointi"
vip_weekly_cashback     — "Weekly Cashback" / "Marejesho ya Kila Wiki"
vip_cashback_history    — "Cashback History" / "Historia ya Marejesho"
vip_no_cashback         — "No cashback history yet" / "Hakuna historia ya marejesho bado"
vip_cashback_earned     — "Earned" / "Iliyopatikana"
vip_cashback_paid       — "Paid" / "Imelipwa"
leaderboard_title       — "Leaderboard" / "Orodha ya Wakubwa"
leaderboard_rank        — "Rank" / "Cheo"
leaderboard_player      — "Player" / "Mchezaji"
leaderboard_points      — "Points" / "Pointi"
leaderboard_wins        — "Wins" / "Ushindi"
leaderboard_empty       — "No players yet" / "Hakuna wachezaji bado"
leaderboard_anonymous   — "Anonymous" / "Asiyejulikana"
```

### New Settings Keys
```
settings_account_tab       — "Account" / "Akaunti"
settings_wallet_tab        — "Wallet & Limits" / "Pochi na Mipaka"
settings_game_tab          — "Game" / "Mchezo"
settings_notifications_tab — "Notifications" / "Arifa"
settings_security_tab      — "Security" / "Usalama"
settings_preferences_tab   — "Preferences" / "Mapendeleo"
settings_logout_entry      — "Logout" / "Toka"
settings_account_section   — "Account Information" / "Taarifa za Akaunti"
settings_email_label       — "Email" / "Barua pepe"
settings_mpesa_label       — "M-Pesa Number" / "Nambari ya M-Pesa"
settings_change_mpesa      — "Change" / "Badilisha"
settings_add_mpesa         — "Add" / "Ongeza"
settings_deposit_limits    — "Deposit Limits" / "Mipaka ya Amana"
settings_loss_limits       — "Loss Limits" / "Mipaka ya Hasara"
settings_daily_limit       — "Daily Limit" / "Kikomo cha Kila Siku"
settings_weekly_limit      — "Weekly Limit" / "Kikomo cha Kila Wiki"
settings_monthly_limit     — "Monthly Limit" / "Kikomo cha Kila Mwezi"
settings_zero_no_limit     — "0 = no limit" / "0 = hakuna kikomo"
settings_responsible       — "Responsible Gambling" / "Kamari ya Busara"
settings_enable_limits     — "Enable Limits" / "Washa Mipaka"
settings_sound_effects     — "Sound Effects" / "Athari za Sauti"
settings_music             — "Background Music" / "Muziki wa Nyuma"
settings_animation_speed   — "Animation Speed" / "Kasi ya Mwendo"
settings_slow              — "Slow" / "Polepole"
settings_normal            — "Normal" / "Kawaida"
settings_fast              — "Fast" / "Haraka"
settings_default_bet       — "Default Bet" / "Dau la Kawaida"
settings_auto_spin_count   — "Auto Spin Count" / "Idadi ya Zunguko la Otomatiki"
settings_stop_on_win       — "Stop on Win" / "Simama Ukishinda"
settings_stop_on_loss      — "Stop on Loss" / "Simama Ukipoteza"
settings_promo_notifs      — "Promotions" / "Matangazo"
settings_jackpot_notifs    — "Jackpot Alerts" / "Arifa za Jackpot"
settings_win_notifs        — "Win Notifications" / "Arifa za Ushindi"
settings_security_notifs   — "Security Alerts" / "Arifa za Usalama"
settings_change_password   — "Change Password" / "Badilisha Nywila"
settings_new_password      — "New Password" / "Nywila Mpya"
settings_confirm_password  — "Confirm Password" / "Thibitisha Nywila"
settings_update_password   — "UPDATE PASSWORD" / "SASISHA NYWILA"
settings_updating          — "UPDATING…" / "INASASISHA…"
settings_passwords_no_match — "Passwords do not match" / "Nywila hazifanani"
settings_min_8_chars       — "Min 8 characters" / "Angalau herufi 8"
settings_password_updated  — "Password updated successfully" / "Nywila imesasishwa"
settings_suspend_account   — "Suspend Account" / "Simamisha Akaunti"
settings_suspend_body      — "Temporarily lock your account" / "Funga akaunti yako kwa muda"
settings_suspend_btn       — "SUSPEND" / "SIMAMISHA"
settings_self_exclusion    — "Self Exclusion" / "Kujitenga"
settings_self_exclusion_body — "Permanently exclude yourself" / "Jitenga kwa kudumu"
settings_delete_account    — "Delete Account" / "Futa Akaunti"
settings_delete_body       — "Permanently delete your account and all data" / "Futa akaunti yako na data yote kwa kudumu"
settings_delete_btn        — "DELETE ACCOUNT" / "FUTA AKAUNTI"
settings_theme             — "Theme" / "Mandhari"
settings_dark              — "Dark" / "Giza"
settings_light             — "Mwanga" / "Mwanga"
settings_language          — "Language" / "Lugha"
settings_english           — "English" / "Kiingereza"
settings_swahili           — "Swahili" / "Kiswahili"
settings_french            — "French" / "Kifaransa"
settings_session_time      — "Session Time Limit" / "Kikomo cha Wakati wa Kipindi"
settings_minutes           — "minutes" / "dakika"
```

### New Mini-Game Keys
```
mini_title             — "Mini Games" / "Michezo Midogo"
mini_play              — "PLAY" / "CHEZA"
mini_cost              — "Cost" / "Gharama"
mini_win               — "WIN!" / "UMESHINDA!"
mini_try_again         — "Try Again" / "Jaribu Tena"
mini_history           — "My History" / "Historia Yangu"
mini_no_history        — "No games played yet" / "Hakuna mchezo uliochezwa bado"
mini_result            — "Result" / "Matokeo"
mini_prize             — "Prize" / "Tuzo"
mini_date              — "Date" / "Tarehe"
mini_instructions      — "Instructions" / "Maelekezo"
mini_spin_wheel        — "SPIN WHEEL" / "ZUNGUKA GURUDUMU"
mini_scratch           — "SCRATCH" / "KUNA"
mini_reveal            — "REVEAL" / "FUUA"
mini_match             — "MATCH" / "LINGANA"
mini_chest_open        — "OPEN CHEST" / "FUNGUA SANDUKU"
mini_multiplier_pick   — "PICK YOUR MULTIPLIER" / "CHAGUA KIZIDISHAJI CHAKO"
mini_slot_spin         — "SPIN" / "ZUNGUKA"
mini_free_play         — "Free Play" / "Kucheza Bure"
mini_locked            — "Locked — keep playing to unlock" / "Imefungwa — endelea kucheza ili kufungua"
```

### New Live Tables Keys
```
live_title             — "Live Tables" / "Meza za Moja kwa Moja"
live_join              — "JOIN TABLE" / "JIUNGE NA MEZA"
live_seats_available   — "seats available" / "viti vinapatikana"
live_min_bet           — "Min Bet" / "Dau la Chini"
live_max_bet           — "Max Bet" / "Dau la Juu"
live_players           — "Players" / "Wachezaji"
live_status_open       — "Open" / "Wazi"
live_status_full       — "Full" / "Imejaa"
live_back              — "← Back" / "← Rudi"
live_no_tables         — "No tables available" / "Hakuna meza zinazopatikana"
```

### New Notifications Keys
```
notif_title            — "Notifications" / "Arifa"
notif_empty            — "No notifications" / "Hakuna arifa"
notif_mark_all_read    — "Mark all read" / "Weka zote kama zilizosomwa"
notif_clear_all        — "Clear all" / "Futa zote"
notif_near_miss_title  — "So Close!" / "Karibu Sana!"
notif_near_miss_body   — "You almost won! Keep spinning." / "Ulikuwa karibu kushinda! Endelea kuzunguka."
notif_just_now         — "Just now" / "Sasa hivi"
```

### New Legal / Static Page Keys
```
legal_contact_title      — "Contact Us" / "Wasiliana Nasi"
legal_contact_name       — "Full Name" / "Jina Kamili"
legal_contact_email      — "Email" / "Barua pepe"
legal_contact_message    — "Message" / "Ujumbe"
legal_contact_send       — "SEND MESSAGE" / "TUMA UJUMBE"
legal_contact_sending    — "SENDING…" / "INATUMA…"
legal_contact_success    — "Message sent successfully!" / "Ujumbe umetumwa!"
legal_faq_title          — "FAQ" / "Maswali Yanayoulizwa Mara Kwa Mara"
legal_terms_title        — "Terms & Conditions" / "Masharti na Hali"
legal_privacy_title      — "Privacy Policy" / "Sera ya Faragha"
legal_read_time          — "min read" / "dak kusoma"
```

### New Guard / Session Keys
```
guard_title            — "Still there?" / "Bado uko?"
guard_body             — "You've been inactive. Continue playing?" / "Umekuwa bila shughuli. Endelea kucheza?"
guard_continue         — "CONTINUE" / "ENDELEA"
guard_logout           — "LOGOUT" / "TOKA"
```

### New Error / Status Keys
```
error_generic               — "Something went wrong. Please try again." / "Kuna tatizo. Tafadhali jaribu tena."
error_invalid_credentials   — "Invalid email or password." / "Barua pepe au nywila si sahihi."
error_email_not_confirmed   — "Please confirm your email address." / "Tafadhali thibitisha anwani yako ya barua pepe."
error_user_exists           — "An account with this email already exists." / "Akaunti yenye barua pepe hii tayari ipo."
error_session_expired       — "Your session has expired. Please sign in again." / "Kipindi chako kimeisha. Tafadhali ingia tena."
error_insufficient_funds    — "Insufficient funds." / "Pesa haitoshi."
error_network               — "Network error. Please check your connection." / "Hitilafu ya mtandao. Tafadhali angalia muunganisho wako."
error_validation            — "Please check the form for errors." / "Tafadhali angalia fomu kwa makosa."
error_deposit_pending       — "Your deposit is being processed." / "Amana yako inashughulikiwa."
error_deposit_failed        — "Deposit failed. Please try again." / "Amana imeshindwa. Tafadhali jaribu tena."
error_withdraw_failed       — "Withdrawal failed. Please try again." / "Kutoa pesa kumeshindwa. Tafadhali jaribu tena."
error_min_amount            — "Amount is below the minimum." / "Kiasi kiko chini ya kiwango cha chini."
error_max_amount            — "Amount exceeds the maximum." / "Kiasi kinazidi kiwango cha juu."
```

---

## Component Change Map

### Additive changes only (new `useTranslation()` call + replace hardcoded strings)

| Component | Keys Used |
|---|---|
| `src/components/BottomNav.tsx` | `nav_home`, `nav_promos`, `nav_spin`, `nav_history`, `nav_support` |
| `src/components/Footer.tsx` | All `footer_*` keys; link labels via `footer_slots` etc. |
| `src/components/AuthModal.tsx` | `auth_modal_title`, `auth_email`, `auth_password`, `auth_sign_in`, `auth_signing_in`, `auth_no_account`, `auth_sign_up`, `close`, `error_*` |
| `src/components/ChangeMpesaModal.tsx` | All `wallet_*` keys for this modal |
| `src/components/DepositModal.tsx` | Existing `deposit_*` + new `deposit_pending`, `deposit_success`, `deposit_failed`, `error_generic` |
| `src/components/WithdrawalModal.tsx` | Existing `withdraw_*` + new `withdraw_*` status keys |
| `src/components/JackpotCard.tsx` | `jackpot_*` keys |
| `src/components/JackpotDetailsModal.tsx` | `jackpot_*` keys |
| `src/components/JackpotWinModal.tsx` | `jackpot_win_modal_*` keys |
| `src/components/JackpotWinToast.tsx` | `jackpot_toast_title`, `jackpot_won_by` |
| `src/components/LeaderboardModal.tsx` | `leaderboard_*` keys |
| `src/components/NotificationBell.tsx` | `notif_*` keys |
| `src/components/NearMissToast.tsx` | `notif_near_miss_title`, `notif_near_miss_body` |
| `src/components/PaytableModal.tsx` | `slot_paytable_title`, `slot_paytable_symbol`, `slot_paytable_payout`, `close` |
| `src/components/PlayerInactivityGuard.tsx` | `guard_*` keys |
| `src/components/SettingsModal.tsx` | All `settings_*` keys |
| `src/components/WeeklyCashbackCard.tsx` | `vip_weekly_cashback`, `vip_cashback`, `loading` |
| `src/components/WeeklyCashbackHistory.tsx` | `vip_cashback_history`, `vip_no_cashback`, `vip_cashback_earned`, `vip_cashback_paid` |
| `src/components/live/TableCard.tsx` | `live_*` keys |
| `src/components/miniGames/MiniGameCard.tsx` | `mini_*` keys |
| `src/components/miniGames/MiniGameHistoryPanel.tsx` | `mini_history`, `mini_no_history`, `mini_result`, `mini_prize`, `mini_date` |
| `src/components/miniGames/MiniGameLayout.tsx` | `mini_instructions`, `close` |
| `src/components/miniGames/MiniGameModal.tsx` | `mini_*` keys, `close` |
| `src/components/miniGames/MiniJackpotGamesSection.tsx` | `mini_title`, `mini_play` |
| `src/components/miniGames/games/*` | Per-game `mini_*` action keys |
| `src/pages/auth/LoginPage.tsx` | Existing `auth_*` + new auth keys |
| `src/pages/auth/SignUpPage.tsx` | `auth_sign_up_title`, `auth_sign_up_subtitle`, `auth_full_name`, `auth_phone`, `auth_country`, `auth_confirm_password`, `auth_creating_account`, `auth_already_account`, `auth_sign_in` |
| `src/pages/auth/ForgotPasswordPage.tsx` | `auth_reset_subtitle`, `auth_email`, `auth_send_reset`, `auth_sign_in` |
| `src/pages/auth/ResetPasswordPage.tsx` | `auth_reset_title`, `auth_new_password`, `auth_update_password` |
| `src/pages/auth/AuthCallbackPage.tsx` | `auth_callback_verifying` |
| `src/pages/CasinoLobby.tsx` | `lobby_*` keys |
| `src/pages/HeroSection.tsx` | `lobby_featured`, `lobby_play_now` |
| `src/pages/NewArrivalsSection.tsx` | `lobby_all_games`, `lobby_see_all`, `lobby_play_now` |
| `src/pages/PopularChoicesSection.tsx` | `lobby_featured`, `lobby_play_now` |
| `src/pages/JackpotsPage.tsx` | `jackpot_title` and child component keys |
| `src/pages/ProgressiveJackpotsSection.tsx` | `jackpot_*` keys |
| `src/pages/LiveTablesPage.tsx` | `live_*` keys |
| `src/pages/LiveTableRoom.tsx` | `live_*` keys |
| `src/pages/NotificationsPage.tsx` | `notif_*` keys, `wallet_transaction_history`, `wallet_*` status keys |
| `src/pages/VIPPage.tsx` | All `vip_*` keys |
| `src/pages/ContactPage.tsx` | All `legal_contact_*` keys |
| `src/pages/FAQPage.tsx` | `legal_faq_title`, `legal_read_time` |
| `src/pages/TermsAndConditionsPage.tsx` | `legal_terms_title`, `legal_read_time` |
| `src/pages/PrivacyPolicyPage.tsx` | `legal_privacy_title`, `legal_read_time` |
| `src/pages/SlotMachine.tsx` | New `slot_*` keys |
| `src/pages/SlotMachine/BettingControls.tsx` | Existing + new `slot_*` keys |
| `src/pages/SlotMachine/SpinControls.tsx` | Existing + new `slot_*` keys |
| `src/pages/SlotMachine/FreeSpinsBanner.tsx` | `slot_free_spins`, `slot_free_spins_won` |
| `src/pages/SlotMachine/WinDisplay.tsx` | `slot_win`, `slot_win_display` |
| `src/pages/SlotMachine/ReelGrid.tsx` | No string changes needed |
| `src/pages/SlotMachine/ReelColumn.tsx` | No string changes needed |
| `src/pages/SlotMachine/SymbolCell.tsx` | No string changes needed |
| `src/pixi/GameCanvas.tsx` | `slot_no_funds`, `slot_free_spins`, `loading` |

---

## BottomNav — Static Array → Reactive Labels

The current implementation stores labels in a module-level `NAV_ITEMS` constant. Labels must be resolved reactively inside the component:

```tsx
export default function BottomNav() {
  const t = useTranslation();
  
  const NAV_ITEMS = [
    { id: 'home',    label: t.nav_home,    ... },
    { id: 'promos',  label: t.nav_promos,  ... },
    { id: 'spin',    label: t.nav_spin,    ... },
    { id: 'history', label: t.nav_history, ... },
    { id: 'support', label: t.nav_support, ... },
  ];
  // rest unchanged
}
```

Same pattern applies to `Footer.tsx`'s link arrays (`CASINO_LINKS`, `ACCOUNT_LINKS`, `SUPPORT_LINKS`, `BOTTOM_LINKS`) which are currently module-level constants with hardcoded English `label` strings.

---

## TypeScript Enforcement

The `Translations` interface in `translations.ts` acts as the type gate. Because each locale dictionary is typed as `Translations` (not `Partial<Translations>`), TypeScript will reject a build (`npm run lint` = `tsc --noEmit`) if any key is missing or if a value is typed as something other than `string`. This means:

- Every new key added to the interface **must** have a value in `en`, `sw`, **and** `fr`.
- For `fr`, the value MAY be the English string with a `// TODO: fr` comment if a French translator isn't available, but the key must be present.

---

## Property-Based Tests

A new test file `src/i18n/__tests__/translations.property.test.ts` will verify:

1. **Key parity** — `Object.keys(en)` equals `Object.keys(sw)` equals `Object.keys(fr)`.
2. **Non-empty sw values** — every `sw[key]` is a non-empty string.
3. **Proper_Noun identity** — for every key in a declared `PROPER_NOUN_KEYS` list, `sw[key] === en[key]`.
4. **Error code coverage** — every entry in the `ERROR_KEYS` mapping resolves to a key present in both `en` and `sw`.
5. **Generic fallback** — `'error_generic'` is present and non-empty in `sw`.

---

## E2E Test Extensions

Existing Playwright specs remain locale-agnostic (selectors use `data-testid`, role, or structural queries — not English text). New Swahili scenarios will be added as `test.describe('sw locale', ...)` blocks in the relevant spec files:

| Spec file | Swahili scenario |
|---|---|
| `e2e/home.spec.ts` | Set `sw` via localStorage, assert `nav_home` → `Nyumbani` absent, Swahili lobby heading visible |
| `e2e/auth.spec.ts` | Set `sw`, assert login modal shows `INGIA` |
| `e2e/settings.spec.ts` | Switch language to Swahili in Preferences tab, assert BottomNav shows `Nyumbani` |
| `e2e/notifications.spec.ts` | Set `sw`, assert notifications page heading in Swahili |
| `e2e/jackpots.spec.ts` | Set `sw`, assert jackpot toast/heading in Swahili |
| `e2e/slot.spec.ts` | Set `sw`, assert ZUNGUKA button visible |

Language is set by injecting the persisted zustand key into `localStorage` before navigation:

```ts
await page.addInitScript(() => {
  localStorage.setItem(
    'neon-noir-settings-v2',
    JSON.stringify({ state: { settings: { language: 'sw' } }, version: 0 })
  );
});
```

---

## Implementation Order

Tasks are ordered to minimize merge conflicts and to keep the build green at every step.

1. **Extend `translations.ts`** — add all new keys to the interface and all three dictionaries. Build must pass before any component is touched.
2. **Shell** — `BottomNav.tsx`, `Footer.tsx`, `Navbar.tsx` (verify existing keys still work, add new ones).
3. **Auth** — `AuthModal.tsx`, then auth pages in order: `LoginPage`, `SignUpPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AuthCallbackPage`.
4. **Wallet** — `DepositModal.tsx`, `WithdrawalModal.tsx`, `ChangeMpesaModal.tsx`.
5. **Gameplay** — Slot subcomponents (`BettingControls`, `SpinControls`, `FreeSpinsBanner`, `WinDisplay`), `SlotMachine.tsx`, `PaytableModal.tsx`, `GameCanvas.tsx`.
6. **Jackpots** — `JackpotCard`, `JackpotDetailsModal`, `JackpotWinModal`, `JackpotWinToast`, `ProgressiveJackpotsSection`, `JackpotsPage`.
7. **Mini-games** — All components under `src/components/miniGames/`.
8. **Live tables** — `TableCard`, `LiveTablesPage`, `LiveTableRoom`.
9. **VIP / Leaderboard** — `VIPPage`, `WeeklyCashbackCard`, `WeeklyCashbackHistory`, `LeaderboardModal`.
10. **Settings** — `SettingsModal.tsx` (all tabs).
11. **Notifications / Toasts** — `NotificationBell`, `NearMissToast`, `NotificationsPage`.
12. **Static pages** — `ContactPage`, `FAQPage`, `TermsAndConditionsPage`, `PrivacyPolicyPage`, `HeroSection`, `NewArrivalsSection`, `PopularChoicesSection`, `PlayerInactivityGuard`.
13. **Property-based tests** — `src/i18n/__tests__/translations.property.test.ts`.
14. **E2E locale scenarios** — add `sw` describe blocks to the six spec files listed above.
