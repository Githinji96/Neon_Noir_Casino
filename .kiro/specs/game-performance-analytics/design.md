# Design Document

## Overview

This document describes the technical design for implementing Casino Game Performance Analytics in the Neon Noir Casino admin panel. The feature adds three per-category performance tables (Slot Games, Live Table Games, Mini Jackpot Games) and an overall casino summary to the existing `/admin/games` page.

The design reuses every existing pattern: the `get_mini_game_rtp_report` RPC for mini games, the `SECURITY DEFINER` + admin-role-check RPC pattern from `fix_financial_rpcs_final.sql`, the `bg-white/5 rounded-2xl` admin card shell, the `font-orbitron` headers, the `LoadingSkeleton` component, and the `useCallback` + `useEffect` fetch pattern from `GamesPage.tsx`. Nothing is invented from scratch.

---

## Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                  Browser (React — /admin/games)               │
│                                                               │
│  GamesPage.tsx                                                │
│  ├── [existing] Game Configuration table                      │
│  ├── [existing] Live Tables table                             │
│  ├── [existing] MiniGameConfigPanel                           │
│  │                                                            │
│  ├── [NEW] GamePerformanceSection (Slot Games)                │
│  │    └── PerformanceRow[] ← get_slot_performance_report()    │
│  ├── [NEW] GamePerformanceSection (Live Table Games)          │
│  │    └── PerformanceRow[] ← get_live_table_performance_report()│
│  ├── [NEW] GamePerformanceSection (Mini Jackpot Games)        │
│  │    └── PerformanceRow[] ← get_mini_game_rtp_report()       │
│  │         (existing RPC, data mapped to PerformanceRow)      │
│  └── [NEW] CasinoPerformanceSummary                           │
│       └── Derived from in-memory category totals              │
│                                                               │
│  New shared components:                                       │
│  ├── src/components/admin/GamePerformanceSection.tsx          │
│  └── src/components/admin/CasinoPerformanceSummary.tsx        │
└───────────────────┬───────────────────────────────────────────┘
                    │ supabase.rpc()
                    ▼
