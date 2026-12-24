# Requirements Document

## Introduction

This specification covers the implementation of comprehensive all-time financial and gameplay performance analytics for every casino game in the Neon Noir Casino administration panel. The feature gives Super Admins full visibility into the financial performance of individual games across three categories: Slot Games, Live Table Games, and Mini Jackpot Games.

The existing admin panel at `/admin/games` previously contained a legacy inline "Mini Game Performance" table backed by the `get_mini_game_rtp_report` RPC; that inline table has been removed and replaced by the unified `GamePerformanceSection` for mini games, so exactly one mini performance table is rendered. This feature extends the same pattern to cover all 12 slot games and all 12 configured live table games, adds an overall casino performance summary, and introduces two new SECURITY DEFINER RPCs that aggregate data from the existing `spins` and `mini_game_rounds` tables.

No new navigation items are required. No existing RNG, RTP configuration, payout algorithms, or financial settlement logic is modified. All aggregation is performed in PostgreSQL and no raw game logs are downloaded to the browser.

## Glossary

- **System**: The Neon Noir Casino web application — React frontend, Supabase backend
- **Admin_Panel**: The existing admin interface at `/admin/*`
- **Games_Page**: The existing page at `/admin/games` where game configuration, live table management, and the mini jackpot game configuration panel are shown; mini game performance is rendered by the unified `GamePerformanceSection`
- **Spins_Table**: The existing `spins` PostgreSQL table recording every settled slot and live table round with columns `user_id`, `game_id`, `bet`, `payout`, `is_free_spin`, `created_at`
- **Mini_Game_Rounds_Table**: The existing `mini_game_rounds` PostgreSQL table recording every settled mini jackpot game round with columns `user_id`, `game_id`, `stake`, `payout`, `phase`, `outcome`, `created_at`
- **Mini_Game_Config_Table**: The existing `mini_game_config` PostgreSQL table storing `game_id`, `theoretical_rtp`, `enabled`, `prize_tiers`, and related configuration per mini jackpot game
- **Slot_Games**: The 12 configured slot games identified by their game IDs in `src/config/mockData.ts`: `mega-moolah-noir`, `cyber-strike-777`, `neon-jungle-fruits`, `dark-matter-reels`, `quantum-vault`, `neon-samurai`, `electric-storm`, `crystal-grid`, `solar-flare`, `midnight-heist`, `ocean-depths`, `dragon-forge`
- **Live_Table_Games**: The 12 configured live table games identified by their table IDs in `src/config/liveTablesData.ts`: `bj-1`, `bj-2`, `bj-3`, `rl-1`, `rl-2`, `rl-3`, `bc-1`, `bc-2`, `bc-3`, `pk-1`, `pk-2`, `pk-3`; recorded in the `spins` table using the table ID as `game_id`
- **Mini_Jackpot_Games**: The 6 configured mini jackpot games: `lucky-wheel`, `scratch-cards`, `treasure-chest`, `mini-slot`, `mystery-multiplier`, `crystal-match`
- **Settled_Round**: A round with a confirmed, final financial outcome — a row in `spins` (all rows are settled) or a row in `mini_game_rounds` with `phase = 'complete'`
- **NGR**: Net Gaming Revenue = Total Wagered − Total Payout
- **Theoretical_RTP**: The configured target return-to-player percentage for a game (e.g. 96.5%)
- **Observed_RTP**: The actual historical RTP calculated as (Total Payout / Total Wagered) × 100
- **RTP_Variance**: Observed RTP − Theoretical RTP, expressed in percentage points
- **Win_Rate**: (Winning Rounds / Total Settled Rounds) × 100 where a Winning Round has payout > 0
- **Portfolio_RTP**: The overall observed RTP across a category, calculated as (Sum of all Payouts / Sum of all Wagers) × 100 — never an average of individual game percentages
- **Weighted_Theoretical_RTP**: The wager-weighted average of individual theoretical RTPs: SUM(game_wagered × game_theoretical_rtp) / total_category_wagered
- **Performance_RPC**: A SECURITY DEFINER PostgreSQL function that aggregates game performance data and enforces admin role authorization
- **Super_Admin**: An admin user with `admin_role = 'super_admin'` in the `profiles` table
- **GamePerformanceSection**: The reusable React component that renders a performance table for one game category

