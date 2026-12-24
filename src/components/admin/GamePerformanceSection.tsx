/**
 * GamePerformanceSection
 *
 * Reusable performance table used for Slot Games, Live Table Games, and
 * Mini Jackpot Games in the admin Games page.
 *
 * Visual design and column structure exactly match the existing
 * "Mini Game Performance" table in GamesPage.tsx.
 */
import LoadingSkeleton from './LoadingSkeleton';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PerformanceRow {
  /** Unique identifier for keying rows */
  game_id: string;
  /** Display name shown in the GAME column */
  game_name: string;
  /** Optional sub-label shown beneath game_name (e.g. game type) */
  game_type?: string;
  /** Configured theoretical RTP in % (e.g. 96.5). NULL = not configured. */
  theoretical_rtp_pct: number | null;
  /** Theoretical house edge in % (100 − theoretical_rtp_pct). NULL if theoretical_rtp_pct is null. */
  theoretical_house_edge: number | null;
  total_rounds: number;
  total_wagered: number;
  total_payouts: number;
  ngr: number;
  /** Observed RTP in %. NULL when total_rounds === 0. */
  observed_rtp_pct: number | null;
  winning_rounds: number;
  losing_rounds: number;
}

interface GamePerformanceSectionProps {
  /** Section header label (e.g. "SLOT GAME PERFORMANCE") */
  title: string;
  /** Subtitle line beneath the title */
  subtitle: string;
  /** Row data returned from the RPC */
  rows: PerformanceRow[];
  loading: boolean;
  error: string | null;
  /** Called when the user clicks Refresh */
  onRefresh: () => void;
  /** Label for the category summary footer row (e.g. "ALL SLOT GAMES") */
  summaryLabel: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const KES = (n: number) =>
  'KES ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─── Component ────────────────────────────────────────────────────────────────

export default function GamePerformanceSection({
  title,
  subtitle,
  rows,
  loading,
  error,
  onRefresh,
  summaryLabel,
}: GamePerformanceSectionProps) {
  // ── Category totals (portfolio aggregation) ────────────────────────────────
  const totals = rows.reduce(
    (acc, r) => ({
      rounds:          acc.rounds  + r.total_rounds,
      wagered:         acc.wagered + r.total_wagered,
      payouts:         acc.payouts + r.total_payouts,
      ngr:             acc.ngr     + r.ngr,
      winning_rounds:  acc.winning_rounds + r.winning_rounds,
      // Weighted RTP numerator: used only when every row has a theoretical_rtp
      wRtpNum:         acc.wRtpNum +
        (r.theoretical_rtp_pct != null ? r.total_wagered * r.theoretical_rtp_pct : 0),
      hasAllTheoretical: acc.hasAllTheoretical && r.theoretical_rtp_pct != null,
    }),
    {
      rounds: 0, wagered: 0, payouts: 0, ngr: 0, winning_rounds: 0,
      wRtpNum: 0, hasAllTheoretical: true,
    }
  );

  const portfolioObsRtp = totals.wagered > 0
    ? (totals.payouts / totals.wagered * 100)
    : null;

  const portfolioWinRate = totals.rounds > 0
    ? (totals.winning_rounds / totals.rounds * 100)
    : null;

  const weightedTheoRtp = totals.hasAllTheoretical && totals.wagered > 0
    ? (totals.wRtpNum / totals.wagered)
    : null;

  // Rows are rendered exactly as given — the RPCs return them pre-ordered
  // (slots by game_name, live tables by game_type then game_name).

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">

      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <div>
          <h4 className="text-white/60 text-xs uppercase tracking-widest font-orbitron">
            {title}
          </h4>
          <p className="text-white/30 text-[10px] mt-0.5">{subtitle}</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-[#FACC15] text-xs font-orbitron hover:text-yellow-300 transition-colors disabled:opacity-40"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Body */}
      {loading ? (
        <div className="p-6">
          <LoadingSkeleton rows={6} />
        </div>
      ) : error ? (
        <div className="p-6 text-center text-red-400 text-xs font-orbitron">{error}</div>
      ) : rows.length === 0 ? (
        <div className="p-8 text-center text-white/30 font-orbitron text-sm tracking-widest">
          No data available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                {['Game', 'Rounds', 'Total Wagered', 'Total Payout', 'NGR', 'Theoretical RTP', 'Observed RTP', 'Win Rate'].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs uppercase tracking-widest text-white/50 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => {
                const winRate = row.total_rounds > 0
                  ? ((row.winning_rounds / row.total_rounds) * 100).toFixed(1)
                  : null;

                const rtpDiff = row.observed_rtp_pct != null && row.theoretical_rtp_pct != null
                  ? row.observed_rtp_pct - row.theoretical_rtp_pct
                  : null;

                return (
                  <tr
                    key={row.game_id}
                    className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                  >
                    {/* GAME */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-white">{row.game_name}</span>
                      {row.game_type && (
                        <span className="block text-white/35 text-[10px] font-orbitron uppercase tracking-wider mt-0.5">
                          {row.game_type}
                        </span>
                      )}
                    </td>

                    {/* ROUNDS */}
                    <td className="px-4 py-3 font-mono text-white/70">
                      {row.total_rounds.toLocaleString()}
                    </td>

                    {/* TOTAL WAGERED */}
                    <td className="px-4 py-3 font-mono text-white/80">
                      {KES(row.total_wagered)}
                    </td>

                    {/* TOTAL PAYOUT */}
                    <td className="px-4 py-3 font-mono text-[#22C55E]">
                      {KES(row.total_payouts)}
                    </td>

                    {/* NGR */}
                    <td className="px-4 py-3">
                      <span className={`font-mono font-bold ${row.ngr >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'}`}>
                        {KES(row.ngr)}
                      </span>
                    </td>

                    {/* THEORETICAL RTP */}
                    <td className="px-4 py-3 font-mono text-white/60">
                      {row.theoretical_rtp_pct != null ? (
                        <>
                          {row.theoretical_rtp_pct.toFixed(1)}%
                          <span className="text-white/30 text-[10px] ml-1">
                            ({(row.theoretical_house_edge != null
                              ? row.theoretical_house_edge
                              : 100 - row.theoretical_rtp_pct
                            ).toFixed(1)}% edge)
                          </span>
                        </>
                      ) : (
                        <span className="text-white/25">—</span>
                      )}
                    </td>

                    {/* OBSERVED RTP */}
                    <td className="px-4 py-3">
                      {row.total_rounds === 0 || row.observed_rtp_pct == null ? (
                        <span className="text-white/25 font-mono text-xs">—</span>
                      ) : (
                        <span
                          className={`font-mono font-bold ${
                            rtpDiff !== null && Math.abs(rtpDiff) > 5
                              ? rtpDiff > 0
                                ? 'text-[#EF4444]'   // casino losing more than expected
                                : 'text-[#22C55E]'   // casino keeping more than expected
                              : 'text-white/80'
                          }`}
                        >
                          {row.observed_rtp_pct.toFixed(1)}%
                          {rtpDiff !== null && (
                            <span className="text-[10px] ml-1 text-white/40">
                              ({rtpDiff >= 0 ? '+' : '−'}{Math.abs(rtpDiff).toFixed(1)} pp)
                            </span>
                          )}
                        </span>
                      )}
                    </td>

                    {/* WIN RATE */}
                    <td className="px-4 py-3 font-mono text-white/60">
                      {winRate != null ? `${winRate}%` : '—'}
                      {row.total_rounds > 0 && (
                        <span className="text-white/30 text-[10px] ml-1">
                          ({row.winning_rounds}W/{row.losing_rounds}L)
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Category summary footer — portfolio aggregation, never averages */}
            {rows.length > 0 && (
              <tfoot>
                <tr className="border-t border-white/20 bg-white/[0.06]">
                  <td className="px-4 py-3 text-white/50 text-xs font-orbitron uppercase tracking-wider whitespace-nowrap">
                    {summaryLabel}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-white">
                    {totals.rounds.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-white">
                    {KES(totals.wagered)}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#22C55E]">
                    {KES(totals.payouts)}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold">
                    <span className={totals.ngr >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'}>
                      {KES(totals.ngr)}
                    </span>
                  </td>
                  {/* Weighted theoretical RTP — "—" if any game lacks config */}
                  <td className="px-4 py-3 font-mono font-bold text-white/80">
                    {weightedTheoRtp != null ? (
                      <>
                        {weightedTheoRtp.toFixed(1)}%
                        <span className="text-white/30 text-[10px] ml-1">(weighted)</span>
                      </>
                    ) : (
                      <span className="text-white/25">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-white/80">
                    {portfolioObsRtp != null ? `${portfolioObsRtp.toFixed(1)}%` : '—'}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-white/80">
                    {portfolioWinRate != null ? `${portfolioWinRate.toFixed(1)}%` : '—'}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
}
