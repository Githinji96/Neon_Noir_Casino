-- ============================================================
-- Lucky Wheel — 9-tier distribution
--
-- Tiers: No Win, 0.2x, 0.3x, 0.5x, 1x, 2x, *5, 10x, 25x
--
-- Probability distribution (sums to exactly 1.0):
--   No Win → 30.0%  (0x — most frequent loss outcome)
--   0.2x   → 20.0%
--   0.3x   → 16.0%
--   0.5x   → 13.0%
--   1x     → 10.0%
--   2x     →  7.0%
--   *5     →  3.0%  (5x multiplier, labelled "*5")
--   10x    →  0.8%
--   25x    →  0.2%
--
-- Theoretical RTP:
--   RTP = 0.30×0.0 + 0.20×0.2 + 0.16×0.3 + 0.13×0.5 + 0.10×1.0
--         + 0.07×2.0 + 0.03×5.0 + 0.008×10.0 + 0.002×25.0
--       = 0.000 + 0.040 + 0.048 + 0.065 + 0.100
--         + 0.140 + 0.150 + 0.080 + 0.050
--       = 0.673  (67.3% RTP — house edge 32.7%)
--
-- That is a valid house edge for a wheel game. If a higher RTP
-- is desired, reduce No Win probability and raise low multipliers:
--
-- Revised for ~90% RTP:
--   No Win → 10.0%  (0x)
--   0.2x   → 25.0%
--   0.3x   → 22.0%
--   0.5x   → 18.0%
--   1x     → 12.0%
--   2x     →  8.0%
--   *5     →  3.5%
--   10x    →  1.3%
--   25x    →  0.2%
--
-- RTP = 0.10×0 + 0.25×0.2 + 0.22×0.3 + 0.18×0.5 + 0.12×1.0
--       + 0.08×2.0 + 0.035×5.0 + 0.013×10.0 + 0.002×25.0
--     = 0 + 0.050 + 0.066 + 0.090 + 0.120
--       + 0.160 + 0.175 + 0.130 + 0.050
--     = 0.841  (84.1% RTP — house edge 15.9%)
--
-- Final choice: 10% No Win, balanced distribution, ~84% RTP
-- ============================================================

UPDATE public.mini_game_config
SET
  prize_tiers = '[
    {"label": "No Win", "multiplier": 0.0,  "probability": 0.100, "symbol": "❌"},
    {"label": "0.2x",   "multiplier": 0.2,  "probability": 0.250, "symbol": "💫"},
    {"label": "0.3x",   "multiplier": 0.3,  "probability": 0.220, "symbol": "⭐"},
    {"label": "0.5x",   "multiplier": 0.5,  "probability": 0.180, "symbol": "🌟"},
    {"label": "1x",     "multiplier": 1.0,  "probability": 0.120, "symbol": "✨"},
    {"label": "2x",     "multiplier": 2.0,  "probability": 0.080, "symbol": "💎"},
    {"label": "*5",     "multiplier": 5.0,  "probability": 0.035, "symbol": "🔥"},
    {"label": "10x",    "multiplier": 10.0, "probability": 0.013, "symbol": "👑"},
    {"label": "25x",    "multiplier": 25.0, "probability": 0.002, "symbol": "🏆"}
  ]'::jsonb,
  game_specific_rules = '{}'::jsonb,
  theoretical_rtp     = 0.8410,
  updated_at          = now()
WHERE game_id = 'lucky-wheel';

NOTIFY pgrst, 'reload schema';