## Requirements

### Requirement 1: Slot Game Performance Section

**User Story:** As a Super Admin, I want to see all-time financial and RTP performance for each of the 12 slot games, so that I can identify underperforming or overperforming games.

#### Acceptance Criteria

1. THE System SHALL display a Slot Game Performance section on the existing `/admin/games` page, positioned after the existing Mini Jackpot Games configuration content
2. THE System SHALL display all 12 Slot_Games in the section table regardless of whether a game has any recorded activity
3. FOR each Slot_Game, THE System SHALL display: game name, total settled rounds, total wagered (KES), total payout (KES), NGR (KES), theoretical RTP percentage with house edge, observed RTP with RTP variance in percentage points, and win rate with winning and losing round counts
4. WHEN a Slot_Game has zero settled rounds, THE System SHALL display zero for numeric columns and "—" for derived percentages (Observed RTP, RTP Variance, Win Rate)
5. THE System SHALL calculate NGR as Total Wagered minus Total Payout for each Slot_Game
6. THE System SHALL calculate Observed RTP as (Total Payout / Total Wagered) × 100, rounded to one decimal place
7. THE System SHALL calculate RTP Variance as Observed RTP minus Theoretical RTP, expressed in percentage points with sign (e.g. "+6.5 pp" or "−2.1 pp")
8. THE System SHALL calculate Win Rate as (Winning Rounds / Total Settled Rounds) × 100, where a Winning Round is any round with payout > 0
9. THE System SHALL display an "ALL SLOT GAMES" summary footer row aggregating all 12 games with portfolio NGR, Portfolio Observed RTP, wager-weighted Theoretical RTP, and portfolio win rate
10. THE System SHALL provide a Refresh button that independently re-fetches slot performance data without reloading the page or affecting other sections
11. THE System SHALL display a loading indicator while slot data is being fetched
12. WHEN the slot performance RPC returns an error, THE System SHALL display the error message within the section and preserve existing data or an empty state

### Requirement 2: Live Table Game Performance Section

**User Story:** As a Super Admin, I want to see all-time financial and RTP performance for each configured live table game, so that I can monitor table profitability.

#### Acceptance Criteria

1. THE System SHALL display a Live Table Game Performance section on the existing `/admin/games` page, positioned between the Slot Game Performance section and the Mini Game Performance section
2. THE System SHALL display all 12 Live_Table_Games in the section table regardless of whether a game has any recorded activity
3. FOR each Live_Table_Game, THE System SHALL display: game name, game type (blackjack / roulette / baccarat / poker), total settled rounds, total wagered (KES), total payout (KES), NGR (KES), theoretical RTP percentage with house edge, observed RTP with RTP variance in percentage points, and win rate with winning and losing round counts
4. THE System SHALL group live table rows by game type (blackjack, roulette, baccarat, poker) in the display order: blackjack first, then roulette, then baccarat, then poker
5. WHEN a Live_Table_Game has zero settled rounds, THE System SHALL display zero for numeric columns and "—" for derived percentages
6. THE System SHALL apply the same NGR, Observed RTP, RTP Variance, and Win Rate calculation formulas as defined in Requirement 1
7. THE System SHALL display an "ALL LIVE TABLES" summary footer row aggregating all 12 live table games with portfolio NGR, Portfolio Observed RTP, wager-weighted Theoretical RTP, and portfolio win rate
8. THE System SHALL provide a Refresh button that independently re-fetches live table performance data without affecting other sections
9. THE System SHALL display a loading indicator while live table data is being fetched
10. WHEN the live table performance RPC returns an error, THE System SHALL display the error message within the section

### Requirement 3: Mini Jackpot Game Performance Section

**User Story:** As a Super Admin, I want to see all-time financial and RTP performance for each of the 6 Mini Jackpot Games in the same table format as the other categories, so that I have a consistent view across all game types.

#### Acceptance Criteria

