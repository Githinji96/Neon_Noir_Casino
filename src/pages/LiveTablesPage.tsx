import { useEffect, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import { usePageMeta } from '../hooks/usePageMeta';
import TableCard from '../components/live/TableCard';
import AuthModal from '../components/AuthModal';
import { useLiveTablesStore } from '../store/liveTablesStore';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import { GAME_CATEGORIES, type GameType, type LiveTable } from '../config/liveTablesData';
import { useTranslation } from '../i18n/useTranslation';

const ParticleBackground = lazy(() => import('../components/ParticleBackground'));

export default function LiveTablesPage() {
  const t = useTranslation();
  usePageMeta(
    'Live Casino Tables — Neon Noir Casino',
    'Play Roulette, Blackjack, and Baccarat with real dealers in real time at Neon Noir Casino.',
  );
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<GameType | 'all'>('all');
  const [alertMsg, setAlertMsg] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  // Remember which table the user was trying to join so we can navigate after login
  const [pendingTable, setPendingTable] = useState<LiveTable | null>(null);

  // Auto-dismiss the insufficient-balance alert after 4s
  useEffect(() => {
    if (!alertMsg) return;
    const t = setTimeout(() => setAlertMsg(''), 4000);
    return () => clearTimeout(t);
  }, [alertMsg]);

  const tables = useLiveTablesStore((s) => s.tables);
  const startPolling = useLiveTablesStore((s) => s.startPolling);
  const { user } = useAuthStore();
  const balance = useGameStore((s) => s.balance);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const stop = startPolling();
    return stop;
  }, []);

  const filtered = activeCategory === 'all'
    ? tables
    : tables.filter((t) => t.gameType === activeCategory);

  const handleJoin = (table: LiveTable) => {
    if (!user) {
      // Remember the table, open sign-in modal
      setPendingTable(table);
      setAuthModalOpen(true);
      return;
    }
    if (balance < table.minBet) {
      setAlertMsg(`${t.error_insufficient_funds} ${t.live_min_bet}: KES ${table.minBet}`);
      return;
    }
    navigate(`/live-tables/${table.id}`, { state: { table } });
  };

  // Called by AuthModal after a successful login
  const handleAuthSuccess = () => {
    setAuthModalOpen(false);
    if (pendingTable) {
      // Re-read balance from store after auth state settles (signIn updates it)
      const currentBalance = useGameStore.getState().balance;
      if (currentBalance < pendingTable.minBet) {
        setAlertMsg(`${t.error_insufficient_funds} ${t.live_min_bet}: KES ${pendingTable.minBet}`);
      } else {
        navigate(`/live-tables/${pendingTable.id}`, { state: { table: pendingTable } });
      }
      setPendingTable(null);
    }
  };

  return (
    <div className="relative bg-black min-h-screen">
      <Suspense fallback={null}><ParticleBackground /></Suspense>
      <Navbar />

      <main className="pb-24 md:pb-10">
        {/* Header */}
        <div className="pt-10 pb-6 px-3 sm:px-6">
          <h1 className="font-orbitron font-bold text-2xl md:text-4xl tracking-widest text-white uppercase"
            style={{ textShadow: '0 0 20px rgba(255,100,100,0.5)' }}>
            {t.live_title}
          </h1>
          <p className="text-gray-400 text-sm mt-2">Play with real dealers in real time</p>

          {/* Live indicator */}
          <div className="flex items-center gap-2 mt-3">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-orbitron tracking-widest">
              {tables.filter((t) => t.status === 'live').length} TABLES LIVE NOW
            </span>
          </div>
        </div>

        {/* Category tabs — contained scroll strip, no negative margins that cause page overflow */}
        <div className="mb-6 overflow-hidden">
          <div
            className="tabs-scroll-strip"
            style={{ overflowX: 'auto', overflowY: 'visible' }}
          >
            <div className="flex gap-2 pb-2" style={{ paddingLeft: '12px', paddingRight: '12px', width: 'max-content' }}>
            {GAME_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                data-testid={`filter-${cat.id}`}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full font-orbitron text-xs tracking-widest transition-all duration-200 ${
                  activeCategory === cat.id
                    ? 'text-black'
                    : 'text-gray-400 hover:text-white border border-white/10 hover:border-white/30'
                }`}
                style={activeCategory === cat.id ? {
                  background: 'linear-gradient(135deg, #ff4466, #aa44ff)',
                  boxShadow: '0 0 16px rgba(255,68,102,0.4)',
                } : {}}
              >
                <span>{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
        </div>

        <div className="px-3 sm:px-6">
          {/* Insufficient balance alert — fixed top toast */}
          <AnimatePresence>
            {alertMsg && (
              <motion.div
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="fixed left-0 right-0 z-[200] flex items-center justify-between gap-3 mx-3 px-4 py-3 rounded-2xl text-sm shadow-2xl"
                style={{
                  top: 'calc(env(safe-area-inset-top, 0px) + 72px)',
                  background: 'rgba(15, 8, 25, 0.97)',
                  border: '1px solid rgba(255,68,68,0.5)',
                  boxShadow: '0 0 24px rgba(255,68,68,0.25)',
                  color: '#ff9999',
                }}
              >
                <span className="font-orbitron text-xs tracking-wide">⚠️ {alertMsg}</span>
                <button
                  onClick={() => setAlertMsg('')}
                  className="text-white/40 hover:text-white text-xl leading-none shrink-0"
                  aria-label={t.close}
                >
                  ×
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Table grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((table) => (
                <motion.div
                  key={table.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <TableCard table={table} onJoin={handleJoin} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <BottomNav />

      {/* Sign-in modal — shown when logged-out user clicks JOIN TABLE */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => { setAuthModalOpen(false); setPendingTable(null); }}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
