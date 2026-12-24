/**
 * Neon Noir Casino — UI translations
 * Add keys here and consume via useTranslation() hook.
 * Only covers player-facing UI strings; admin panel stays in English.
 *
 * Key naming convention (domain-area prefix):
 *   nav_        Navbar + BottomNav
 *   auth_       Auth pages + AuthModal
 *   lobby_      CasinoLobby, HeroSection, NewArrivalsSection, PopularChoicesSection
 *   slot_       SlotMachine and subcomponents + GameCanvas
 *   deposit_    DepositModal
 *   withdraw_   WithdrawalModal
 *   wallet_     ChangeMpesaModal, balance/transaction labels
 *   settings_   SettingsModal (all tabs)
 *   footer_     Footer
 *   jackpot_    Jackpot surfaces
 *   vip_        VIPPage, cashback, leaderboard
 *   leaderboard_ LeaderboardModal
 *   mini_       Mini-game components
 *   live_       Live-tables surfaces
 *   notif_      Notifications, toasts
 *   legal_      ContactPage, FAQPage, Terms, Privacy
 *   guard_      PlayerInactivityGuard
 *   error_      Dynamic error/status messages
 */

export type Locale = 'en' | 'sw' | 'fr';

export interface Translations {
  // ── Navbar ──────────────────────────────────────────────────────────────────
  nav_slots: string;
  nav_live_tables: string;
  nav_jackpots: string;
  nav_vip: string;
  nav_login: string;
  nav_signup: string;
  nav_deposit: string;
  nav_withdraw: string;
  nav_pending: string;
  nav_home: string;
  nav_promos: string;
  nav_spin: string;
  nav_history: string;
  nav_support: string;
  nav_logout: string;
  nav_settings: string;
  nav_scroll_to_top: string;

  // ── Auth ─────────────────────────────────────────────────────────────────────
  auth_welcome_back: string;
  auth_sign_in_subtitle: string;
  auth_email: string;
  auth_password: string;
  auth_remember_me: string;
  auth_forgot_password: string;
  auth_sign_in: string;
  auth_no_account: string;
  auth_sign_up: string;
  auth_sign_up_title: string;
  auth_sign_up_subtitle: string;
  auth_full_name: string;
  auth_first_name: string;
  auth_last_name: string;
  auth_phone: string;
  auth_country: string;
  auth_confirm_password: string;
  auth_already_account: string;
  auth_send_reset: string;
  auth_reset_title: string;
  auth_reset_subtitle: string;
  auth_new_password: string;
  auth_update_password: string;
  auth_callback_verifying: string;
  auth_sign_out: string;
  auth_signing_in: string;
  auth_creating_account: string;
  auth_modal_title: string;
  auth_modal_no_account: string;

  // ── Casino Lobby ─────────────────────────────────────────────────────────────
  lobby_featured: string;
  lobby_all_games: string;
  lobby_play_now: string;
  lobby_see_all: string;
  lobby_hero_title: string;
  lobby_hero_subtitle: string;
  lobby_details: string;

  // ── Slot Machine ─────────────────────────────────────────────────────────────
  slot_spin: string;
  slot_auto: string;
  slot_turbo: string;
  slot_bet_amount: string;
  slot_paytable: string;
  slot_no_funds: string;
  slot_win: string;
  slot_balance: string;
  slot_last_payout: string;
  slot_free_spins: string;
  slot_free_spins_remaining: string;
  slot_lobby: string;
  slot_volatility: string;
  slot_auto_spin: string;
  slot_stop: string;
  slot_lines: string;
  slot_max_bet: string;
  slot_win_display: string;
  slot_near_miss: string;
  slot_gamble: string;
  slot_paytable_title: string;
  slot_paytable_symbol: string;
  slot_paytable_payout: string;
  slot_free_spins_won: string;
  slot_insufficient_funds: string;
  slot_mute: string;

  // ── Deposit Modal ────────────────────────────────────────────────────────────
  deposit_title: string;
  deposit_to: string;
  deposit_amount: string;
  deposit_button: string;
  deposit_min_max: string;
  deposit_verified: string;
  deposit_no_phone: string;
  deposit_pending: string;
  deposit_success: string;
  deposit_failed: string;

  // ── Withdrawal Modal ─────────────────────────────────────────────────────────
  withdraw_title: string;
  withdraw_available: string;
  withdraw_to: string;
  withdraw_amount: string;
  withdraw_button: string;
  withdraw_min: string;
  withdraw_max: string;
  withdraw_daily: string;
  withdraw_processing: string;
  withdraw_requested: string;
  withdraw_processing_status: string;
  withdraw_failed: string;
  withdraw_insufficient: string;

  // ── Wallet / ChangeMpesa ─────────────────────────────────────────────────────
  wallet_change_mpesa_title: string;
  wallet_new_phone: string;
  wallet_confirm_phone: string;
  wallet_current_password: string;
  wallet_update_mpesa: string;
  wallet_updating: string;
  wallet_phone_mismatch: string;
  wallet_phone_invalid: string;
  wallet_pending_label: string;
  wallet_success_label: string;
  wallet_failed_label: string;
  wallet_processing_label: string;
  wallet_transaction_history: string;
  wallet_no_transactions: string;

  // ── Settings ─────────────────────────────────────────────────────────────────
  settings_title: string;
  settings_save: string;
  settings_saved: string;
  settings_account_tab: string;
  settings_wallet_tab: string;
  settings_game_tab: string;
  settings_notifications_tab: string;
  settings_security_tab: string;
  settings_preferences_tab: string;
  settings_logout_entry: string;
  settings_account_section: string;
  settings_email_label: string;
  settings_mpesa_label: string;
  settings_change_mpesa: string;
  settings_add_mpesa: string;
  settings_deposit_limits: string;
  settings_loss_limits: string;
  settings_daily_limit: string;
  settings_weekly_limit: string;
  settings_monthly_limit: string;
  settings_zero_no_limit: string;
  settings_responsible: string;
  settings_enable_limits: string;
  settings_sound_effects: string;
  settings_music: string;
  settings_animation_speed: string;
  settings_slow: string;
  settings_normal: string;
  settings_fast: string;
  settings_default_bet: string;
  settings_auto_spin_count: string;
  settings_stop_on_win: string;
  settings_stop_on_loss: string;
  settings_promo_notifs: string;
  settings_jackpot_notifs: string;
  settings_win_notifs: string;
  settings_security_notifs: string;
  settings_change_password: string;
  settings_new_password: string;
  settings_confirm_password: string;
  settings_update_password: string;
  settings_updating: string;
  settings_passwords_no_match: string;
  settings_min_8_chars: string;
  settings_password_updated: string;
  settings_suspend_account: string;
  settings_suspend_body: string;
  settings_suspend_btn: string;
  settings_self_exclusion: string;
  settings_self_exclusion_body: string;
  settings_delete_account: string;
  settings_delete_body: string;
  settings_delete_btn: string;
  settings_theme: string;
  settings_dark: string;
  settings_light: string;
  settings_language: string;
  settings_english: string;
  settings_swahili: string;
  settings_french: string;
  settings_session_time: string;
  settings_minutes: string;

  // ── Footer ───────────────────────────────────────────────────────────────────
  footer_brand_desc: string;
  footer_casino_games: string;
  footer_player_account: string;
  footer_support_col: string;
  footer_slots: string;
  footer_live_tables: string;
  footer_jackpots: string;
  footer_vip_club: string;
  footer_leaderboard: string;
  footer_login: string;
  footer_register: string;
  footer_deposit: string;
  footer_withdraw: string;
  footer_responsible_gambling: string;
  footer_help_center: string;
  footer_faq: string;
  footer_contact: string;
  footer_terms: string;
  footer_privacy: string;
  footer_aml: string;
  footer_newsletter: string;
  footer_newsletter_join: string;
  footer_newsletter_success: string;
  footer_newsletter_required: string;
  footer_newsletter_invalid: string;
  footer_responsible_notice: string;
  footer_responsible_body: string;
  footer_payment_methods: string;
  footer_copyright: string;
  footer_cookies: string;
  footer_sitemap: string;
  footer_back_to_top: string;
  footer_subscribe_aria: string;
  footer_subscribing: string;

