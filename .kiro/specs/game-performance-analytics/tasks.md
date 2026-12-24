# Implementation Plan: Casino Game Performance Analytics

## Overview

This plan implements all-time per-game performance analytics for Slot Games, Live Table Games, and Mini Jackpot Games in the existing Neon Noir Super Admin panel. It follows a strict bottom-up order: database infrastructure first, then reusable UI components, then page integration.

The implementation reuses the existing `get_mini_game_rtp_report` RPC pattern, the `SECURITY DEFINER` RPC template from `fix_financial_rpcs_final.sql`, the `useCallback` + `useEffect` fetch pattern from `GamesPage.tsx`, and the `bg-white/5 rounded-2xl` admin card design system. No new navigation items, no new pages, no new routing changes.

---

## Tasks

- [x] 1. Database migration — new RPCs and index
  - [x] 1.1 Create `get_slot_performance_report` RPC
    - Write `supabase/migrations/20261211000000_game_performance_analytics.sql`
    - Implement `get_slot_performance_report()` returning `TABLE(game_id text, game_name text, theoretical_rtp_pct numeric, theoretical_house_edge numeric, total_rounds bigint, total_wagered numeric, total_payouts numeric, ngr numeric, observed_rtp_pct numeric, winning_rounds bigint, losing_rounds bigint)`
    - Use `SECURITY DEFINER VOLATILE SET search_path = public` consistent with `fix_financial_rpcs_final.sql`
    - Admin role check: `get_my_admin_role() NOT IN ('super_admin', 'finance_admin', 'game_manager')` → `RAISE EXCEPTION 'Insufficient privileges...'`
    - Implement game registry as a CTE (`slot_registry`) with 12 rows — IDs and names from `GAME_LISTINGS` in `src/config/mockData.ts`, theoretical RTP values matching `GAME_LISTINGS.rtp`
    - Aggregate `spins` table with `WHERE game_id IN (12 slot IDs)` grouped by `game_id`, using `COUNT(*) FILTER (WHERE payout > 0)` for winning_rounds and `COUNT(*) FILTER (WHERE payout = 0)` for losing_rounds
    - LEFT JOIN `spin_agg` onto `slot_registry` so zero-activity games always appear with COALESCE(…, 0)
    - `observed_rtp_pct`: `CASE WHEN COALESCE(total_wagered, 0) = 0 THEN NULL ELSE ROUND(total_payouts / total_wagered * 100.0, 2) END`
    - `REVOKE EXECUTE ... FROM PUBLIC; GRANT EXECUTE ... TO authenticated`
    - _Requirements: 1.1–1.12, 6.1, 6.3, 6.4, 6.6, 6.7, 6.8, 7.1–7.3, 10.1, 10.7_

  - [x] 1.2 Create `get_live_table_performance_report` RPC
    - In the same migration file `20261211000000_game_performance_analytics.sql`
    - Implement `get_live_table_performance_report()` returning the same columns as slot RPC plus `game_type text`
    - Same `SECURITY DEFINER VOLATILE` pattern and same admin role check
    - Implement game registry CTE (`table_registry`) with 12 rows — IDs and names from `INITIAL_TABLES` in `src/config/liveTablesData.ts`, theoretical RTP per game type: blackjack 99.5%, roulette 97.3%, baccarat 98.9%, poker 97.3%
    - Aggregate `spins` table with `WHERE game_id IN (12 live table IDs)` grouped by `game_id`
    - LEFT JOIN `spin_agg` onto `table_registry` ordered by `game_type, game_name` (blackjack → roulette → baccarat → poker)
    - `REVOKE EXECUTE ... FROM PUBLIC; GRANT EXECUTE ... TO authenticated`
    - `CREATE INDEX IF NOT EXISTS idx_spins_game_id ON public.spins (game_id)` at end of file
    - `NOTIFY pgrst, 'reload schema'` at end of file
    - _Requirements: 2.1–2.10, 6.2, 6.3, 6.5, 6.6, 6.7, 6.8, 7.1–7.3, 10.2, 10.7_

