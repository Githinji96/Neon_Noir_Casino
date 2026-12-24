/**
 * CasinoPerformanceSummary
 *
 * Overall casino performance summary combining Slot + Live Table + Mini Jackpot
 * category totals into one all-up view.
 *
 * Calculations follow the spec exactly:
 *   TOTAL CASINO WAGERED  = slot + live table + mini jackpot wagered
 *   TOTAL CASINO PAYOUT   = slot + live table + mini jackpot payouts
 *   TOTAL CASINO NGR      = wagered − payouts
 *   OVERALL RTP           = (total payout / total wagered) × 100
 *   OVERALL WIN RATE      = total winning rounds / total settled rounds × 100
 *
 * No cross-category double counting — each category uses a separate table
 * (spins for slots/live-tables; mini_game_rounds for mini games).
 */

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

const KES = (n: number) =>
  'KES ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function SummaryCard({
  label,
  value,
  sub,
  valueClass = 'text-white',
}: {
  label: string;
  value: string;
  sub?: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3">
      <p className="text-white/40 text-[10px] font-orbitron uppercase tracking-widest mb-1">
        {label}
      </p>
      <p className={`font-mono font-bold text-sm ${valueClass}`}>{value}</p>
      {sub && <p className="text-white/25 text-[10px] font-mono mt-0.5">{sub}</p>}
    </div>
  );
}

export default function CasinoPerformanceSummary({
  slots,
  liveTable,
  miniGames,
  loading,
  onRefresh,
}: CasinoPerformanceSummaryProps) {
  const totalWagered = slots.wagered + liveTable.wagered + miniGames.wagered;
  const totalPayouts = slots.payouts + liveTable.payouts + miniGames.payouts;
  const totalNgr     = totalWagered - totalPayouts;
  const totalRounds  = slots.rounds  + liveTable.rounds  + miniGames.rounds;
  const totalWinning = slots.winning + liveTable.winning + miniGames.winning;

  const overallRtp     = totalWagered > 0 ? (totalPayouts / totalWagered * 100) : null;
  const overallWinRate = totalRounds  > 0 ? (totalWinning / totalRounds  * 100) : null;

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <div>
          <h4 className="text-white/60 text-xs uppercase tracking-widest font-orbitron">
            Overall Casino Performance Summary
          </h4>
          <p className="text-white/30 text-[10px] mt-0.5">
            All-time combined — Slots + Live Tables + Mini Jackpot Games
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-[#FACC15] text-xs font-orbitron hover:text-yellow-300 transition-colors disabled:opacity-40"
        >
          ↻ Refresh All
        </button>
      </div>

      <div className="p-5">
        {loading ? (
          <p className="text-white/30 text-xs text-center py-4 animate-pulse">Loading…</p>
        ) : (
          <>
            {/* Category breakdown row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <SummaryCard
                label="Slot Wagered"
                value={KES(slots.wagered)}
                sub={`${slots.rounds.toLocaleString()} rounds`}
              />
              <SummaryCard
                label="Live Table Wagered"
                value={KES(liveTable.wagered)}
                sub={`${liveTable.rounds.toLocaleString()} rounds`}
              />
              <SummaryCard
                label="Mini Jackpot Wagered"
                value={KES(miniGames.wagered)}
                sub={`${miniGames.rounds.toLocaleString()} rounds`}
              />
              <SummaryCard
                label="Total Casino Wagered"
                value={KES(totalWagered)}
                sub={`${totalRounds.toLocaleString()} total rounds`}
                valueClass="text-[#FACC15]"
              />
            </div>

            {/* Financial summary row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <SummaryCard
                label="Total Payouts"
                value={KES(totalPayouts)}
                valueClass="text-[#22C55E]"
              />
              <SummaryCard
                label="Total Casino NGR"
                value={KES(totalNgr)}
                valueClass={totalNgr >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'}
              />
              <SummaryCard
                label="Overall Observed RTP"
                value={overallRtp != null ? `${overallRtp.toFixed(1)}%` : '—'}
                sub="Payout ÷ Wagered"
                valueClass="text-white/80"
              />
              <SummaryCard
                label="Overall Win Rate"
                value={overallWinRate != null ? `${overallWinRate.toFixed(1)}%` : '—'}
                sub={`${totalWinning.toLocaleString()}W / ${(totalRounds - totalWinning).toLocaleString()}L`}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