1. THE System SHALL display a Mini Jackpot Game Performance section on the existing `/admin/games` page using the same table structure as the Slot and Live Table sections
2. THE System SHALL display all 6 Mini_Jackpot_Games using data from the existing `get_mini_game_rtp_report` RPC — no second RPC or duplicate data source is introduced for mini games
3. FOR each Mini_Jackpot_Game, THE System SHALL display the same eight columns as defined for Slot Games in Requirement 1.3
4. THE System SHALL map the existing `get_mini_game_rtp_report` response fields (`total_stakes` → total wagered, `total_gross_payouts` → total payout, `net_gaming_revenue` → NGR, `winning_rounds`, `losing_rounds`) into the shared `PerformanceRow` type
5. THE System SHALL display an "ALL MINI JACKPOT GAMES" summary footer row using the same portfolio calculation formulas
6. THE System SHALL provide a Refresh button for this section that calls `get_mini_game_rtp_report` independently
7. THE legacy inline Mini Game Performance table that was previously rendered directly in GamesPage SHALL be removed; the unified `GamePerformanceSection` instance for mini games is the single mini performance table on the page — mini performance data SHALL NOT be rendered twice

### Requirement 4: Overall Casino Performance Summary

**User Story:** As a Super Admin, I want to see a combined all-casino performance summary that aggregates slots, live tables, and mini jackpot games, so that I have a single view of total casino financial health.

#### Acceptance Criteria

1. THE System SHALL display an Overall Casino Performance Summary section on the `/admin/games` page, positioned after all three category sections
2. THE System SHALL display per-category wagered totals for Slots, Live Tables, and Mini Jackpot Games as individual labeled cards
3. THE System SHALL display: Total Casino Wagered (sum of all three categories), Total Casino Payouts, Total Casino NGR, Overall Observed RTP, and Overall Win Rate
4. THE System SHALL calculate Total Casino Wagered as the sum of slot total wagered, live table total wagered, and mini jackpot total wagered — with no transaction counted in more than one category
5. THE System SHALL calculate Total Casino NGR as Total Casino Wagered minus Total Casino Payouts
6. THE System SHALL calculate Overall Observed RTP as (Total Casino Payouts / Total Casino Wagered) × 100
7. THE System SHALL calculate Overall Win Rate as Total Winning Rounds (across all categories) / Total Settled Rounds (across all categories) × 100
8. THE System SHALL provide a "Refresh All" button that triggers simultaneous refresh of all three category data sources
9. WHILE any category is loading, THE System SHALL display a loading indicator in the summary section
10. THE System SHALL derive all summary values from the same in-memory totals used by the three category sections — not from a separate casino-wide RPC call

### Requirement 5: Table Column Structure and Display

**User Story:** As a Super Admin, I want all three performance tables to have an identical column structure and consistent visual design, so that I can compare performance across categories.

#### Acceptance Criteria

1. THE System SHALL use the following eight columns in this exact order for all three performance tables: GAME, ROUNDS, TOTAL WAGERED, TOTAL PAYOUT, NGR, THEORETICAL RTP, OBSERVED RTP, WIN RATE
2. THE System SHALL display financial values in KES with two decimal places using `toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`
3. THE System SHALL display NGR values in gold (`#FACC15`) when NGR ≥ 0 and red (`#EF4444`) when NGR < 0
4. THE System SHALL display Total Payout values in green (`#22C55E`)
5. THE System SHALL display Observed RTP in red (`#EF4444`) when the variance exceeds +5 percentage points (casino paying out more than expected) and in green (`#22C55E`) when the variance is below −5 percentage points (casino keeping more than expected)
6. THE System SHALL display Theoretical RTP as a percentage with one decimal place followed by the house edge percentage in muted parentheses (e.g. "96.5% (3.5% edge)")
7. THE System SHALL display Observed RTP as a percentage with one decimal place followed by the variance in muted parentheses with sign (e.g. "97.1% (+0.6 pp)")
8. THE System SHALL display Win Rate as a percentage with one decimal place followed by the winning and losing round counts in muted parentheses (e.g. "42.5% (17W / 23L)")
9. WHEN a Theoretical RTP is not configured for a game, THE System SHALL display "—" in the Theoretical RTP column for that game
10. ALL three section headers SHALL use the same typography, border, background, and refresh button styling consistent with the existing admin section headers in GamesPage

