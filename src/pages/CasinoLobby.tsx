import { useEffect, useRef, lazy, Suspense } from 'react';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import HeroSection from './HeroSection';
import NewArrivalsSection from './NewArrivalsSection';
import ProgressiveJackpotsSection from './ProgressiveJackpotsSection';
import PopularChoicesSection from './PopularChoicesSection';
import JackpotWinToast from '../components/JackpotWinToast';
import { useJackpotStore } from '../store/jackpotStore';
import { usePageMeta } from '../hooks/usePageMeta';

// ParticleBackground runs a canvas animation loop — decorative only.
// Lazy-loading it means the main thread isn't blocked by canvas setup
// during the critical first paint, improving FCP and LCP.
const ParticleBackground = lazy(() => import('../components/ParticleBackground'));

interface CasinoLobbyProps {
  onNavigateToSlot: (id?: string, title?: string, jackpotMode?: boolean) => void;
}

export default function CasinoLobby({ onNavigateToSlot }: CasinoLobbyProps) {
  usePageMeta(
    'Neon Noir Casino — Cyberpunk iGaming Experience',
    'Play progressive jackpots, live dealer tables, and cyberpunk slots. Join Neon Noir Casino today.',
  );
  const subscribeToWinBroadcasts = useJackpotStore((s) => s.subscribeToWinBroadcasts);
  // ref points at the PopularChoicesSection DOM node
  const popularRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeToWinBroadcasts();
    return unsubscribe;
  }, [subscribeToWinBroadcasts]);

  function handleSeeAll() {
    if (!popularRef.current) return;
    // Offset for the sticky navbar (~48px)
    const top = popularRef.current.getBoundingClientRect().top + window.scrollY - 56;
    window.scrollTo({ top, behavior: 'smooth' });
    // Trigger the brief heading glow on arrival
    setTimeout(() => {
      (popularRef as unknown as React.MutableRefObject<{ highlight?: () => void }>)
        .current?.highlight?.();
    }, 600);
  }

  return (
    <div className="relative bg-black min-h-screen">
      <Suspense fallback={null}>
        <ParticleBackground />
      </Suspense>
      <Navbar />
      <JackpotWinToast />

      <main className="bg-gradient-to-b from-casino-dark to-black pb-24 md:pb-0">
        <HeroSection onPlayNow={() => onNavigateToSlot('mega-moolah-noir', 'Mega Moolah Noir', true)} />

        <NewArrivalsSection onGameClick={onNavigateToSlot} onSeeAll={handleSeeAll} />
        <PopularChoicesSection onGameClick={onNavigateToSlot} sectionRef={popularRef} />

        <ProgressiveJackpotsSection onSpinNow={(id, title) => onNavigateToSlot(id, title, true)} />
      </main>

      <BottomNav />
    </div>
  );
}