┌───────────────────────────────────────────────────────────────┐
│                   Supabase (PostgreSQL)                        │
│                                                               │
│  New RPCs (SECURITY DEFINER, VOLATILE, admin-role gated)      │
│  ├── get_slot_performance_report()                            │
│  │    └── LEFT JOIN slot_registry CTE against spins          │
│  └── get_live_table_performance_report()                      │
│       └── LEFT JOIN table_registry CTE against spins         │
│                                                               │
│  Existing RPC (unchanged)                                     │
│  └── get_mini_game_rtp_report(text, timestamptz, timestamptz)│
│       └── LEFT JOIN mini_game_config against mini_game_rounds │
│                                                               │
│  Tables read (no writes)                                      │
│  ├── spins          (slot + live table rounds)                │
│  └── mini_game_rounds (phase='complete' only)                 │
│                                                               │
│  New index (idempotent)                                       │
│  └── idx_spins_game_id ON spins(game_id)                     │
└───────────────────────────────────────────────────────────────┘
```

---

## Database Migration

### File

`supabase/migrations/20261211000000_game_performance_analytics.sql`

### `get_slot_performance_report()`

```sql
CREATE OR REPLACE FUNCTION public.get_slot_performance_report()
RETURNS TABLE (
  game_id              text,
  game_name            text,
  theoretical_rtp_pct  numeric,
  theoretical_house_edge numeric,
  total_rounds         bigint,
  total_wagered        numeric,
  total_payouts        numeric,
  ngr                  numeric,
  observed_rtp_pct     numeric,   -- NULL when no activity
  winning_rounds       bigint,
  losing_rounds        bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
VOLATILE
SET search_path = public
AS $$
DECLARE v_role text;
BEGIN
  v_role := public.get_my_admin_role();
  IF v_role NOT IN ('super_admin', 'finance_admin', 'game_manager') THEN
    RAISE EXCEPTION 'Insufficient privileges: super_admin, finance_admin or game_manager required';
  END IF;

  RETURN QUERY
  WITH slot_registry (game_id, game_name, theoretical_rtp_pct) AS (
    VALUES
      ('mega-moolah-noir'  , 'Mega Moolah Noir'  , 96.5::numeric),
      ('cyber-strike-777'  , 'Cyber Strike 777'  , 96.5::numeric),
      ('neon-jungle-fruits', 'Neon Jungle Fruits', 95.2::numeric),
      ('dark-matter-reels' , 'Dark Matter Reels' , 97.0::numeric),
      ('quantum-vault'     , 'Quantum Vault'     , 94.8::numeric),
      ('neon-samurai'      , 'Neon Samurai'      , 96.1::numeric),
      ('electric-storm'    , 'Electric Storm'    , 95.7::numeric),
      ('crystal-grid'      , 'Crystal Grid'      , 95.0::numeric),
      ('solar-flare'       , 'Solar Flare'       , 96.0::numeric),
      ('midnight-heist'    , 'Midnight Heist'    , 94.5::numeric),
      ('ocean-depths'      , 'Ocean Depths'      , 95.8::numeric),
      ('dragon-forge'      , 'Dragon Forge'      , 96.2::numeric)
  ),
  spin_agg AS (
    SELECT s.game_id,
           COUNT(*)::bigint                             AS total_rounds,
           COALESCE(SUM(s.bet),    0)::numeric          AS total_wagered,
           COALESCE(SUM(s.payout), 0)::numeric          AS total_payouts,
           COUNT(*) FILTER (WHERE s.payout > 0)::bigint AS winning_rounds,
           COUNT(*) FILTER (WHERE s.payout = 0)::bigint AS losing_rounds
      FROM public.spins s
     WHERE s.game_id IN (
       'mega-moolah-noir','cyber-strike-777','neon-jungle-fruits',
       'dark-matter-reels','quantum-vault','neon-samurai',
       'electric-storm','crystal-grid','solar-flare',
       'midnight-heist','ocean-depths','dragon-forge'
     )
     GROUP BY s.game_id
  )
  SELECT r.game_id, r.game_name, r.theoretical_rtp_pct,
         ROUND(100.0 - r.theoretical_rtp_pct, 2),
         COALESCE(a.total_rounds,  0),
         COALESCE(a.total_wagered, 0),
         COALESCE(a.total_payouts, 0),
         COALESCE(a.total_wagered - a.total_payouts, 0),
         CASE WHEN COALESCE(a.total_wagered,0) = 0 THEN NULL
              ELSE ROUND(a.total_payouts / a.total_wagered * 100.0, 2) END,
         COALESCE(a.winning_rounds, 0),
         COALESCE(a.losing_rounds,  0)
    FROM slot_registry r
    LEFT JOIN spin_agg a ON a.game_id = r.game_id
   ORDER BY r.game_name;
END; $$;

REVOKE EXECUTE ON FUNCTION public.get_slot_performance_report() FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION public.get_slot_performance_report() TO authenticated;
```

### `get_live_table_performance_report()`

Same structure as slot RPC. Registry CTE contains 12 live table rows (IDs `bj-1`..`pk-3`) with names from `INITIAL_TABLES` and theoretical RTP per game type:

| Game Type | Theoretical RTP | Rationale |
|---|---|---|
| blackjack | 99.5% | Standard multi-deck rules, optimal play |
| roulette | 97.3% | European single-zero wheel |
| baccarat | 98.9% | Banker bet |
| poker | 97.3% | Casino Hold'em approximation |

Returns additional `game_type` column for display grouping.

### New Index

```sql
CREATE INDEX IF NOT EXISTS idx_spins_game_id ON public.spins (game_id);
```

The existing `idx_spins_game_created` covers `(game_id, created_at DESC)`. This narrower index serves the `GROUP BY game_id` without the date column, improving the all-time aggregation queries.

---

## Component Design

### `PerformanceRow` Interface

```typescript
// src/components/admin/GamePerformanceSection.tsx

export interface PerformanceRow {
  game_id:                string;
  game_name:              string;
  game_type?:             string;        // live tables only
  theoretical_rtp_pct:    number | null; // null = not configured
  theoretical_house_edge: number | null;
  total_rounds:           number;
  total_wagered:          number;
  total_payouts:          number;
  ngr:                    number;
  observed_rtp_pct:       number | null; // null when total_rounds === 0
  winning_rounds:         number;
  losing_rounds:          number;
}
```

### `GamePerformanceSection` Props

```typescript
interface GamePerformanceSectionProps {
  title:        string;   // e.g. "SLOT GAME PERFORMANCE"
  subtitle:     string;   // e.g. "All-time settled rounds · Theoretical vs Observed RTP"
  rows:         PerformanceRow[];
  loading:      boolean;
  error:        string | null;
  onRefresh:    () => void;
  summaryLabel: string;   // e.g. "ALL SLOT GAMES"
}
```

### Category Footer Calculations (inside component)

```typescript
const totals = rows.reduce((acc, r) => ({
  rounds:           acc.rounds  + r.total_rounds,
  wagered:          acc.wagered + r.total_wagered,
  payouts:          acc.payouts + r.total_payouts,
  ngr:              acc.ngr     + r.ngr,
  winning_rounds:   acc.winning_rounds + r.winning_rounds,
  wRtpNum:          acc.wRtpNum + (r.theoretical_rtp_pct != null
                      ? r.total_wagered * r.theoretical_rtp_pct : 0),
  hasAllTheoretical: acc.hasAllTheoretical && r.theoretical_rtp_pct != null,
}), { rounds: 0, wagered: 0, payouts: 0, ngr: 0,
      winning_rounds: 0, wRtpNum: 0, hasAllTheoretical: true });

const portfolioObsRtp = totals.wagered > 0
  ? (totals.payouts / totals.wagered * 100) : null;

const portfolioWinRate = totals.rounds > 0
  ? (totals.winning_rounds / totals.rounds * 100) : null;

const weightedTheoRtp = totals.hasAllTheoretical && totals.wagered > 0
  ? (totals.wRtpNum / totals.wagered) : null;
```

### `CasinoPerformanceSummary` Props

```typescript
interface CategoryTotal {
  wagered: number;
  payouts: number;
  rounds:  number;
  winning: number;
}

interface CasinoPerformanceSummaryProps {
  slots:      CategoryTotal;
  liveTable:  CategoryTotal;
  miniGames:  CategoryTotal;
  loading:    boolean;
  onRefresh:  () => void;
}
```

The component derives all casino-wide totals from props:
```typescript
const totalWagered = slots.wagered + liveTable.wagered + miniGames.wagered;
const totalPayouts = slots.payouts + liveTable.payouts + miniGames.payouts;
const totalNgr     = totalWagered - totalPayouts;
const totalRounds  = slots.rounds  + liveTable.rounds  + miniGames.rounds;
const overallRtp   = totalWagered > 0
  ? (totalPayouts / totalWagered * 100) : null;
const overallWinRate = totalRounds > 0
  ? ((slots.winning + liveTable.winning + miniGames.winning) / totalRounds * 100) : null;
```

---

## GamesPage Integration

### New State (added to existing GamesPage component)

```typescript
// Slot performance
const [slotPerf,         setSlotPerf]         = useState<PerformanceRow[]>([]);
const [slotPerfLoading,  setSlotPerfLoading]  = useState(false);
const [slotPerfError,    setSlotPerfError]    = useState<string | null>(null);

// Live table performance
const [livePerf,         setLivePerf]         = useState<PerformanceRow[]>([]);
const [livePerfLoading,  setLivePerfLoading]  = useState(false);
const [livePerfError,    setLivePerfError]    = useState<string | null>(null);

// (miniRtp already exists — no new state for mini games)
```

### New Fetch Functions

```typescript
const fetchSlotPerf = useCallback(async () => {
  setSlotPerfLoading(true);
  setSlotPerfError(null);
  const { data, error } = await supabase.rpc('get_slot_performance_report');
  if (error) { setSlotPerfError(error.message); }
  else { setSlotPerf((data ?? []).map(mapToPerformanceRow)); }
  setSlotPerfLoading(false);
}, []);

const fetchLivePerf = useCallback(async () => {
  setLivePerfLoading(true);
  setLivePerfError(null);
  const { data, error } = await supabase.rpc('get_live_table_performance_report');
  if (error) { setLivePerfError(error.message); }
  else { setLivePerf((data ?? []).map(mapToPerformanceRow)); }
  setLivePerfLoading(false);
}, []);
```

### Mount Effects

```typescript
useEffect(() => { void fetchSlotPerf(); }, [fetchSlotPerf]);
useEffect(() => { void fetchLivePerf(); }, [fetchLivePerf]);
// fetchMiniRtp useEffect already exists — unchanged
```

### JSX Addition (after the Mini Jackpot Games configuration block, before table form modal)

```tsx
<GamePerformanceSection
  title="Slot Game Performance"
  subtitle="All-time settled rounds · Theoretical vs Observed RTP"
  rows={slotPerf}
  loading={slotPerfLoading}
  error={slotPerfError}
  onRefresh={() => { void fetchSlotPerf(); }}
  summaryLabel="All Slot Games"
/>

<GamePerformanceSection
  title="Live Table Game Performance"
  subtitle="All-time settled rounds · Financial performance and observed RTP"
  rows={livePerf}
  loading={livePerfLoading}
  error={livePerfError}
  onRefresh={() => { void fetchLivePerf(); }}
  summaryLabel="All Live Tables"
/>

<GamePerformanceSection
  title="Mini Jackpot Game Performance"
  subtitle="All-time settled rounds · Theoretical vs Observed RTP"
  rows={miniRtp.map(mapMiniRtpToPerformanceRow)}
  loading={miniRtpLoading}
  error={miniRtpError}
  onRefresh={() => { void fetchMiniRtp(); }}
  summaryLabel="All Mini Jackpot Games"
/>

<CasinoPerformanceSummary
  slots={deriveCategoryTotal(slotPerf)}
  liveTable={deriveCategoryTotal(livePerf)}
  miniGames={deriveMiniCategoryTotal(miniRtp)}
  loading={slotPerfLoading || livePerfLoading || miniRtpLoading}
  onRefresh={() => { void fetchSlotPerf(); void fetchLivePerf(); void fetchMiniRtp(); }}
/>
```

---

## Visual Design

All new components match the existing admin panel design system exactly.

### Section Card Shell
```
bg-white/5 border border-white/10 rounded-2xl overflow-hidden
```

### Section Header
```
px-5 py-4 border-b border-white/10 flex items-center justify-between
  h4: text-white/60 text-xs uppercase tracking-widest font-orbitron  → title
  p:  text-white/30 text-[10px] mt-0.5                               → subtitle
  button: text-[#FACC15] text-xs font-orbitron hover:text-yellow-300 → ↻ Refresh
```

### Table Header Row
```
border-b border-white/10 bg-white/5
  th: px-4 py-3 text-left text-xs uppercase tracking-widest text-white/50
```

### Data Rows
```
border-b border-white/5 hover:bg-white/[0.03] transition-colors
```

### Color Mapping

| Element | Color |
|---|---|
| NGR ≥ 0 | `text-[#FACC15]` (gold) |
| NGR < 0 | `text-[#EF4444]` (red) |
| Total Payout | `text-[#22C55E]` (green) |
| Observed RTP variance > +5pp | `text-[#EF4444]` |
| Observed RTP variance < −5pp | `text-[#22C55E]` |
| Observed RTP within ±5pp | `text-white/80` |
| Secondary text | `text-white/30` to `text-white/60` |
| Financial values | `font-mono` |

### Category Summary Footer
```
border-t border-white/20 bg-white/[0.06]
  td: px-4 py-3 font-orbitron text-xs uppercase tracking-wider text-white/50  → label
  td: font-mono font-bold                                                       → values
```

### Overall Summary Cards
```
bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3
  p:  text-white/40 text-[10px] font-orbitron uppercase tracking-widest → label
  p:  font-mono font-bold text-sm                                        → value
  p:  text-white/25 text-[10px] font-mono mt-0.5                        → sub-label
```

---

## Data Flow

### Slot Performance

```
GamesPage mount
  → fetchSlotPerf()
    → supabase.rpc('get_slot_performance_report')
      → PostgreSQL: slot_registry CTE LEFT JOIN spin_agg
        → Returns 12 rows (zero-activity rows have 0 values, null observed_rtp_pct)
    → setSlotPerf(data.map(mapToPerformanceRow))
  → <GamePerformanceSection rows={slotPerf} … />
    → Renders table with 12 rows + summary footer
    → Category totals derived via reduce()
  → <CasinoPerformanceSummary slots={deriveCategoryTotal(slotPerf)} … />
```

### Mini Jackpot Performance (unchanged data path)

```
GamesPage mount
  → fetchMiniRtp()   (existing, unchanged)
    → supabase.rpc('get_mini_game_rtp_report', { p_game_id: '', … })
    → setMiniRtp(data)
  → [NEW] <GamePerformanceSection rows={miniRtp.map(mapMiniRtpToPerformanceRow)} … />
    → Maps MiniGameRtpRow fields to PerformanceRow interface
    → This is the only mini performance table rendered (legacy inline table removed)
```

### Category Total Derivation for CasinoPerformanceSummary

```typescript
function deriveCategoryTotal(rows: PerformanceRow[]): CategoryTotal {
  return rows.reduce(
    (a, r) => ({
      wagered: a.wagered + r.total_wagered,
      payouts: a.payouts + r.total_payouts,
      rounds:  a.rounds  + r.total_rounds,
      winning: a.winning + r.winning_rounds,
    }),
    { wagered: 0, payouts: 0, rounds: 0, winning: 0 }
  );
}

function deriveMiniCategoryTotal(rows: MiniGameRtpRow[]): CategoryTotal {
  return rows.reduce(
    (a, r) => ({
      wagered: a.wagered + r.total_stakes,
      payouts: a.payouts + r.total_gross_payouts,
      rounds:  a.rounds  + r.total_rounds,
      winning: a.winning + r.winning_rounds,
    }),
    { wagered: 0, payouts: 0, rounds: 0, winning: 0 }
  );
}
```

---

## Game ID Registry

### Slot Game IDs and RTP

Sourced from `src/config/mockData.ts` `GAME_LISTINGS`:

| game_id | Display Name | Theoretical RTP |
|---|---|---|
| `mega-moolah-noir` | Mega Moolah Noir | 96.5% |
| `cyber-strike-777` | Cyber Strike 777 | 96.5% |
| `neon-jungle-fruits` | Neon Jungle Fruits | 95.2% |
| `dark-matter-reels` | Dark Matter Reels | 97.0% |
| `quantum-vault` | Quantum Vault | 94.8% |
| `neon-samurai` | Neon Samurai | 96.1% |
| `electric-storm` | Electric Storm | 95.7% |
| `crystal-grid` | Crystal Grid | 95.0% |
| `solar-flare` | Solar Flare | 96.0% |
| `midnight-heist` | Midnight Heist | 94.5% |
| `ocean-depths` | Ocean Depths | 95.8% |
| `dragon-forge` | Dragon Forge | 96.2% |

Note: `crystal-grid`, `solar-flare`, `midnight-heist`, `ocean-depths`, and `dragon-forge` resolve to other game engines via `GAME_ALIAS` in `GameCanvas.tsx`, but their `game_id` values in the `spins` table are the alias IDs — the registry uses the actual stored IDs.

### Live Table IDs

Sourced from `src/config/liveTablesData.ts` `INITIAL_TABLES`:

| game_id | Display Name | Game Type | Theoretical RTP |
|---|---|---|---|
| `bj-1` | Neon Blackjack VIP | blackjack | 99.5% |
| `bj-2` | Classic Blackjack | blackjack | 99.5% |
| `bj-3` | Speed Blackjack | blackjack | 99.5% |
| `rl-1` | Lightning Roulette | roulette | 97.3% |
| `rl-2` | European Roulette | roulette | 97.3% |
| `rl-3` | Neon Roulette | roulette | 97.3% |
| `bc-1` | Baccarat Noir | baccarat | 98.9% |
| `bc-2` | Speed Baccarat | baccarat | 98.9% |
| `bc-3` | Mini Baccarat | baccarat | 98.9% |
| `pk-1` | Texas Hold'em VIP | poker | 97.3% |
| `pk-2` | Casino Hold'em | poker | 97.3% |
| `pk-3` | Three Card Poker | poker | 97.3% |

### Mini Jackpot Game IDs

| game_id | Display Name | Theoretical RTP |
|---|---|---|
| `lucky-wheel` | Neon Lucky Wheel | 90.0% |
| `scratch-cards` | Neon Scratch Cards | 92.5% |
| `treasure-chest` | Cyber Treasure Chest | 90.0% |
| `mini-slot` | Mini Slot Jackpot | 92.0% |
| `mystery-multiplier` | Mystery Multiplier | 90.0% |
| `crystal-match` | Crystal Match | 92.5% |

---

## Error Handling

| Scenario | Behavior |
|---|---|
| `get_slot_performance_report` RPC error | `slotPerfError` set; section shows error message; other sections unaffected |
| `get_live_table_performance_report` RPC error | `livePerfError` set; section shows error message; other sections unaffected |
| `get_mini_game_rtp_report` error | `miniRtpError` set; unified mini `GamePerformanceSection` shows the error message |
| NULL `observed_rtp_pct` from RPC | Displayed as "—" in both table row and summary footer |
| NULL `theoretical_rtp_pct` (live tables without config) | Displayed as "—"; weighted theoretical RTP in footer also shows "—" |
| Zero total_rounds for a game | Zero values displayed; "—" for all derived percentages |
| Admin role insufficient | RPC raises exception; frontend shows error message in section |

---

## Files Modified / Created

| File | Change |
|---|---|
| `supabase/migrations/20261211000000_game_performance_analytics.sql` | **Created** — two new RPCs + index |
| `src/components/admin/GamePerformanceSection.tsx` | **Created** — reusable performance table component |
| `src/components/admin/CasinoPerformanceSummary.tsx` | **Created** — overall casino summary component |
| `src/pages/admin/GamesPage.tsx` | **Modified** — imports + state + fetch functions + JSX sections; legacy inline Mini Game Performance table removed in favour of the unified mini `GamePerformanceSection` |

No other files are modified.

---

## Components and Interfaces

### Component Tree

```
GamesPage (src/pages/admin/GamesPage.tsx)
├── [existing] Game Configuration table
├── [existing] Live Tables table
├── [existing] MiniGameConfigPanel
│
├── [NEW] GamePerformanceSection (Slot Games)
│    props: title, subtitle, rows: PerformanceRow[], loading, error, onRefresh, summaryLabel
│    └── LoadingSkeleton (when loading)
│    └── <table> with 8 columns + tfoot summary row
│
├── [NEW] GamePerformanceSection (Live Table Games)
│    └── same structure as above, rows include game_type field
│
├── [NEW] GamePerformanceSection (Mini Jackpot Games)
│    └── same structure, rows mapped from MiniGameRtpRow[]
│
└── [NEW] CasinoPerformanceSummary
     props: slots, liveTable, miniGames: CategoryTotal, loading, onRefresh
     └── 2-row stat card grid
```

### `GamePerformanceSection` Interface

```typescript
// File: src/components/admin/GamePerformanceSection.tsx

export interface PerformanceRow {
  game_id:                string;
  game_name:              string;
  game_type?:             string;        // live tables only
  theoretical_rtp_pct:    number | null;
  theoretical_house_edge: number | null;
  total_rounds:           number;
  total_wagered:          number;
  total_payouts:          number;
  ngr:                    number;
  observed_rtp_pct:       number | null; // null when total_rounds === 0
  winning_rounds:         number;
  losing_rounds:          number;
}

interface GamePerformanceSectionProps {
  title:        string;
  subtitle:     string;
  rows:         PerformanceRow[];
  loading:      boolean;
  error:        string | null;
  onRefresh:    () => void;
  summaryLabel: string;
}
```

### `CasinoPerformanceSummary` Interface

```typescript
// File: src/components/admin/CasinoPerformanceSummary.tsx

interface CategoryTotal {
  wagered: number;
  payouts: number;
  rounds:  number;
  winning: number;
}

interface CasinoPerformanceSummaryProps {
  slots:      CategoryTotal;
  liveTable:  CategoryTotal;
  miniGames:  CategoryTotal;
  loading:    boolean;
  onRefresh:  () => void;
}
```

### RPC Return Types

#### `get_slot_performance_report()`

```typescript
// Returned row shape (after Number() coercion in GamesPage)
interface SlotPerfRow {
  game_id:               string;
  game_name:             string;
  theoretical_rtp_pct:   number;
  theoretical_house_edge:number;
  total_rounds:          number;   // bigint → number
  total_wagered:         number;
  total_payouts:         number;
  ngr:                   number;
  observed_rtp_pct:      number | null;
  winning_rounds:        number;
  losing_rounds:         number;
}
```

#### `get_live_table_performance_report()`

Same as slot with an additional `game_type: string` field (values: `'blackjack' | 'roulette' | 'baccarat' | 'poker'`).

---

## Data Models

### Database Tables Used (read-only)

#### `spins`

| Column | Type | Used for |
|---|---|---|
| `game_id` | text | Category filter (slot IDs or live table IDs) and GROUP BY |
| `bet` | numeric(10,2) | SUM → `total_wagered` |
| `payout` | numeric(10,2) | SUM → `total_payouts`; FILTER (> 0) → `winning_rounds` |
| `is_free_spin` | boolean | Not used in performance RPCs — all spins included |
| `created_at` | timestamptz | Not filtered — all-time aggregation |

No writes. No date filters. All rows counted regardless of `is_free_spin`.

#### `mini_game_rounds`

| Column | Type | Used for |
|---|---|---|
| `game_id` | text | GROUP BY in existing `get_mini_game_rtp_report` |
| `stake` | numeric(10,2) | SUM → `total_stakes` |
| `payout` | numeric(10,2) | SUM → `total_gross_payouts` |
| `phase` | text | WHERE `phase = 'complete'` — pending rounds excluded |

#### `mini_game_config`

| Column | Type | Used for |
|---|---|---|
| `game_id` | text | LEFT JOIN anchor for all 6 mini games |
| `theoretical_rtp` | numeric(5,4) | Theoretical RTP source for mini game rows |

### Game ID Sets (mutually exclusive)

```
Slot game IDs:
  mega-moolah-noir, cyber-strike-777, neon-jungle-fruits, dark-matter-reels,
  quantum-vault, neon-samurai, electric-storm, crystal-grid, solar-flare,
  midnight-heist, ocean-depths, dragon-forge

Live table IDs:
  bj-1, bj-2, bj-3, rl-1, rl-2, rl-3, bc-1, bc-2, bc-3, pk-1, pk-2, pk-3

Mini jackpot IDs:
  lucky-wheel, scratch-cards, treasure-chest, mini-slot,
  mystery-multiplier, crystal-match
```

These three sets are disjoint — no ID appears in more than one set, ensuring no wager or payout is double-counted across categories.

### New Index

```sql
CREATE INDEX IF NOT EXISTS idx_spins_game_id ON public.spins (game_id);
```

Supports the `WHERE game_id IN (…) GROUP BY game_id` aggregation pattern. The existing `idx_spins_game_created` covers `(game_id, created_at DESC)` but the extra `created_at` column adds overhead for all-time queries with no date filter.

---

## Correctness Properties

### Property 1: Zero Double-Count

For any settled round with `game_id = G`, it is counted in exactly one of `get_slot_performance_report`, `get_live_table_performance_report`, or `get_mini_game_rtp_report`. The three WHERE IN clauses are pairwise disjoint sets. The casino summary total equals the arithmetic sum of the three category totals.

**Validates: Requirements 10.4, 4.4**

### Property 2: Zero-Activity Game Completeness

For any game ID in the registry, the RPC returns exactly one row. If no spins exist for that game, `total_rounds = 0`, `total_wagered = 0`, `total_payouts = 0`, `ngr = 0`, `observed_rtp_pct = NULL`. The LEFT JOIN guarantees the registry row is never dropped.

**Validates: Requirements 1.2, 2.2, 3.2, 10.7**

### Property 3: Portfolio RTP Identity

`portfolioObsRtp = (Σ payouts / Σ wagered) × 100` ≠ `mean(individual RTPs)`. The component uses the former. The casino summary `overallRtp` applies the same formula across all three categories combined.

**Validates: Requirements 1.9, 2.7, 3.5, 4.6**

### Property 4: NGR Consistency

For any game or category: `ngr = total_wagered − total_payouts`. Computed once in SQL; the frontend displays the pre-computed value without recalculation.

**Validates: Requirements 1.5, 2.6, 4.5**

### Property 5: Weighted Theoretical RTP

`weightedTheoRtp = Σ(game_wagered × game_theoretical_rtp_pct) / Σ(game_wagered)`. Displayed only when every game in the category has a non-null `theoretical_rtp_pct`. Never an arithmetic mean of percentages.

**Validates: Requirements 1.9, 2.7, 8.4**

---

## Testing Strategy

### Manual Verification

1. Navigate to `/admin/games` as super_admin; confirm all three `GamePerformanceSection` blocks render below the Mini Jackpot Games configuration block, and that exactly one mini performance table is present (no legacy inline duplicate)
2. Confirm all 12 slot games appear with their correct names and theoretical RTPs
3. Confirm all 12 live table games appear grouped by game type (blackjack, roulette, baccarat, poker)
4. Confirm all 6 mini jackpot games appear with correct theoretical RTPs
5. Confirm zero-activity games show zeros and "—" for derived percentages
6. Click each section's Refresh button independently; confirm only that section reloads
7. Click "Refresh All" in the casino summary; confirm all three sections reload simultaneously
8. Confirm `CasinoPerformanceSummary` totals equal the arithmetic sum of the three category totals

### Error State Testing

1. With a non-admin user: confirm RPC returns "Insufficient privileges" and section shows error message
2. Simulate network error (DevTools → offline): confirm error messages appear in affected sections; unaffected sections retain their data

### Data Integrity

1. Confirm a slot round (game_id = `cyber-strike-777`) appears only in Slot section totals, not in Live Table or Mini Jackpot totals
2. Confirm a live table round (game_id = `bj-1`) appears only in Live Table section totals
3. Confirm a mini game round (game_id = `lucky-wheel`, phase = `complete`) appears only in Mini Jackpot totals
4. Confirm a mini game round with `phase = 'pending'` does not appear in any section