### Requirement 6: Backend Aggregation

**User Story:** As a developer, I want all performance data aggregated in PostgreSQL, so that the browser never downloads raw game logs and queries execute efficiently.

#### Acceptance Criteria

1. THE System SHALL implement a `get_slot_performance_report()` SECURITY DEFINER RPC that aggregates the `spins` table by the 12 Slot_Game IDs and returns one row per game including all zero-activity games via LEFT JOIN
2. THE System SHALL implement a `get_live_table_performance_report()` SECURITY DEFINER RPC that aggregates the `spins` table by the 12 Live_Table_Game IDs and returns one row per table including all zero-activity tables via LEFT JOIN
3. BOTH new RPCs SHALL enforce admin role authorization, allowing only `super_admin`, `finance_admin`, and `game_manager` roles to execute them
4. THE `get_slot_performance_report` RPC SHALL embed the theoretical RTP for each game from the registry defined in `src/config/mockData.ts` GAME_LISTINGS, matching each `game_id` to its configured `rtp` value
5. THE `get_live_table_performance_report` RPC SHALL embed theoretical RTP values derived from standard house edges per game type: Blackjack 99.5%, Roulette 97.3% (European), Baccarat 98.9% (Banker), Poker 97.3% (Casino Hold'em)
6. BOTH RPCs SHALL use `VOLATILE` (not `STABLE`) to prevent stale role-check caching, consistent with the pattern in `fix_financial_rpcs_final.sql`
7. THE System SHALL create a `CREATE INDEX IF NOT EXISTS idx_spins_game_id ON public.spins (game_id)` index in the migration to support the category-filter WHERE IN clauses
8. BOTH RPCs SHALL count winning_rounds as `COUNT(*) FILTER (WHERE payout > 0)` and losing_rounds as `COUNT(*) FILTER (WHERE payout = 0)`
9. THE existing `get_mini_game_rtp_report` RPC SHALL NOT be modified; mini jackpot data continues to be served by the existing RPC
10. THE migration file SHALL be named `20261211000000_game_performance_analytics.sql` and located in `supabase/migrations/`

### Requirement 7: Security and Access Control

**User Story:** As a developer, I want all performance data restricted to authorized admin users, so that financial data is never exposed to players.

#### Acceptance Criteria

1. BOTH new Performance_RPCs SHALL use `SECURITY DEFINER` and `SET search_path = public`, consistent with all existing analytics RPCs
2. BOTH new Performance_RPCs SHALL raise `EXCEPTION 'Insufficient privileges: super_admin, finance_admin or game_manager required'` for any caller whose `get_my_admin_role()` is not in `('super_admin', 'finance_admin', 'game_manager')`
3. BOTH new Performance_RPCs SHALL use `REVOKE EXECUTE ... FROM PUBLIC` followed by `GRANT EXECUTE ... TO authenticated`, consistent with `get_mini_game_rtp_report`
4. THE frontend SHALL call Performance_RPCs only via `supabase.rpc()` — never via direct table SELECT on `spins` or `mini_game_rounds`
5. THE System SHALL NOT expose Supabase service-role credentials in any frontend code
6. THE System SHALL NOT allow frontend code to modify historical financial data; all RPC functions are read-only aggregations
7. THE existing RLS policies on `spins`, `mini_game_rounds`, and `mini_game_config` SHALL remain unchanged

### Requirement 8: Reusable UI Component

**User Story:** As a developer, I want a single reusable `GamePerformanceSection` component that all three categories use, so that the display logic is not duplicated across three separate implementations.

#### Acceptance Criteria

1. THE System SHALL implement a `GamePerformanceSection` component at `src/components/admin/GamePerformanceSection.tsx` that accepts: `title`, `subtitle`, `rows` (array of `PerformanceRow`), `loading`, `error`, `onRefresh`, and `summaryLabel` as props
2. THE `PerformanceRow` interface SHALL define: `game_id`, `game_name`, `game_type` (optional), `theoretical_rtp_pct` (nullable), `theoretical_house_edge` (nullable), `total_rounds`, `total_wagered`, `total_payouts`, `ngr`, `observed_rtp_pct` (nullable), `winning_rounds`, `losing_rounds`
3. THE `GamePerformanceSection` component SHALL calculate the category summary footer row internally from the `rows` prop, using portfolio (not averaged) formulas
4. THE `GamePerformanceSection` component SHALL calculate weighted theoretical RTP for the footer only when every row in the category has a non-null `theoretical_rtp_pct`; otherwise it SHALL display "—"
5. THE System SHALL implement a `CasinoPerformanceSummary` component at `src/components/admin/CasinoPerformanceSummary.tsx` that accepts three `CategoryTotal` objects (slots, liveTable, miniGames), derives all casino-wide totals from them, and renders stat cards
6. BOTH components SHALL follow the existing admin panel visual design: `bg-white/5 border border-white/10 rounded-2xl` card shells, `text-white/60 text-xs uppercase tracking-widest font-orbitron` section headers, `font-mono` for financial values
7. THE `GamePerformanceSection` component SHALL render a `LoadingSkeleton` when `loading` is true and an error message when `error` is non-null, consistent with existing admin page patterns

### Requirement 9: Page Integration

**User Story:** As a Super Admin, I want the new performance sections to appear on the existing Games page without any change to navigation, routing, or unrelated content.

#### Acceptance Criteria

1. THE System SHALL add the three `GamePerformanceSection` instances and one `CasinoPerformanceSummary` to `src/pages/admin/GamesPage.tsx` only — no other admin page is modified
2. THE three new sections and the overall summary SHALL be rendered after the existing Mini Jackpot Games configuration block
3. THE existing Game Configuration table, Live Tables table, and Mini Jackpot Games configuration accordion SHALL remain unchanged and fully functional; mini game performance is rendered solely by the unified `GamePerformanceSection` instance
4. THE System SHALL initialize all three category fetches on component mount via `useEffect` hooks, paralleling the existing `fetchMiniRtp` pattern
5. EACH section SHALL maintain independent loading and error state so that one failing RPC does not prevent other sections from displaying
6. THE import of `GamePerformanceSection` and `CasinoPerformanceSummary` SHALL NOT create a duplicate import of `GamePerformanceSection` in GamesPage — only one import statement per component is allowed
7. THE AdminSidebar navigation items and AdminLayout SHALL NOT be modified as part of this feature

### Requirement 10: Data Integrity

**User Story:** As a Super Admin, I want the performance figures to accurately reflect settled game activity only, so that pending, failed, or cancelled transactions do not distort the reports.

#### Acceptance Criteria

1. THE `get_slot_performance_report` RPC SHALL count only rows in the `spins` table matching the 12 Slot_Game IDs — it SHALL NOT include rows with live table IDs or mini jackpot game IDs
2. THE `get_live_table_performance_report` RPC SHALL count only rows in the `spins` table matching the 12 Live_Table_Game IDs — it SHALL NOT include rows with slot IDs or mini jackpot game IDs
3. THE mini jackpot performance data SHALL come exclusively from `mini_game_rounds` with `phase = 'complete'` via the existing `get_mini_game_rtp_report` RPC — pending rounds are excluded
4. NO wager or payout SHALL be counted in more than one game category; slot, live table, and mini jackpot game IDs are mutually exclusive sets
5. THE System SHALL NOT include deposit transactions, withdrawal transactions, admin credits, admin debits, or jackpot pool contributions in any wagered or payout total
6. THE System SHALL NOT add progressive jackpot pool contribution amounts to any payout total unless the payout was actually credited to a player through a settled round
7. FOR any game with zero activity, the RPC SHALL return zero for `total_rounds`, `total_wagered`, `total_payouts`, and `ngr`, and NULL for `observed_rtp_pct`
8. THE frontend SHALL safely handle NULL `observed_rtp_pct` by displaying "—" rather than attempting arithmetic on null