- [x] 2. Reusable `GamePerformanceSection` component
  - [x] 2.1 Define `PerformanceRow` interface and implement component
    - Write `src/components/admin/GamePerformanceSection.tsx`
    - Export `PerformanceRow` interface: `game_id`, `game_name`, `game_type?`, `theoretical_rtp_pct: number | null`, `theoretical_house_edge: number | null`, `total_rounds`, `total_wagered`, `total_payouts`, `ngr`, `observed_rtp_pct: number | null`, `winning_rounds`, `losing_rounds`
    - Export `GamePerformanceSection` default component accepting props: `title`, `subtitle`, `rows: PerformanceRow[]`, `loading: boolean`, `error: string | null`, `onRefresh: () => void`, `summaryLabel: string`
    - Render `LoadingSkeleton` from `../../components/admin/LoadingSkeleton` when `loading` is true
    - Render error message string when `error` is non-null
    - Table: 8 columns in order — GAME, ROUNDS, TOTAL WAGERED, TOTAL PAYOUT, NGR, THEORETICAL RTP, OBSERVED RTP, WIN RATE
    - Financial values: `font-mono` with `KES ` prefix and two decimal places via `toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`
    - NGR color: `text-[#FACC15]` when ≥ 0, `text-[#EF4444]` when < 0
    - Total Payout: always `text-[#22C55E]`
    - Observed RTP: `text-[#EF4444]` when variance > +5pp, `text-[#22C55E]` when variance < −5pp, `text-white/80` otherwise; variance displayed as "(+X.X pp)" or "(−X.X pp)"
    - Theoretical RTP: "96.5% (3.5% edge)"; "—" when null
    - Win Rate: "42.5% (17W/23L)"; "—" when total_rounds = 0
    - Category footer row: label from `summaryLabel`, portfolio totals computed via `reduce()` using portfolio (not averaged) formulas — see design doc
    - Footer weighted theoretical RTP: shown only when every row has non-null `theoretical_rtp_pct`; otherwise "—"
    - Refresh button: `text-[#FACC15] text-xs font-orbitron hover:text-yellow-300 disabled:opacity-40`
    - Card shell: `bg-white/5 border border-white/10 rounded-2xl overflow-hidden` matching existing admin style
    - _Requirements: 5.1–5.10, 8.1–8.7_

- [x] 3. `CasinoPerformanceSummary` component
  - [x] 3.1 Implement overall casino summary
    - Write `src/components/admin/CasinoPerformanceSummary.tsx`
    - Define `CategoryTotal` interface: `wagered`, `payouts`, `rounds`, `winning` (all numeric)
    - Accept props: `slots: CategoryTotal`, `liveTable: CategoryTotal`, `miniGames: CategoryTotal`, `loading: boolean`, `onRefresh: () => void`
    - Derive all totals from props: Total Casino Wagered, Total Casino Payouts, Total Casino NGR, Overall Observed RTP, Overall Win Rate — using formulas from Requirement 4
    - Row 1 (4-column grid): Slot Wagered, Live Table Wagered, Mini Jackpot Wagered, Total Casino Wagered (highlighted gold)
    - Row 2 (4-column grid): Total Payouts (green), Total Casino NGR (gold or red), Overall Observed RTP, Overall Win Rate
    - Each cell: `bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3` with `text-[10px] font-orbitron uppercase` label and `font-mono font-bold text-sm` value
    - Loading state: show pulsing "Loading…" text
    - "Refresh All" button triggers `onRefresh`
    - Card shell: same `bg-white/5 border border-white/10 rounded-2xl` pattern
    - _Requirements: 4.1–4.10_