  // ── Jackpots ─────────────────────────────────────────────────────────────────
  jackpot_title: string;
  jackpot_current_prize: string;
  jackpot_next_reset: string;
  jackpot_how_to_win: string;
  jackpot_bet_to_qualify: string;
  jackpot_won_by: string;
  jackpot_toast_title: string;
  jackpot_locked: string;
  jackpot_unlocked: string;
  jackpot_last_won: string;
  jackpot_prize_pool: string;
  jackpot_view_details: string;
  jackpot_play_now: string;
  jackpot_countdown: string;
  jackpot_days: string;
  jackpot_hours: string;
  jackpot_minutes: string;
  jackpot_seconds: string;
  jackpot_win_modal_title: string;
  jackpot_win_modal_body: string;
  jackpot_win_modal_amount: string;

  // ── VIP / Leaderboard ────────────────────────────────────────────────────────
  vip_title: string;
  vip_your_tier: string;
  vip_points: string;
  vip_cashback: string;
  vip_benefits: string;
  vip_progress: string;
  vip_sign_in_prompt: string;
  vip_how_to_earn: string;
  vip_weekly_cashback: string;
  vip_cashback_history: string;
  vip_no_cashback: string;
  vip_cashback_earned: string;
  vip_cashback_paid: string;
  leaderboard_title: string;
  leaderboard_rank: string;
  leaderboard_player: string;
  leaderboard_points: string;
  leaderboard_wins: string;
  leaderboard_empty: string;
  leaderboard_anonymous: string;

  // ── Mini-Games ────────────────────────────────────────────────────────────────
  mini_title: string;
  mini_play: string;
  mini_cost: string;
  mini_win: string;
  mini_try_again: string;
  mini_history: string;
  mini_no_history: string;
  mini_result: string;
  mini_prize: string;
  mini_date: string;
  mini_instructions: string;
  mini_spin_wheel: string;
  mini_scratch: string;
  mini_reveal: string;
  mini_match: string;
  mini_chest_open: string;
  mini_multiplier_pick: string;
  mini_slot_spin: string;
  mini_free_play: string;
  mini_locked: string;

  // ── Live Tables ───────────────────────────────────────────────────────────────
  live_title: string;
  live_join: string;
  live_seats_available: string;
  live_min_bet: string;
  live_max_bet: string;
  live_players: string;
  live_status_open: string;
  live_status_full: string;
  live_back: string;
  live_no_tables: string;

  // ── Notifications ─────────────────────────────────────────────────────────────
  notif_title: string;
  notif_empty: string;
  notif_mark_all_read: string;
  notif_clear_all: string;
  notif_near_miss_title: string;
  notif_near_miss_body: string;
  notif_just_now: string;

  // ── Legal / Static Pages ──────────────────────────────────────────────────────
  legal_contact_title: string;
  legal_contact_name: string;
  legal_contact_email: string;
  legal_contact_message: string;
  legal_contact_send: string;
  legal_contact_sending: string;
  legal_contact_success: string;
  legal_faq_title: string;
  legal_terms_title: string;
  legal_privacy_title: string;
  legal_read_time: string;

  // ── Inactivity Guard ──────────────────────────────────────────────────────────
  guard_title: string;
  guard_body: string;
  guard_continue: string;
  guard_logout: string;

  // ── Errors / Status ───────────────────────────────────────────────────────────
  error_generic: string;
  error_invalid_credentials: string;
  error_email_not_confirmed: string;
  error_user_exists: string;
  error_session_expired: string;
  error_insufficient_funds: string;
  error_network: string;
  error_validation: string;
  error_deposit_pending: string;
  error_deposit_failed: string;
  error_withdraw_failed: string;
  error_min_amount: string;
  error_max_amount: string;

