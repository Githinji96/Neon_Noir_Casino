-- ============================================================
-- Casino Game Performance Analytics RPCs
--
-- Implements all-time per-game performance reporting for:
--   1. Slot Games  — queries spins table by slot game_id
--   2. Live Table Games — queries spins table by live-table game_id
--
-- Mini Jackpot Games already have get_mini_game_rtp_report
-- (20261028100000_fix_mini_game_rtp.sql) — not duplicated here.
--
-- Architecture mirrors get_mini_game_rtp_report:
--   • SECURITY DEFINER + SET search_path = public
--   • Admin-role gated (super_admin / finance_admin / game_manager)
--   • LEFT JOIN against a game-registry CTE so zero-activity games
--     always appear (no game is silently dropped from the report)
--   • Counts settled rounds only (spins has no pending concept —
--     every row is a settled spin)
--   • winning_rounds = payout > 0 (non-zero payout = player won something)
--   • theoretical_rtp supplied from the registry inside the SQL;
--     it matches GAME_LISTINGS.rtp in src/config/mockData.ts exactly
--
-- Live-table data: live-table rounds are written into the spins
-- table directly by the LiveTableRoom component (GGR tracking insert),
-- using `live_<gameType>` (e.g. 'live_blackjack') as the game_id —
-- NOT the table id.  apply_spin_result only reconciles the balance and
-- takes no game_id parameter, so it is not the spins writer.  The
-- live-table registry therefore keys aggregate rows on the stored
-- live_<type> ids and keeps the 12 INITIAL_TABLES rows (bj-1 … pk-3)
-- for per-table display; both id forms are included in the aggregation
-- filter so per-table rows light up if table ids are ever recorded.
--
-- Safe to re-run: CREATE OR REPLACE on all functions.
-- ============================================================