- [x] 4. GamesPage integration
  - [x] 4.1 Add state, fetch functions, and render sections
    - Modify `src/pages/admin/GamesPage.tsx`
    - Import `GamePerformanceSection, { type PerformanceRow }` from `../../components/admin/GamePerformanceSection` — ensure no duplicate import
    - Import `CasinoPerformanceSummary` from `../../components/admin/CasinoPerformanceSummary`
    - Add state: `slotPerf: PerformanceRow[]`, `slotPerfLoading: boolean`, `slotPerfError: string | null`
    - Add state: `livePerf: PerformanceRow[]`, `livePerfLoading: boolean`, `livePerfError: string | null`
    - Implement `fetchSlotPerf` using `useCallback`: call `supabase.rpc('get_slot_performance_report')`, map each row to `PerformanceRow` using `Number()` for all numeric fields, set state
    - Implement `fetchLivePerf` using `useCallback`: call `supabase.rpc('get_live_table_performance_report')`, map to `PerformanceRow`, set state
    - Add `useEffect(() => { void fetchSlotPerf(); }, [fetchSlotPerf])` and `useEffect(() => { void fetchLivePerf(); }, [fetchLivePerf])` after existing `fetchMiniRtp` useEffect
    - Replace the legacy inline Mini Game Performance card/table block with the unified `<GamePerformanceSection>` mini games instance — only one mini performance table remains on the page
    - Render the three `<GamePerformanceSection>` instances and one `<CasinoPerformanceSummary>` immediately before the `{/* Table form modal */}` comment, after the Mini Jackpot Games configuration block
    - Mini Jackpot section maps `miniRtp` rows: `total_wagered ← total_stakes`, `total_payouts ← total_gross_payouts`, `ngr ← net_gaming_revenue`
    - `CasinoPerformanceSummary` receives slots from `slotPerf.reduce(…)`, liveTable from `livePerf.reduce(…)`, miniGames from `miniRtp.reduce(…)` — inline IIFE inside JSX deriving totals from the in-memory row arrays
    - _Requirements: 9.1–9.7, 1.10, 1.11, 2.8, 2.9, 3.6, 3.7, 4.8, 4.9_

- [x] 5. Verification
  - [x] 5.1 Verify TypeScript compilation with no new errors
    - Run project build or type-check
    - Confirm no duplicate import statement for `GamePerformanceSection` in `GamesPage.tsx`
    - Confirm `PerformanceRow` satisfies all mapped fields from both new RPCs and the existing mini game RTP RPC
    - Confirm `CasinoPerformanceSummary` receives correct `CategoryTotal` shapes
    - _Requirements: 8.1, 8.2, 9.6_

  - [x] 5.2 Verify data integrity expectations
    - Confirm the 12 slot game IDs in the SQL migration exactly match `GAME_LISTINGS` IDs in `src/config/mockData.ts`
    - Confirm the 12 live table IDs in the SQL migration exactly match `INITIAL_TABLES` IDs in `src/config/liveTablesData.ts`
    - Confirm `idx_spins_game_id` index is created with `IF NOT EXISTS`
    - Confirm `NOTIFY pgrst, 'reload schema'` is at the end of the migration
    - _Requirements: 6.7, 10.1, 10.2, 10.3, 10.4_

---

## Notes

- The migration is idempotent via `CREATE OR REPLACE FUNCTION` and `CREATE INDEX IF NOT EXISTS`; it can be re-run safely
- Mini jackpot data continues to come from the existing `get_mini_game_rtp_report` RPC — no changes to that RPC, to `mini_game_config`, or to `mini_game_rounds`
- The legacy inline Mini Game Performance table in GamesPage has been removed; mini game performance is rendered solely by the unified `GamePerformanceSection` instance, giving one mini performance table in the same 8-column format as slots and live tables
- `winning_rounds` is defined as `payout > 0` for all three categories — a round that returns exactly the stake (push/break-even) counts as a loss in this scheme, consistent with how `payout = 0` rounds are classified
- Zero-activity games always appear in the table due to the LEFT JOIN pattern — no game can be silently excluded
- The `CasinoPerformanceSummary` derives all totals from the same in-memory `PerformanceRow` arrays used by the sections, ensuring the overall summary is always consistent with category tables

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["5.1", "5.2"] }
  ]
}
```