  // ── General ───────────────────────────────────────────────────────────────────
  loading: string;
  cancel: string;
  confirm: string;
  close: string;
  or: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// English
// ─────────────────────────────────────────────────────────────────────────────
const en: Translations = {
  // Navbar
  nav_slots: 'Slots',
  nav_live_tables: 'Live Tables',
  nav_jackpots: 'Jackpots',
  nav_vip: 'VIP',
  nav_login: 'LOGIN',
  nav_signup: 'SIGN UP',
  nav_deposit: 'DEPOSIT',
  nav_withdraw: 'WITHDRAW',
  nav_pending: 'PENDING...',
  nav_home: 'Home',
  nav_promos: 'Promos',
  nav_spin: 'Spin',
  nav_history: 'History',
  nav_support: 'Support',
  nav_logout: 'Logout',
  nav_settings: 'Settings',
  nav_scroll_to_top: 'Back to top',

  // Auth
  auth_welcome_back: 'Welcome Back',
  auth_sign_in_subtitle: 'Sign in to your account to continue playing',
  auth_email: 'Email',
  auth_password: 'Password',
  auth_remember_me: 'Remember me',
  auth_forgot_password: 'Forgot Password?',
  auth_sign_in: 'SIGN IN',
  auth_no_account: "Don't have an account?",
  auth_sign_up: 'Sign Up',
  auth_sign_up_title: 'Create Account',
  auth_sign_up_subtitle: 'Join Neon Noir Casino today',
  auth_full_name: 'Full Name',
  auth_first_name: 'First Name',
  auth_last_name: 'Last Name',
  auth_phone: 'Phone Number',
  auth_country: 'Country',
  auth_confirm_password: 'Confirm Password',
  auth_already_account: 'Already have an account?',
  auth_send_reset: 'SEND RESET LINK',
  auth_reset_title: 'Reset Password',
  auth_reset_subtitle: 'Enter your email to receive a reset link',
  auth_new_password: 'New Password',
  auth_update_password: 'UPDATE PASSWORD',
  auth_callback_verifying: 'Verifying your session…',
  auth_sign_out: 'SIGN OUT',
  auth_signing_in: 'SIGNING IN…',
  auth_creating_account: 'CREATING ACCOUNT…',
  auth_modal_title: 'SIGN IN',
  auth_modal_no_account: "Don't have an account?",

  // Lobby
  lobby_featured: 'Featured Games',
  lobby_all_games: 'All Games',
  lobby_play_now: 'PLAY NOW',
  lobby_see_all: 'SEE ALL',
  lobby_hero_title: 'UNLEASH THE NEON WIN',
  lobby_hero_subtitle: 'The ultimate cyberpunk casino experience',
  lobby_details: 'DETAILS',

  // Slot
  slot_spin: 'SPIN',
  slot_auto: 'AUTO',
  slot_turbo: 'TURBO',
  slot_bet_amount: 'Bet Amount',
  slot_paytable: 'PAYTABLE',
  slot_no_funds: 'NO FUNDS',
  slot_win: 'WIN!',
  slot_balance: 'Balance',
  slot_last_payout: 'Last Payout',
  slot_free_spins: 'FREE SPINS',
  slot_free_spins_remaining: 'spins remaining',
  slot_lobby: '← LOBBY',
  slot_volatility: 'Volatility',
  slot_auto_spin: 'AUTO SPIN',
  slot_stop: 'STOP',
  slot_lines: 'Lines',
  slot_max_bet: 'MAX BET',
  slot_win_display: 'YOU WIN',
  slot_near_miss: 'So close!',
  slot_gamble: 'GAMBLE',
  slot_paytable_title: 'Paytable',
  slot_paytable_symbol: 'Symbol',
  slot_paytable_payout: 'Payout',
  slot_free_spins_won: 'FREE SPINS WON!',
  slot_insufficient_funds: 'Insufficient funds to spin',
  slot_mute: 'MUTE',

  // Deposit
  deposit_title: 'M-PESA DEPOSIT',
  deposit_to: 'Deposit To',
  deposit_amount: 'Amount (KES)',
  deposit_button: 'DEPOSIT VIA M-PESA',
  deposit_min_max: 'Minimum: KES 10 | Maximum: KES 150,000',
  deposit_verified: 'VERIFIED',
  deposit_no_phone: 'No M-Pesa number on file',
  deposit_pending: 'Deposit pending…',
  deposit_success: 'Deposit successful!',
  deposit_failed: 'Deposit failed. Please try again.',

  // Withdraw
  withdraw_title: 'WITHDRAW',
  withdraw_available: 'AVAILABLE',
  withdraw_to: 'Withdraw To',
  withdraw_amount: 'Amount (KES)',
  withdraw_button: 'REQUEST WITHDRAWAL',
  withdraw_min: 'Min',
  withdraw_max: 'Max',
  withdraw_daily: 'Daily',
  withdraw_processing: 'Processing: 1–24 hours · Admin review required',
  withdraw_requested: 'Withdrawal requested',
  withdraw_processing_status: 'Withdrawal being processed',
  withdraw_failed: 'Withdrawal failed. Please try again.',
  withdraw_insufficient: 'Insufficient funds',

  // Wallet
  wallet_change_mpesa_title: 'Change M-Pesa Number',
  wallet_new_phone: 'New Phone Number',
  wallet_confirm_phone: 'Confirm Phone Number',
  wallet_current_password: 'Current Password',
  wallet_update_mpesa: 'UPDATE M-PESA NUMBER',
  wallet_updating: 'UPDATING…',
  wallet_phone_mismatch: 'Phone numbers do not match',
  wallet_phone_invalid: 'Enter a valid phone number',
  wallet_pending_label: 'Pending',
  wallet_success_label: 'Success',
  wallet_failed_label: 'Failed',
  wallet_processing_label: 'Processing',
  wallet_transaction_history: 'Transaction History',
  wallet_no_transactions: 'No transactions yet',

  // Settings
  settings_title: 'SETTINGS',
  settings_save: 'SAVE',
  settings_saved: '✓ SAVED',
  settings_account_tab: 'Account',
  settings_wallet_tab: 'Wallet & Limits',
  settings_game_tab: 'Game',
  settings_notifications_tab: 'Notifications',
  settings_security_tab: 'Security',
  settings_preferences_tab: 'Preferences',
  settings_logout_entry: 'Logout',
  settings_account_section: 'Account Information',
  settings_email_label: 'Email',
  settings_mpesa_label: 'M-Pesa Number',
  settings_change_mpesa: 'Change',
  settings_add_mpesa: 'Add',
  settings_deposit_limits: 'Deposit Limits',
  settings_loss_limits: 'Loss Limits',
  settings_daily_limit: 'Daily Limit',
  settings_weekly_limit: 'Weekly Limit',
  settings_monthly_limit: 'Monthly Limit',
  settings_zero_no_limit: '0 = no limit',
  settings_responsible: 'Responsible Gambling',
  settings_enable_limits: 'Enable Limits',
  settings_sound_effects: 'Sound Effects',
  settings_music: 'Background Music',
  settings_animation_speed: 'Animation Speed',
  settings_slow: 'Slow',
  settings_normal: 'Normal',
  settings_fast: 'Fast',
  settings_default_bet: 'Default Bet',
  settings_auto_spin_count: 'Auto Spin Count',
  settings_stop_on_win: 'Stop on Win',
  settings_stop_on_loss: 'Stop on Loss',
  settings_promo_notifs: 'Promotions',
  settings_jackpot_notifs: 'Jackpot Alerts',
  settings_win_notifs: 'Win Notifications',
  settings_security_notifs: 'Security Alerts',
  settings_change_password: 'Change Password',
  settings_new_password: 'New Password',
  settings_confirm_password: 'Confirm Password',
  settings_update_password: 'UPDATE PASSWORD',
  settings_updating: 'UPDATING…',
  settings_passwords_no_match: 'Passwords do not match',
  settings_min_8_chars: 'Min 8 characters',
  settings_password_updated: 'Password updated successfully',
  settings_suspend_account: 'Suspend Account',
  settings_suspend_body: 'Temporarily lock your account',
  settings_suspend_btn: 'SUSPEND',
  settings_self_exclusion: 'Self Exclusion',
  settings_self_exclusion_body: 'Permanently exclude yourself',
  settings_delete_account: 'Delete Account',
  settings_delete_body: 'Permanently delete your account and all data',
  settings_delete_btn: 'DELETE ACCOUNT',
  settings_theme: 'Theme',
  settings_dark: 'Dark',
  settings_light: 'Light',
  settings_language: 'Language',
  settings_english: 'English',
  settings_swahili: 'Swahili',
  settings_french: 'French',
  settings_session_time: 'Session Time Limit',
  settings_minutes: 'minutes',

  // Footer
  footer_brand_desc: 'Experience next-generation online casino entertainment with premium slots, live tables, progressive jackpots, and exclusive VIP rewards.',
  footer_casino_games: 'Casino Games',
  footer_player_account: 'Player Account',
  footer_support_col: 'Support',
  footer_slots: 'Slots',
  footer_live_tables: 'Live Tables',
  footer_jackpots: 'Progressive Jackpots',
  footer_vip_club: 'VIP Club',
  footer_leaderboard: 'Leaderboard',
  footer_login: 'Login',
  footer_register: 'Register',
  footer_deposit: 'Deposit',
  footer_withdraw: 'Withdraw',
  footer_responsible_gambling: 'Responsible Gambling',
  footer_help_center: 'Help Center',
  footer_faq: 'FAQ',
  footer_contact: 'Contact Support',
  footer_terms: 'Terms & Conditions',
  footer_privacy: 'Privacy Policy',
  footer_aml: 'AML Policy',
  footer_newsletter: 'Newsletter',
  footer_newsletter_join: 'JOIN',
  footer_newsletter_success: 'Subscription successful.',
  footer_newsletter_required: 'Email address is required.',
  footer_newsletter_invalid: 'Please enter a valid email address.',
  footer_responsible_notice: 'Play Responsibly.',
  footer_responsible_body: 'Gambling can be addictive. Please play within your means. Players must be 18+. If you feel you have a gambling problem, please seek help.',
  footer_payment_methods: 'Payment Methods',
  footer_copyright: '© 2026 Neon Noir Casino. All Rights Reserved.',
  footer_cookies: 'Cookies Policy',
  footer_sitemap: 'Sitemap',
  footer_back_to_top: 'Back to top',
  footer_subscribe_aria: 'Join newsletter',
  footer_subscribing: 'Subscribing…',

  // Jackpots
  jackpot_title: 'Progressive Jackpots',
  jackpot_current_prize: 'Current Prize',
  jackpot_next_reset: 'Next Reset',
  jackpot_how_to_win: 'How to Win',
  jackpot_bet_to_qualify: 'Bet to Qualify',
  jackpot_won_by: 'Won by',
  jackpot_toast_title: 'JACKPOT WON!',
  jackpot_locked: 'Locked',
  jackpot_unlocked: 'Active',
  jackpot_last_won: 'Last Won',
  jackpot_prize_pool: 'Prize Pool',
  jackpot_view_details: 'View Details',
  jackpot_play_now: 'PLAY NOW',
  jackpot_countdown: 'Resets in',
  jackpot_days: 'days',
  jackpot_hours: 'hrs',
  jackpot_minutes: 'min',
  jackpot_seconds: 'sec',
  jackpot_win_modal_title: '🎉 JACKPOT WIN!',
  jackpot_win_modal_body: 'Congratulations! You won the jackpot!',
  jackpot_win_modal_amount: 'Your Winnings',

  // VIP / Leaderboard
  vip_title: 'VIP Club',
  vip_your_tier: 'Your Tier',
  vip_points: 'Points',
  vip_cashback: 'Cashback',
  vip_benefits: 'Benefits',
  vip_progress: 'Progress to next tier',
  vip_sign_in_prompt: 'Sign in to view your VIP status',
  vip_how_to_earn: 'How to Earn Points',
  vip_weekly_cashback: 'Weekly Cashback',
  vip_cashback_history: 'Cashback History',
  vip_no_cashback: 'No cashback history yet',
  vip_cashback_earned: 'Earned',
  vip_cashback_paid: 'Paid',
  leaderboard_title: 'Leaderboard',
  leaderboard_rank: 'Rank',
  leaderboard_player: 'Player',
  leaderboard_points: 'Points',
  leaderboard_wins: 'Wins',
  leaderboard_empty: 'No players yet',
  leaderboard_anonymous: 'Anonymous',

  // Mini-Games
  mini_title: 'Mini Games',
  mini_play: 'PLAY',
  mini_cost: 'Cost',
  mini_win: 'WIN!',
  mini_try_again: 'Try Again',
  mini_history: 'My History',
  mini_no_history: 'No games played yet',
  mini_result: 'Result',
  mini_prize: 'Prize',
  mini_date: 'Date',
  mini_instructions: 'Instructions',
  mini_spin_wheel: 'SPIN WHEEL',
  mini_scratch: 'SCRATCH',
  mini_reveal: 'REVEAL',
  mini_match: 'MATCH',
  mini_chest_open: 'OPEN CHEST',
  mini_multiplier_pick: 'PICK YOUR MULTIPLIER',
  mini_slot_spin: 'SPIN',
  mini_free_play: 'Free Play',
  mini_locked: 'Locked — keep playing to unlock',

  // Live Tables
  live_title: 'Live Tables',
  live_join: 'JOIN TABLE',
  live_seats_available: 'seats available',
  live_min_bet: 'Min Bet',
  live_max_bet: 'Max Bet',
  live_players: 'Players',
  live_status_open: 'Open',
  live_status_full: 'Full',
  live_back: '← Back',
  live_no_tables: 'No tables available',

  // Notifications
  notif_title: 'Notifications',
  notif_empty: 'No notifications',
  notif_mark_all_read: 'Mark all read',
  notif_clear_all: 'Clear all',
  notif_near_miss_title: 'So Close!',
  notif_near_miss_body: 'You almost won! Keep spinning.',
  notif_just_now: 'Just now',

  // Legal
  legal_contact_title: 'Contact Us',
  legal_contact_name: 'Full Name',
  legal_contact_email: 'Email',
  legal_contact_message: 'Message',
  legal_contact_send: 'SEND MESSAGE',
  legal_contact_sending: 'SENDING…',
  legal_contact_success: 'Message sent successfully!',
  legal_faq_title: 'FAQ',
  legal_terms_title: 'Terms & Conditions',
  legal_privacy_title: 'Privacy Policy',
  legal_read_time: 'min read',

  // Guard
  guard_title: 'Still there?',
  guard_body: "You've been inactive. Continue playing?",
  guard_continue: 'CONTINUE',
  guard_logout: 'LOGOUT',

  // Errors
  error_generic: 'Something went wrong. Please try again.',
  error_invalid_credentials: 'Invalid email or password.',
  error_email_not_confirmed: 'Please confirm your email address.',
  error_user_exists: 'An account with this email already exists.',
  error_session_expired: 'Your session has expired. Please sign in again.',
  error_insufficient_funds: 'Insufficient funds.',
  error_network: 'Network error. Please check your connection.',
  error_validation: 'Please check the form for errors.',
  error_deposit_pending: 'Your deposit is being processed.',
  error_deposit_failed: 'Deposit failed. Please try again.',
  error_withdraw_failed: 'Withdrawal failed. Please try again.',
  error_min_amount: 'Amount is below the minimum.',
  error_max_amount: 'Amount exceeds the maximum.',

  // General
  loading: 'LOADING...',
  cancel: 'CANCEL',
  confirm: 'CONFIRM',
  close: 'CLOSE',
  or: 'OR',
};

// ─────────────────────────────────────────────────────────────────────────────
// Swahili
// ─────────────────────────────────────────────────────────────────────────────
const sw: Translations = {
  // Navbar
  nav_slots: 'Nafasi',
  nav_live_tables: 'Meza za Moja kwa Moja',
  nav_jackpots: 'Jackpots',
  nav_vip: 'VIP',
  nav_login: 'INGIA',
  nav_signup: 'JISAJILI',
  nav_deposit: 'WEKA PESA',
  nav_withdraw: 'TOA PESA',
  nav_pending: 'INASUBIRI...',
  nav_home: 'Nyumbani',
  nav_promos: 'Matangazo',
  nav_spin: 'Zunguka',
  nav_history: 'Historia',
  nav_support: 'Msaada',
  nav_logout: 'Toka',
  nav_settings: 'Mipangilio',
  nav_scroll_to_top: 'Rudi juu',

  // Auth
  auth_welcome_back: 'Karibu Tena',
  auth_sign_in_subtitle: 'Ingia kwenye akaunti yako ili kuendelea kucheza',
  auth_email: 'Barua pepe',
  auth_password: 'Nywila',
  auth_remember_me: 'Nikumbuke',
  auth_forgot_password: 'Umesahau Nywila?',
  auth_sign_in: 'INGIA',
  auth_no_account: 'Huna akaunti?',
  auth_sign_up: 'Jisajili',
  auth_sign_up_title: 'Fungua Akaunti',
  auth_sign_up_subtitle: 'Jiunge na Neon Noir Casino leo',
  auth_full_name: 'Jina Kamili',
  auth_first_name: 'Jina la Kwanza',
  auth_last_name: 'Jina la Mwisho',
  auth_phone: 'Nambari ya Simu',
  auth_country: 'Nchi',
  auth_confirm_password: 'Thibitisha Nywila',
  auth_already_account: 'Una akaunti tayari?',
  auth_send_reset: 'TUMA KIUNGO',
  auth_reset_title: 'Weka Nywila Upya',
  auth_reset_subtitle: 'Weka barua pepe yako kupokea kiungo',
  auth_new_password: 'Nywila Mpya',
  auth_update_password: 'SASISHA NYWILA',
  auth_callback_verifying: 'Inathibitisha kikao chako…',
  auth_sign_out: 'ONDOKA',
  auth_signing_in: 'INAINGIA…',
  auth_creating_account: 'INAFUNGUA AKAUNTI…',
  auth_modal_title: 'INGIA',
  auth_modal_no_account: 'Huna akaunti?',

  // Lobby
  lobby_featured: 'Michezo Iliyopendekezwa',
  lobby_all_games: 'Michezo Yote',
  lobby_play_now: 'CHEZA SASA',
  lobby_see_all: 'TAZAMA YOTE',
  lobby_hero_title: 'SHINDA KWENYE NEON',
  lobby_hero_subtitle: 'Uzoefu wa juu wa kasino ya cyberpunk',
  lobby_details: 'MAELEZO',

  // Slot
  slot_spin: 'ZUNGUKA',
  slot_auto: 'OTOMATIKI',
  slot_turbo: 'TURBO',
  slot_bet_amount: 'Kiasi cha Dau',
  slot_paytable: 'JEDWALI LA MALIPO',
  slot_no_funds: 'HAKUNA PESA',
  slot_win: 'UMESHINDA!',
  slot_balance: 'Salio',
  slot_last_payout: 'Malipo ya Mwisho',
  slot_free_spins: 'ZUNGUKO BILA MALIPO',
  slot_free_spins_remaining: 'zunguko zilizobaki',
  slot_lobby: '← UKUMBI',
  slot_volatility: 'Msongo',
  slot_auto_spin: 'ZUNGUKO LA OTOMATIKI',
  slot_stop: 'SIMAMA',
  slot_lines: 'Mistari',
  slot_max_bet: 'DAU LA JUU',
  slot_win_display: 'UMESHINDA',
  slot_near_miss: 'Karibu sana!',
  slot_gamble: 'BAHATI',
  slot_paytable_title: 'Jedwali la Malipo',
  slot_paytable_symbol: 'Alama',
  slot_paytable_payout: 'Malipo',
  slot_free_spins_won: 'UMEPATA ZUNGUKO BILA MALIPO!',
  slot_insufficient_funds: 'Pesa haitoshi kuzunguka',
  slot_mute: 'KIMYA',

  // Deposit
  deposit_title: 'WEKA PESA - M-PESA',
  deposit_to: 'Weka kwa',
  deposit_amount: 'Kiasi (KES)',
  deposit_button: 'WEKA PESA KUPITIA M-PESA',
  deposit_min_max: 'Kiwango cha chini: KES 10 | Kiwango cha juu: KES 150,000',
  deposit_verified: 'IMETHIBITISHWA',
  deposit_no_phone: 'Hakuna nambari ya M-Pesa',
  deposit_pending: 'Amana inasubiri…',
  deposit_success: 'Amana imefanikiwa!',
  deposit_failed: 'Amana imeshindwa. Tafadhali jaribu tena.',

  // Withdraw
  withdraw_title: 'TOA PESA',
  withdraw_available: 'INAYOPATIKANA',
  withdraw_to: 'Toa kwa',
  withdraw_amount: 'Kiasi (KES)',
  withdraw_button: 'OMBA KUTOA PESA',
  withdraw_min: 'Chini',
  withdraw_max: 'Juu',
  withdraw_daily: 'Kila siku',
  withdraw_processing: 'Usindikaji: saa 1–24 · Ukaguzi wa msimamizi unahitajika',
  withdraw_requested: 'Kutoa pesa kumeombwa',
  withdraw_processing_status: 'Kutoa pesa kunashughulikiwa',
  withdraw_failed: 'Kutoa pesa kumeshindwa. Tafadhali jaribu tena.',
  withdraw_insufficient: 'Pesa haitoshi',

  // Wallet
  wallet_change_mpesa_title: 'Badilisha Nambari ya M-Pesa',
  wallet_new_phone: 'Nambari Mpya ya Simu',
  wallet_confirm_phone: 'Thibitisha Nambari ya Simu',
  wallet_current_password: 'Nywila ya Sasa',
  wallet_update_mpesa: 'SASISHA NAMBARI YA M-PESA',
  wallet_updating: 'INASASISHA…',
  wallet_phone_mismatch: 'Nambari za simu hazifanani',
  wallet_phone_invalid: 'Weka nambari sahihi ya simu',
  wallet_pending_label: 'Inasubiri',
  wallet_success_label: 'Imefanikiwa',
  wallet_failed_label: 'Imeshindwa',
  wallet_processing_label: 'Inashughulikiwa',
  wallet_transaction_history: 'Historia ya Miamala',
  wallet_no_transactions: 'Hakuna miamala bado',

  // Settings
  settings_title: 'MIPANGILIO',
  settings_save: 'HIFADHI',
  settings_saved: '✓ IMEHIFADHIWA',
  settings_account_tab: 'Akaunti',
  settings_wallet_tab: 'Pochi na Mipaka',
  settings_game_tab: 'Mchezo',
  settings_notifications_tab: 'Arifa',
  settings_security_tab: 'Usalama',
  settings_preferences_tab: 'Mapendeleo',
  settings_logout_entry: 'Toka',
  settings_account_section: 'Taarifa za Akaunti',
  settings_email_label: 'Barua pepe',
  settings_mpesa_label: 'Nambari ya M-Pesa',
  settings_change_mpesa: 'Badilisha',
  settings_add_mpesa: 'Ongeza',
  settings_deposit_limits: 'Mipaka ya Amana',
  settings_loss_limits: 'Mipaka ya Hasara',
  settings_daily_limit: 'Kikomo cha Kila Siku',
  settings_weekly_limit: 'Kikomo cha Kila Wiki',
  settings_monthly_limit: 'Kikomo cha Kila Mwezi',
  settings_zero_no_limit: '0 = hakuna kikomo',
  settings_responsible: 'Kamari ya Busara',
  settings_enable_limits: 'Washa Mipaka',
  settings_sound_effects: 'Athari za Sauti',
  settings_music: 'Muziki wa Nyuma',
  settings_animation_speed: 'Kasi ya Mwendo',
  settings_slow: 'Polepole',
  settings_normal: 'Kawaida',
  settings_fast: 'Haraka',
  settings_default_bet: 'Dau la Kawaida',
  settings_auto_spin_count: 'Idadi ya Zunguko la Otomatiki',
  settings_stop_on_win: 'Simama Ukishinda',
  settings_stop_on_loss: 'Simama Ukipoteza',
  settings_promo_notifs: 'Matangazo',
  settings_jackpot_notifs: 'Arifa za Jackpot',
  settings_win_notifs: 'Arifa za Ushindi',
  settings_security_notifs: 'Arifa za Usalama',
  settings_change_password: 'Badilisha Nywila',
  settings_new_password: 'Nywila Mpya',
  settings_confirm_password: 'Thibitisha Nywila',
  settings_update_password: 'SASISHA NYWILA',
  settings_updating: 'INASASISHA…',
  settings_passwords_no_match: 'Nywila hazifanani',
  settings_min_8_chars: 'Angalau herufi 8',
  settings_password_updated: 'Nywila imesasishwa',
  settings_suspend_account: 'Simamisha Akaunti',
  settings_suspend_body: 'Funga akaunti yako kwa muda',
  settings_suspend_btn: 'SIMAMISHA',
  settings_self_exclusion: 'Kujitenga',
  settings_self_exclusion_body: 'Jitenga kwa kudumu',
  settings_delete_account: 'Futa Akaunti',
  settings_delete_body: 'Futa akaunti yako na data yote kwa kudumu',
  settings_delete_btn: 'FUTA AKAUNTI',
  settings_theme: 'Mandhari',
  settings_dark: 'Giza',
  settings_light: 'Mwanga',
  settings_language: 'Lugha',
  settings_english: 'Kiingereza',
  settings_swahili: 'Kiswahili',
  settings_french: 'Kifaransa',
  settings_session_time: 'Kikomo cha Wakati wa Kipindi',
  settings_minutes: 'dakika',

  // Footer
  footer_brand_desc: 'Pata burudani ya kisasa ya kasino ya mtandaoni na nafasi bora, meza za moja kwa moja, jackpots zinazokua, na zawadi za kipekee za VIP.',
  footer_casino_games: 'Michezo ya Kasino',
  footer_player_account: 'Akaunti ya Mchezaji',
  footer_support_col: 'Msaada',
  footer_slots: 'Nafasi',
  footer_live_tables: 'Meza za Moja kwa Moja',
  footer_jackpots: 'Jackpots Zinazokua',
  footer_vip_club: 'Klabu ya VIP',
  footer_leaderboard: 'Orodha ya Wakubwa',
  footer_login: 'Ingia',
  footer_register: 'Jisajili',
  footer_deposit: 'Weka Pesa',
  footer_withdraw: 'Toa Pesa',
  footer_responsible_gambling: 'Kamari ya Busara',
  footer_help_center: 'Kituo cha Msaada',
  footer_faq: 'Maswali ya Kawaida',
  footer_contact: 'Wasiliana na Msaada',
  footer_terms: 'Masharti na Hali',
  footer_privacy: 'Sera ya Faragha',
  footer_aml: 'Sera ya AML',
  footer_newsletter: 'Jarida',
  footer_newsletter_join: 'JIUNGE',
  footer_newsletter_success: 'Usajili umefanikiwa.',
  footer_newsletter_required: 'Anwani ya barua pepe inahitajika.',
  footer_newsletter_invalid: 'Tafadhali weka anwani sahihi ya barua pepe.',
  footer_responsible_notice: 'Cheza kwa Busara.',
  footer_responsible_body: 'Kamari inaweza kulevya. Tafadhali cheza ndani ya uwezo wako. Wachezaji lazima wawe na umri wa miaka 18+. Kama una tatizo la kamari, tafadhali tafuta msaada.',
  footer_payment_methods: 'Njia za Malipo',
  footer_copyright: '© 2026 Neon Noir Casino. Haki Zote Zimehifadhiwa.',
  footer_cookies: 'Sera ya Vidakuzi',
  footer_sitemap: 'Ramani ya Tovuti',
  footer_back_to_top: 'Rudi juu',
  footer_subscribe_aria: 'Jiunge na jarida',
  footer_subscribing: 'Inasajili…',

  // Jackpots
  jackpot_title: 'Jackpots Zinazokua',
  jackpot_current_prize: 'Tuzo ya Sasa',
  jackpot_next_reset: 'Upyaji Unaofuata',
  jackpot_how_to_win: 'Jinsi ya Kushinda',
  jackpot_bet_to_qualify: 'Dau la Kustahili',
  jackpot_won_by: 'Alishinda',
  jackpot_toast_title: 'JACKPOT IMESHINDWA!',
  jackpot_locked: 'Imefungwa',
  jackpot_unlocked: 'Inafanya Kazi',
  jackpot_last_won: 'Ilishindwa Mwisho',
  jackpot_prize_pool: 'Kundi la Tuzo',
  jackpot_view_details: 'Angalia Maelezo',
  jackpot_play_now: 'CHEZA SASA',
  jackpot_countdown: 'Inafanywa upya katika',
  jackpot_days: 'siku',
  jackpot_hours: 'saa',
  jackpot_minutes: 'dak',
  jackpot_seconds: 'sek',
  jackpot_win_modal_title: '🎉 UMESHINDA JACKPOT!',
  jackpot_win_modal_body: 'Hongera! Umeshinda jackpot!',
  jackpot_win_modal_amount: 'Mshindo Wako',

  // VIP / Leaderboard
  vip_title: 'Klabu ya VIP',
  vip_your_tier: 'Daraja Lako',
  vip_points: 'Pointi',
  vip_cashback: 'Marejesho ya Pesa',
  vip_benefits: 'Faida',
  vip_progress: 'Maendeleo hadi daraja lijalo',
  vip_sign_in_prompt: 'Ingia kuona hali yako ya VIP',
  vip_how_to_earn: 'Jinsi ya Kupata Pointi',
  vip_weekly_cashback: 'Marejesho ya Kila Wiki',
  vip_cashback_history: 'Historia ya Marejesho',
  vip_no_cashback: 'Hakuna historia ya marejesho bado',
  vip_cashback_earned: 'Iliyopatikana',
  vip_cashback_paid: 'Imelipwa',
  leaderboard_title: 'Orodha ya Wakubwa',
  leaderboard_rank: 'Cheo',
  leaderboard_player: 'Mchezaji',
  leaderboard_points: 'Pointi',
  leaderboard_wins: 'Ushindi',
  leaderboard_empty: 'Hakuna wachezaji bado',
  leaderboard_anonymous: 'Asiyejulikana',

  // Mini-Games
  mini_title: 'Michezo Midogo',
  mini_play: 'CHEZA',
  mini_cost: 'Gharama',
  mini_win: 'UMESHINDA!',
  mini_try_again: 'Jaribu Tena',
  mini_history: 'Historia Yangu',
  mini_no_history: 'Hakuna mchezo uliochezwa bado',
  mini_result: 'Matokeo',
  mini_prize: 'Tuzo',
  mini_date: 'Tarehe',
  mini_instructions: 'Maelekezo',
  mini_spin_wheel: 'ZUNGUKA GURUDUMU',
  mini_scratch: 'KUNA',
  mini_reveal: 'FUUA',
  mini_match: 'LINGANA',
  mini_chest_open: 'FUNGUA SANDUKU',
  mini_multiplier_pick: 'CHAGUA KIZIDISHAJI',
  mini_slot_spin: 'ZUNGUKA',
  mini_free_play: 'Kucheza Bure',
  mini_locked: 'Imefungwa — endelea kucheza ili kufungua',

  // Live Tables
  live_title: 'Meza za Moja kwa Moja',
  live_join: 'JIUNGE NA MEZA',
  live_seats_available: 'viti vinapatikana',
  live_min_bet: 'Dau la Chini',
  live_max_bet: 'Dau la Juu',
  live_players: 'Wachezaji',
  live_status_open: 'Wazi',
  live_status_full: 'Imejaa',
  live_back: '← Rudi',
  live_no_tables: 'Hakuna meza zinazopatikana',

  // Notifications
  notif_title: 'Arifa',
  notif_empty: 'Hakuna arifa',
  notif_mark_all_read: 'Weka zote kama zilizosomwa',
  notif_clear_all: 'Futa zote',
  notif_near_miss_title: 'Karibu Sana!',
  notif_near_miss_body: 'Ulikuwa karibu kushinda! Endelea kuzunguka.',
  notif_just_now: 'Sasa hivi',

  // Legal
  legal_contact_title: 'Wasiliana Nasi',
  legal_contact_name: 'Jina Kamili',
  legal_contact_email: 'Barua pepe',
  legal_contact_message: 'Ujumbe',
  legal_contact_send: 'TUMA UJUMBE',
  legal_contact_sending: 'INATUMA…',
  legal_contact_success: 'Ujumbe umetumwa!',
  legal_faq_title: 'Maswali Yanayoulizwa Mara Kwa Mara',
  legal_terms_title: 'Masharti na Hali',
  legal_privacy_title: 'Sera ya Faragha',
  legal_read_time: 'dak kusoma',

  // Guard
  guard_title: 'Bado uko?',
  guard_body: 'Umekuwa bila shughuli. Endelea kucheza?',
  guard_continue: 'ENDELEA',
  guard_logout: 'TOKA',

  // Errors
  error_generic: 'Kuna tatizo. Tafadhali jaribu tena.',
  error_invalid_credentials: 'Barua pepe au nywila si sahihi.',
  error_email_not_confirmed: 'Tafadhali thibitisha anwani yako ya barua pepe.',
  error_user_exists: 'Akaunti yenye barua pepe hii tayari ipo.',
  error_session_expired: 'Kipindi chako kimeisha. Tafadhali ingia tena.',
  error_insufficient_funds: 'Pesa haitoshi.',
  error_network: 'Hitilafu ya mtandao. Tafadhali angalia muunganisho wako.',
  error_validation: 'Tafadhali angalia fomu kwa makosa.',
  error_deposit_pending: 'Amana yako inashughulikiwa.',
  error_deposit_failed: 'Amana imeshindwa. Tafadhali jaribu tena.',
  error_withdraw_failed: 'Kutoa pesa kumeshindwa. Tafadhali jaribu tena.',
  error_min_amount: 'Kiasi kiko chini ya kiwango cha chini.',
  error_max_amount: 'Kiasi kinazidi kiwango cha juu.',

  // General
  loading: 'INAPAKIA...',
  cancel: 'GHAIRI',
  confirm: 'THIBITISHA',
  close: 'FUNGA',
  or: 'AU',
};

// ─────────────────────────────────────────────────────────────────────────────
// French  (new keys default to English until a French translator reviews them)
// ─────────────────────────────────────────────────────────────────────────────
const fr: Translations = {
  // Navbar
  nav_slots: 'Machines à sous',
  nav_live_tables: 'Tables en direct',
  nav_jackpots: 'Jackpots',
  nav_vip: 'VIP',
  nav_login: 'CONNEXION',
  nav_signup: "S'INSCRIRE",
  nav_deposit: 'DÉPÔT',
  nav_withdraw: 'RETRAIT',
  nav_pending: 'EN ATTENTE...',
  nav_home: 'Accueil',
  nav_promos: 'Promos',
  nav_spin: 'Tourner',
  nav_history: 'Historique',
  nav_support: 'Assistance',
  nav_logout: 'Déconnexion',
  nav_settings: 'Paramètres',
  nav_scroll_to_top: 'Retour en haut',

  // Auth
  auth_welcome_back: 'Bon retour',
  auth_sign_in_subtitle: 'Connectez-vous à votre compte pour continuer à jouer',
  auth_email: 'E-mail',
  auth_password: 'Mot de passe',
  auth_remember_me: 'Se souvenir de moi',
  auth_forgot_password: 'Mot de passe oublié?',
  auth_sign_in: 'SE CONNECTER',
  auth_no_account: "Vous n'avez pas de compte?",
  auth_sign_up: "S'inscrire",
  auth_sign_up_title: 'Créer un compte',
  auth_sign_up_subtitle: 'Rejoignez Neon Noir Casino aujourd\'hui',
  auth_full_name: 'Nom complet',
  auth_first_name: 'Prénom',
  auth_last_name: 'Nom de famille',
  auth_phone: 'Numéro de téléphone',
  auth_country: 'Pays',
  auth_confirm_password: 'Confirmer le mot de passe',
  auth_already_account: 'Vous avez déjà un compte?',
  auth_send_reset: 'ENVOYER LE LIEN',
  auth_reset_title: 'Réinitialiser le mot de passe',
  auth_reset_subtitle: 'Entrez votre e-mail pour recevoir un lien',
  auth_new_password: 'Nouveau mot de passe',
  auth_update_password: 'METTRE À JOUR',
  auth_callback_verifying: 'Vérification de votre session…',
  auth_sign_out: 'SE DÉCONNECTER',
  auth_signing_in: 'CONNEXION EN COURS…',
  auth_creating_account: 'CRÉATION DU COMPTE…',
  auth_modal_title: 'SE CONNECTER',
  auth_modal_no_account: "Vous n'avez pas de compte?",

  // Lobby
  lobby_featured: 'Jeux en vedette',
  lobby_all_games: 'Tous les jeux',
  lobby_play_now: 'JOUER MAINTENANT',
  lobby_see_all: 'TOUT VOIR',
  lobby_hero_title: 'UNLEASH THE NEON WIN',
  lobby_hero_subtitle: 'The ultimate cyberpunk casino experience',
  lobby_details: 'DETAILS',

  // Slot
  slot_spin: 'TOURNER',
  slot_auto: 'AUTO',
  slot_turbo: 'TURBO',
  slot_bet_amount: 'Mise',
  slot_paytable: 'TABLE DE PAIEMENT',
  slot_no_funds: 'PAS DE FONDS',
  slot_win: 'GAGNÉ!',
  slot_balance: 'Solde',
  slot_last_payout: 'Dernier gain',
  slot_free_spins: 'TOURS GRATUITS',
  slot_free_spins_remaining: 'tours restants',
  slot_lobby: '← LOBBY',
  slot_volatility: 'Volatilité',
  slot_auto_spin: 'TOURS AUTO',
  slot_stop: 'ARRÊT',
  slot_lines: 'Lignes',
  slot_max_bet: 'MISE MAX',
  slot_win_display: 'VOUS GAGNEZ',
  slot_near_miss: 'Presque!',
  slot_gamble: 'RISQUER',
  slot_paytable_title: 'Table de paiement',
  slot_paytable_symbol: 'Symbole',
  slot_paytable_payout: 'Gain',
  slot_free_spins_won: 'TOURS GRATUITS GAGNÉS!',
  slot_insufficient_funds: 'Fonds insuffisants',
  slot_mute: 'MUET',

  // Deposit
  deposit_title: 'DÉPÔT M-PESA',
  deposit_to: 'Déposer vers',
  deposit_amount: 'Montant (KES)',
  deposit_button: 'DÉPOSER VIA M-PESA',
  deposit_min_max: 'Minimum: KES 10 | Maximum: KES 150 000',
  deposit_verified: 'VÉRIFIÉ',
  deposit_no_phone: 'Aucun numéro M-Pesa enregistré',
  deposit_pending: 'Dépôt en attente…',
  deposit_success: 'Dépôt réussi!',
  deposit_failed: 'Échec du dépôt. Veuillez réessayer.',

  // Withdraw
  withdraw_title: 'RETRAIT',
  withdraw_available: 'DISPONIBLE',
  withdraw_to: 'Retirer vers',
  withdraw_amount: 'Montant (KES)',
  withdraw_button: 'DEMANDER UN RETRAIT',
  withdraw_min: 'Min',
  withdraw_max: 'Max',
  withdraw_daily: 'Quotidien',
  withdraw_processing: 'Traitement: 1–24 heures · Examen administrateur requis',
  withdraw_requested: 'Retrait demandé',
  withdraw_processing_status: 'Retrait en cours',
  withdraw_failed: 'Échec du retrait. Veuillez réessayer.',
  withdraw_insufficient: 'Fonds insuffisants',

  // Wallet
  wallet_change_mpesa_title: 'Modifier le numéro M-Pesa',
  wallet_new_phone: 'Nouveau numéro',
  wallet_confirm_phone: 'Confirmer le numéro',
  wallet_current_password: 'Mot de passe actuel',
  wallet_update_mpesa: 'METTRE À JOUR M-PESA',
  wallet_updating: 'MISE À JOUR…',
  wallet_phone_mismatch: 'Les numéros ne correspondent pas',
  wallet_phone_invalid: 'Entrez un numéro valide',
  wallet_pending_label: 'En attente',
  wallet_success_label: 'Succès',
  wallet_failed_label: 'Échec',
  wallet_processing_label: 'Traitement',
  wallet_transaction_history: 'Historique des transactions',
  wallet_no_transactions: 'Aucune transaction',

  // Settings
  settings_title: 'PARAMÈTRES',
  settings_save: 'ENREGISTRER',
  settings_saved: '✓ ENREGISTRÉ',
  settings_account_tab: 'Compte',
  settings_wallet_tab: 'Portefeuille & Limites',
  settings_game_tab: 'Jeu',
  settings_notifications_tab: 'Notifications',
  settings_security_tab: 'Sécurité',
  settings_preferences_tab: 'Préférences',
  settings_logout_entry: 'Déconnexion',
  settings_account_section: 'Informations du compte',
  settings_email_label: 'E-mail',
  settings_mpesa_label: 'Numéro M-Pesa',
  settings_change_mpesa: 'Modifier',
  settings_add_mpesa: 'Ajouter',
  settings_deposit_limits: 'Limites de dépôt',
  settings_loss_limits: 'Limites de perte',
  settings_daily_limit: 'Limite quotidienne',
  settings_weekly_limit: 'Limite hebdomadaire',
  settings_monthly_limit: 'Limite mensuelle',
  settings_zero_no_limit: '0 = sans limite',
  settings_responsible: 'Jeu responsable',
  settings_enable_limits: 'Activer les limites',
  settings_sound_effects: 'Effets sonores',
  settings_music: 'Musique de fond',
  settings_animation_speed: "Vitesse d'animation",
  settings_slow: 'Lent',
  settings_normal: 'Normal',
  settings_fast: 'Rapide',
  settings_default_bet: 'Mise par défaut',
  settings_auto_spin_count: 'Nombre de tours auto',
  settings_stop_on_win: 'Arrêt sur gain',
  settings_stop_on_loss: 'Arrêt sur perte',
  settings_promo_notifs: 'Promotions',
  settings_jackpot_notifs: 'Alertes jackpot',
  settings_win_notifs: 'Notifications de gain',
  settings_security_notifs: 'Alertes de sécurité',
  settings_change_password: 'Changer le mot de passe',
  settings_new_password: 'Nouveau mot de passe',
  settings_confirm_password: 'Confirmer le mot de passe',
  settings_update_password: 'METTRE À JOUR',
  settings_updating: 'MISE À JOUR…',
  settings_passwords_no_match: 'Les mots de passe ne correspondent pas',
  settings_min_8_chars: 'Min 8 caractères',
  settings_password_updated: 'Mot de passe mis à jour',
  settings_suspend_account: 'Suspendre le compte',
  settings_suspend_body: 'Verrouiller temporairement votre compte',
  settings_suspend_btn: 'SUSPENDRE',
  settings_self_exclusion: 'Auto-exclusion',
  settings_self_exclusion_body: 'Vous exclure définitivement',
  settings_delete_account: 'Supprimer le compte',
  settings_delete_body: 'Supprimer définitivement votre compte et toutes vos données',
  settings_delete_btn: 'SUPPRIMER LE COMPTE',
  settings_theme: 'Thème',
  settings_dark: 'Sombre',
  settings_light: 'Clair',
  settings_language: 'Langue',
  settings_english: 'Anglais',
  settings_swahili: 'Swahili',
  settings_french: 'Français',
  settings_session_time: 'Limite de temps de session',
  settings_minutes: 'minutes',

  // Footer
  footer_brand_desc: "Découvrez le divertissement casino en ligne de nouvelle génération avec des machines à sous premium, des tables en direct, des jackpots progressifs et des récompenses VIP exclusives.",
  footer_casino_games: 'Jeux de casino',
  footer_player_account: 'Compte joueur',
  footer_support_col: 'Assistance',
  footer_slots: 'Machines à sous',
  footer_live_tables: 'Tables en direct',
  footer_jackpots: 'Jackpots progressifs',
  footer_vip_club: 'Club VIP',
  footer_leaderboard: 'Classement',
  footer_login: 'Connexion',
  footer_register: "S'inscrire",
  footer_deposit: 'Dépôt',
  footer_withdraw: 'Retrait',
  footer_responsible_gambling: 'Jeu responsable',
  footer_help_center: "Centre d'aide",
  footer_faq: 'FAQ',
  footer_contact: "Contacter l'assistance",
  footer_terms: 'Conditions générales',
  footer_privacy: 'Politique de confidentialité',
  footer_aml: 'Politique AML',
  footer_newsletter: 'Newsletter',
  footer_newsletter_join: 'REJOINDRE',
  footer_newsletter_success: 'Inscription réussie.',
  footer_newsletter_required: "L'adresse e-mail est requise.",
  footer_newsletter_invalid: 'Veuillez entrer une adresse e-mail valide.',
  footer_responsible_notice: 'Jouez de manière responsable.',
  footer_responsible_body: "Le jeu peut créer une dépendance. Jouez dans vos moyens. Les joueurs doivent avoir 18 ans ou plus. Si vous pensez avoir un problème de jeu, veuillez demander de l'aide.",
  footer_payment_methods: 'Moyens de paiement',
  footer_copyright: '© 2026 Neon Noir Casino. Tous droits réservés.',
  footer_cookies: 'Politique des cookies',
  footer_sitemap: 'Plan du site',
  footer_back_to_top: 'Retour en haut',
  footer_subscribe_aria: 'Rejoindre la newsletter',
  footer_subscribing: 'Inscription…',

  // Jackpots
  jackpot_title: 'Jackpots progressifs',
  jackpot_current_prize: 'Prix actuel',
  jackpot_next_reset: 'Prochaine réinitialisation',
  jackpot_how_to_win: 'Comment gagner',
  jackpot_bet_to_qualify: 'Mise pour qualifier',
  jackpot_won_by: 'Gagné par',
  jackpot_toast_title: 'JACKPOT GAGNÉ!',
  jackpot_locked: 'Verrouillé',
  jackpot_unlocked: 'Actif',
  jackpot_last_won: 'Dernier gain',
  jackpot_prize_pool: 'Cagnotte',
  jackpot_view_details: 'Voir les détails',
  jackpot_play_now: 'JOUER MAINTENANT',
  jackpot_countdown: 'Réinitialisation dans',
  jackpot_days: 'jours',
  jackpot_hours: 'h',
  jackpot_minutes: 'min',
  jackpot_seconds: 's',
  jackpot_win_modal_title: '🎉 JACKPOT GAGNÉ!',
  jackpot_win_modal_body: 'Félicitations! Vous avez gagné le jackpot!',
  jackpot_win_modal_amount: 'Vos gains',

  // VIP / Leaderboard
  vip_title: 'Club VIP',
  vip_your_tier: 'Votre niveau',
  vip_points: 'Points',
  vip_cashback: 'Remboursement',
  vip_benefits: 'Avantages',
  vip_progress: 'Progression vers le niveau suivant',
  vip_sign_in_prompt: 'Connectez-vous pour voir votre statut VIP',
  vip_how_to_earn: 'Comment gagner des points',
  vip_weekly_cashback: 'Remboursement hebdomadaire',
  vip_cashback_history: 'Historique des remboursements',
  vip_no_cashback: 'Aucun historique de remboursement',
  vip_cashback_earned: 'Gagné',
  vip_cashback_paid: 'Payé',
  leaderboard_title: 'Classement',
  leaderboard_rank: 'Rang',
  leaderboard_player: 'Joueur',
  leaderboard_points: 'Points',
  leaderboard_wins: 'Victoires',
  leaderboard_empty: 'Aucun joueur',
  leaderboard_anonymous: 'Anonyme',

  // Mini-Games
  mini_title: 'Mini-jeux',
  mini_play: 'JOUER',
  mini_cost: 'Coût',
  mini_win: 'GAGNÉ!',
  mini_try_again: 'Réessayer',
  mini_history: 'Mon historique',
  mini_no_history: 'Aucun jeu joué',
  mini_result: 'Résultat',
  mini_prize: 'Prix',
  mini_date: 'Date',
  mini_instructions: 'Instructions',
  mini_spin_wheel: 'FAIRE TOURNER',
  mini_scratch: 'GRATTER',
  mini_reveal: 'RÉVÉLER',
  mini_match: 'ASSOCIER',
  mini_chest_open: 'OUVRIR LE COFFRE',
  mini_multiplier_pick: 'CHOISIR UN MULTIPLICATEUR',
  mini_slot_spin: 'TOURNER',
  mini_free_play: 'Jeu gratuit',
  mini_locked: 'Verrouillé — continuez à jouer pour déverrouiller',

  // Live Tables
  live_title: 'Tables en direct',
  live_join: 'REJOINDRE',
  live_seats_available: 'places disponibles',
  live_min_bet: 'Mise min',
  live_max_bet: 'Mise max',
  live_players: 'Joueurs',
  live_status_open: 'Ouvert',
  live_status_full: 'Complet',
  live_back: '← Retour',
  live_no_tables: 'Aucune table disponible',

  // Notifications
  notif_title: 'Notifications',
  notif_empty: 'Aucune notification',
  notif_mark_all_read: 'Tout marquer comme lu',
  notif_clear_all: 'Tout effacer',
  notif_near_miss_title: 'Presque!',
  notif_near_miss_body: 'Vous avez presque gagné! Continuez.',
  notif_just_now: "À l'instant",

  // Legal
  legal_contact_title: 'Contactez-nous',
  legal_contact_name: 'Nom complet',
  legal_contact_email: 'E-mail',
  legal_contact_message: 'Message',
  legal_contact_send: 'ENVOYER',
  legal_contact_sending: 'ENVOI…',
  legal_contact_success: 'Message envoyé!',
  legal_faq_title: 'FAQ',
  legal_terms_title: 'Conditions générales',
  legal_privacy_title: 'Politique de confidentialité',
  legal_read_time: 'min de lecture',

  // Guard
  guard_title: 'Toujours là?',
  guard_body: 'Vous avez été inactif. Continuer à jouer?',
  guard_continue: 'CONTINUER',
  guard_logout: 'DÉCONNEXION',

  // Errors
  error_generic: 'Une erreur est survenue. Veuillez réessayer.',
  error_invalid_credentials: 'E-mail ou mot de passe invalide.',
  error_email_not_confirmed: 'Veuillez confirmer votre adresse e-mail.',
  error_user_exists: 'Un compte avec cet e-mail existe déjà.',
  error_session_expired: 'Votre session a expiré. Veuillez vous reconnecter.',
  error_insufficient_funds: 'Fonds insuffisants.',
  error_network: 'Erreur réseau. Vérifiez votre connexion.',
  error_validation: 'Veuillez vérifier le formulaire.',
  error_deposit_pending: 'Votre dépôt est en cours.',
  error_deposit_failed: 'Échec du dépôt. Veuillez réessayer.',
  error_withdraw_failed: 'Échec du retrait. Veuillez réessayer.',
  error_min_amount: 'Le montant est inférieur au minimum.',
  error_max_amount: 'Le montant dépasse le maximum.',

  // General
  loading: 'CHARGEMENT...',
  cancel: 'ANNULER',
  confirm: 'CONFIRMER',
  close: 'FERMER',
  or: 'OU',
};

export const TRANSLATIONS: Record<Locale, Translations> = { en, sw, fr };