-- ════════════════════════════════════════════════════════════
-- 1. get_slot_performance_report
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.get_slot_performance_report()
RETURNS TABLE (
  game_id              text,
  game_name            text,
  theoretical_rtp_pct  numeric,   -- configured RTP from registry (%)
  theoretical_house_edge numeric, -- 100 - theoretical_rtp_pct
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
DECLARE
  v_role text;
BEGIN
  v_role := public.get_my_admin_role();
  IF v_role NOT IN ('super_admin', 'finance_admin', 'game_manager') THEN
    RAISE EXCEPTION 'Insufficient privileges: super_admin, finance_admin or game_manager required';
  END IF;

  RETURN QUERY
  WITH slot_registry (game_id, game_name, theoretical_rtp_pct) AS (
    VALUES
      -- IDs match GAME_LISTINGS ids in src/config/mockData.ts
      -- RTP values match the rtp field in GAME_LISTINGS exactly
      ('mega-moolah-noir'  ::text, 'Mega Moolah Noir'  ::text, 96.5::numeric),
      ('cyber-strike-777'  ::text, 'Cyber Strike 777'  ::text, 96.5::numeric),
      ('neon-jungle-fruits'::text, 'Neon Jungle Fruits'::text, 95.2::numeric),
      ('dark-matter-reels' ::text, 'Dark Matter Reels' ::text, 97.0::numeric),
      ('quantum-vault'     ::text, 'Quantum Vault'     ::text, 94.8::numeric),
      ('neon-samurai'      ::text, 'Neon Samurai'      ::text, 96.1::numeric),
      ('electric-storm'    ::text, 'Electric Storm'    ::text, 95.7::numeric),
      ('crystal-grid'      ::text, 'Crystal Grid'      ::text, 95.0::numeric),
      ('solar-flare'       ::text, 'Solar Flare'       ::text, 96.0::numeric),
      ('midnight-heist'    ::text, 'Midnight Heist'    ::text, 94.5::numeric),
      ('ocean-depths'      ::text, 'Ocean Depths'      ::text, 95.8::numeric),
      ('dragon-forge'      ::text, 'Dragon Forge'      ::text, 96.2::numeric)
  ),
  spin_agg AS (
    -- Aggregate spins — exclude mini-game and live-table ids to keep categories clean
    -- (live table ids are bj-*, rl-*, bc-*, pk-* ; mini games are text names)
    SELECT
      s.game_id,
      COUNT(*)::bigint                                AS total_rounds,
      COALESCE(SUM(s.bet),    0)::numeric             AS total_wagered,
      COALESCE(SUM(s.payout), 0)::numeric             AS total_payouts,
      COUNT(*) FILTER (WHERE s.payout > 0)::bigint    AS winning_rounds,
      COUNT(*) FILTER (WHERE s.payout = 0)::bigint    AS losing_rounds
    FROM public.spins s
    WHERE s.game_id IN (
      'mega-moolah-noir', 'cyber-strike-777', 'neon-jungle-fruits',
      'dark-matter-reels', 'quantum-vault', 'neon-samurai',
      'electric-storm', 'crystal-grid', 'solar-flare',
      'midnight-heist', 'ocean-depths', 'dragon-forge'
    )
    GROUP BY s.game_id
  )
  SELECT
    r.game_id,
    r.game_name,
    r.theoretical_rtp_pct,
    ROUND(100.0 - r.theoretical_rtp_pct, 2)                      AS theoretical_house_edge,
    COALESCE(a.total_rounds,   0)                                 AS total_rounds,
    COALESCE(a.total_wagered,  0)                                 AS total_wagered,
    COALESCE(a.total_payouts,  0)                                 AS total_payouts,
    COALESCE(a.total_wagered - a.total_payouts, 0)                AS ngr,
    CASE
      WHEN COALESCE(a.total_wagered, 0) = 0 THEN NULL
      ELSE ROUND(a.total_payouts / a.total_wagered * 100.0, 2)
    END                                                           AS observed_rtp_pct,
    COALESCE(a.winning_rounds, 0)                                 AS winning_rounds,
    COALESCE(a.losing_rounds,  0)                                 AS losing_rounds
  FROM slot_registry r
  LEFT JOIN spin_agg a ON a.game_id = r.game_id
  ORDER BY r.game_name;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_slot_performance_report() FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION public.get_slot_performance_report() TO authenticated;


-- ════════════════════════════════════════════════════════════
-- 2. get_live_table_performance_report
-- ════════════════════════════════════════════════════════════
-- Live-table rounds are recorded in the spins table using the
-- per-type id `live_blackjack` / `live_roulette` / `live_baccarat` /
-- `live_poker` (see LiveTableRoom.tsx GGR-tracking insert and the
-- live-game filter options in BetHistoryPage.tsx).  Table ids
-- (bj-1 … pk-3) from INITIAL_TABLES in liveTablesData.ts are kept as
-- registry rows for per-table display and are matched too, in case
-- per-table ids are recorded in the future.
-- Theoretical RTP is derived from standard house-edge per game type:
--   Blackjack 99.5% (0.5% house edge — standard rules)
--   Roulette  97.3% (European single-zero)
--   Baccarat  98.9% (Banker bet)
--   Poker     97.3% (Casino Hold'em approx)
-- Table ids and names come from INITIAL_TABLES in liveTablesData.ts;
-- the four live_<type> aggregate rows carry the rounds actually stored.
-- ════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.get_live_table_performance_report()
RETURNS TABLE (
  game_id              text,
  game_name            text,
  game_type            text,
  theoretical_rtp_pct  numeric,
  theoretical_house_edge numeric,
  total_rounds         bigint,
  total_wagered        numeric,
  total_payouts        numeric,
  ngr                  numeric,
  observed_rtp_pct     numeric,
  winning_rounds       bigint,
  losing_rounds        bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
VOLATILE
SET search_path = public
AS $$
DECLARE
  v_role text;
BEGIN
  v_role := public.get_my_admin_role();
  IF v_role NOT IN ('super_admin', 'finance_admin', 'game_manager') THEN
    RAISE EXCEPTION 'Insufficient privileges: super_admin, finance_admin or game_manager required';
  END IF;

  RETURN QUERY
  WITH table_registry (game_id, game_name, game_type, theoretical_rtp_pct) AS (
    VALUES
      -- Blackjack (99.5% RTP — standard multi-deck rules)
      ('bj-1'::text, 'Neon Blackjack VIP'    ::text, 'blackjack'::text, 99.5::numeric),
      ('bj-2'::text, 'Classic Blackjack'      ::text, 'blackjack'::text, 99.5::numeric),
      ('bj-3'::text, 'Speed Blackjack'        ::text, 'blackjack'::text, 99.5::numeric),
      -- Roulette (97.3% RTP — European single-zero)
      ('rl-1'::text, 'Lightning Roulette'     ::text, 'roulette' ::text, 97.3::numeric),
      ('rl-2'::text, 'European Roulette'      ::text, 'roulette' ::text, 97.3::numeric),
      ('rl-3'::text, 'Neon Roulette'          ::text, 'roulette' ::text, 97.3::numeric),
      -- Baccarat (98.9% RTP — Banker bet)
      ('bc-1'::text, 'Baccarat Noir'          ::text, 'baccarat' ::text, 98.9::numeric),
      ('bc-2'::text, 'Speed Baccarat'         ::text, 'baccarat' ::text, 98.9::numeric),
      ('bc-3'::text, 'Mini Baccarat'          ::text, 'baccarat' ::text, 98.9::numeric),
      -- Poker (97.3% RTP — Casino Hold'em approximation)
      ('pk-1'::text, 'Texas Hold''em VIP'     ::text, 'poker'    ::text, 97.3::numeric),
      ('pk-2'::text, 'Casino Hold''em'        ::text, 'poker'    ::text, 97.3::numeric),
      ('pk-3'::text, 'Three Card Poker'       ::text, 'poker'    ::text, 97.3::numeric),
      -- Aggregate rows keyed on the ids ACTUALLY stored in spins for
      -- live-table rounds (LiveTableRoom writes live_<gameType>).
      -- Without these rows every live-table round would be missing from
      -- the report and from the casino-wide summary totals.
      ('live_blackjack'::text, 'Live Blackjack (all tables)' ::text, 'blackjack'::text, 99.5::numeric),
      ('live_roulette' ::text, 'Live Roulette (all tables)'  ::text, 'roulette' ::text, 97.3::numeric),
      ('live_baccarat' ::text, 'Live Baccarat (all tables)'  ::text, 'baccarat' ::text, 98.9::numeric),
      ('live_poker'    ::text, 'Live Poker (all tables)'     ::text, 'poker'    ::text, 97.3::numeric)
  ),
  spin_agg AS (
    SELECT
      s.game_id,
      COUNT(*)::bigint                             AS total_rounds,
      COALESCE(SUM(s.bet),    0)::numeric          AS total_wagered,
      COALESCE(SUM(s.payout), 0)::numeric          AS total_payouts,
      COUNT(*) FILTER (WHERE s.payout > 0)::bigint AS winning_rounds,
      COUNT(*) FILTER (WHERE s.payout = 0)::bigint AS losing_rounds
    FROM public.spins s
    WHERE s.game_id IN (
      -- Table ids from INITIAL_TABLES (per-table rows)
      'bj-1', 'bj-2', 'bj-3',
      'rl-1', 'rl-2', 'rl-3',
      'bc-1', 'bc-2', 'bc-3',
      'pk-1', 'pk-2', 'pk-3',
      -- Ids actually written by LiveTableRoom for live-table rounds
      'live_blackjack', 'live_roulette', 'live_baccarat', 'live_poker'
    )
    GROUP BY s.game_id
  )
  SELECT
    r.game_id,
    r.game_name,
    r.game_type,
    r.theoretical_rtp_pct,
    ROUND(100.0 - r.theoretical_rtp_pct, 2)                       AS theoretical_house_edge,
    COALESCE(a.total_rounds,  0)                                   AS total_rounds,
    COALESCE(a.total_wagered, 0)                                   AS total_wagered,
    COALESCE(a.total_payouts, 0)                                   AS total_payouts,
    COALESCE(a.total_wagered - a.total_payouts, 0)                 AS ngr,
    CASE
      WHEN COALESCE(a.total_wagered, 0) = 0 THEN NULL
      ELSE ROUND(a.total_payouts / a.total_wagered * 100.0, 2)
    END                                                            AS observed_rtp_pct,
    COALESCE(a.winning_rounds, 0)                                  AS winning_rounds,
    COALESCE(a.losing_rounds,  0)                                  AS losing_rounds
  FROM table_registry r
  LEFT JOIN spin_agg a ON a.game_id = r.game_id
  -- Required display order: blackjack first, then roulette,
  -- then baccarat, then poker.  A plain ORDER BY r.game_type would
  -- sort alphabetically (baccarat, blackjack, poker, roulette), so an
  -- explicit CASE-based type sort key is used instead.
  ORDER BY
    CASE r.game_type
      WHEN 'blackjack' THEN 1
      WHEN 'roulette'  THEN 2
      WHEN 'baccarat'  THEN 3
      WHEN 'poker'     THEN 4
      ELSE                   5
    END,
    r.game_name;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_live_table_performance_report() FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION public.get_live_table_performance_report() TO authenticated;


-- ════════════════════════════════════════════════════════════
-- Performance indexes (idempotent)
-- ════════════════════════════════════════════════════════════
-- game_id-only index for the category-filter WHERE IN clauses above.
-- idx_spins_game_created already exists in performance_indexes.sql;
-- this narrower game_id-only index helps the GROUP BY aggregation.
CREATE INDEX IF NOT EXISTS idx_spins_game_id
  ON public.spins (game_id);

NOTIFY pgrst, 'reload schema';
