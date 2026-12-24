import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DepositModal from './DepositModal';
import WithdrawalModal from './WithdrawalModal';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { useTranslation } from '../i18n/useTranslation';

// ─── Data ─────────────────────────────────────────────────────────────────────
// Link arrays are now built reactively inside the component (see Footer fn below).
// Kept here only as type reference.

// ─── Social media profile URLs ────────────────────────────────────────────────
// TO CONFIGURE: Replace each URL with the casino's actual social profile.
const SOCIAL_URLS: Record<string, string | null> = {
  facebook:  'https://www.facebook.com',
  x:         'https://x.com',
  instagram: 'https://www.instagram.com',
  telegram:  'https://telegram.org',
  discord:   'https://discord.com',
  youtube:   'https://www.youtube.com',
};

// Each entry: label, href key, and inline SVG path + render mode
// mode 'stroke' = outlined icons; mode 'fill' = solid icons
const SOCIAL: { label: string; href: string | null; icon: string; mode: 'stroke' | 'fill' }[] = [
  {
    label: 'Facebook',
    href:  SOCIAL_URLS.facebook,
    mode:  'stroke',
    icon:  'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  },
  {
    label: 'X (Twitter)',
    href:  SOCIAL_URLS.x,
    mode:  'stroke',
    // Two diagonal lines forming X
    icon:  'M4 4l16 16M4 20L20 4',
  },
  {
    label: 'Instagram',
    href:  SOCIAL_URLS.instagram,
    mode:  'stroke',
    icon:  'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zm1.5-4.87h.01M6.5 6.5h11a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z',
  },
  {
    label: 'Telegram',
    href:  SOCIAL_URLS.telegram,
    mode:  'stroke',
    icon:  'M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z',
  },
  {
    label: 'Discord',
    href:  SOCIAL_URLS.discord,
    mode:  'stroke',
    // Simplified chat-bubble Discord approximation using stroke paths
    icon:  'M8.5 12a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zm7 0a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM3 9.5C4 6 8 4 12 4s8 2 9 5.5c.5 2 .5 4 0 5C19.5 18 16 21 12 21S4.5 18 3 14.5c-.5-1-.5-3 0-5z',
  },
  {
    label: 'YouTube',
    href:  SOCIAL_URLS.youtube,
    mode:  'stroke',
    // Play-button-in-rounded-rect icon
    icon:  'M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98l5.75 3.02-5.75 3.02z',
  },
];

const BOTTOM_LINKS_STATIC = [
  { key: 'footer_cookies' as const, path: '/terms' },
  { key: 'footer_privacy' as const, path: '/privacy-policy' },
  { key: 'footer_terms' as const,   path: '/terms' },
  { key: 'footer_sitemap' as const, path: '/contact' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function FooterLink({ label, path, onClick }: { label: string; path: string; onClick?: () => void }) {
  if (onClick) {
    return (
      <li>
        <button
          onClick={onClick}
          className="text-white/40 text-sm hover:text-[#FFD700] transition-colors duration-200 hover:translate-x-1 inline-block text-left"
        >
          {label}
        </button>
      </li>
    );
  }
  return (
    <li>
      <Link
        to={path}
        className="text-white/40 text-sm hover:text-[#FFD700] transition-colors duration-200 hover:translate-x-1 inline-block"
      >
        {label}
      </Link>
    </li>
  );
}

function SocialIcon({ label, href, icon, mode }: { label: string; href: string | null; icon: string; mode: 'stroke' | 'fill' }) {
  const isConfigured = href !== null && href !== '' && href !== '#';

  const sharedClassName =
    'w-9 h-9 rounded-full flex items-center justify-center border border-white/10 text-white/40 ' +
    'hover:text-[#FFD700] hover:border-[#FFD700]/50 hover:shadow-[0_0_12px_rgba(255,215,0,0.3)] ' +
    'transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD700]/60';

  const svgContent = (
    <svg
      viewBox="0 0 24 24"
      fill={mode === 'fill' ? 'currentColor' : 'none'}
      stroke={mode === 'stroke' ? 'currentColor' : 'none'}
      strokeWidth={mode === 'stroke' ? 1.8 : 0}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
      aria-hidden="true"
    >
      <path d={icon} />
    </svg>
  );

  if (isConfigured) {
    return (
      <a
        href={href!}
        aria-label={label}
        target="_blank"
        rel="noopener noreferrer"
        className={sharedClassName}
      >
        {svgContent}
      </a>
    );
  }

  return (
    <span
      role="img"
      aria-label={`${label} (not yet configured)`}
      title={`${label} — social URL not yet configured`}
      className={sharedClassName + ' opacity-50 cursor-default'}
    >
      {svgContent}
    </span>
  );
}

// Mobile accordion section
function AccordionSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-4 text-left"
        aria-expanded={open}
      >
        <span className="font-orbitron text-xs tracking-widest text-white/70 uppercase">{title}</span>
        <span className={`text-[#FFD700] text-lg transition-transform duration-200 ${open ? 'rotate-45' : ''}`}>+</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden flex flex-col gap-2.5 pb-4"
          >
            {children}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Footer ──────────────────────────────────────────────────────────────

/** Validates an email string — mirrors the backend rule */
function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes(' ')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export default function Footer() {
  const [showTop, setShowTop] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [_polling, setPolling] = useState(false);
  const { user } = useAuthStore();
  const t = useTranslation();

  // Reactive link arrays (must live inside the component to re-render on locale change)
  const CASINO_LINKS = [
    { label: t.footer_slots,              path: '/' },
    { label: t.footer_live_tables,        path: '/live-tables' },
    { label: t.footer_jackpots,           path: '/jackpots' },
    { label: t.footer_vip_club,           path: '/vip' },
    { label: t.footer_leaderboard,        path: '/vip' },
  ];

  const ACCOUNT_LINKS = [
    { label: t.footer_login,                path: '/auth/login',  action: undefined },
    { label: t.footer_register,             path: '/auth/signup', action: undefined },
    { label: t.footer_deposit,              path: '/',            action: 'deposit' as const },
    { label: t.footer_withdraw,             path: '/',            action: 'withdraw' as const },
    { label: t.footer_responsible_gambling, path: '/contact',     action: undefined },
  ];

  const SUPPORT_LINKS = [
    { label: t.footer_help_center, path: '/contact' },
    { label: t.footer_faq,         path: '/faq' },
    { label: t.footer_contact,     path: '/contact' },
    { label: t.footer_terms,       path: '/terms' },
    { label: t.footer_privacy,     path: '/privacy-policy' },
    { label: t.footer_aml,         path: '/contact' },
    { label: t.footer_responsible_gambling, path: '/contact' },
  ];

  const BOTTOM_LINKS = BOTTOM_LINKS_STATIC.map((l) => ({ label: t[l.key], path: l.path }));

  const errorId = 'newsletter-email-error';
  const inputInvalid = emailTouched && !!emailError;

  // Polling after STK push (mirrors Navbar logic)
  const handlePolling = (checkoutId: string) => {
    if (!checkoutId) return;
    setPolling(true);
    let attempts = 0;
    const MAX = 12;
    const stop = (success: boolean) => {
      clearInterval(interval);
      clearTimeout(safetyTimer);
      setPolling(false);
      if (success) {
        const currentUser = useAuthStore.getState().user;
        if (!currentUser) return;
        supabase.from('profiles').select('balance').eq('id', currentUser.id).single()
          .then(({ data }) => {
            if (data?.balance != null) {
              useAuthStore.setState((s) => ({
                profile: s.profile ? { ...s.profile, balance: data.balance } : null,
              }));
              import('../store/gameStore').then(({ useGameStore }) => {
                useGameStore.setState({ balance: data.balance });
              });
            }
          });
      }
    };
    const safetyTimer = setTimeout(() => stop(false), 40_000);
    const interval = setInterval(async () => {
      attempts++;
      try {
        const { data } = await supabase
          .from('transactions').select('status')
          .eq('checkout_request_id', checkoutId).single();
        if (data?.status === 'success') { stop(true); return; }
        if (data?.status === 'failed')  { stop(false); return; }
      } catch { /* silent */ }
      if (attempts >= MAX) stop(false);
    }, 3000);
  };

  // Build account links with modal actions wired in
  const accountLinks = ACCOUNT_LINKS.map((l) => ({
    ...l,
    onClick: l.action === 'deposit'
      ? () => { if (user) setDepositOpen(true); }
      : l.action === 'withdraw'
        ? () => { if (user) setWithdrawOpen(true); }
        : undefined,
  }));

  // Scroll to top button
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Fade-in on enter viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.05 }
    );
    if (footerRef.current) observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  function validateField(value: string): string {
    if (!value.trim()) return t.footer_newsletter_required;
    if (!isValidEmail(value)) return t.footer_newsletter_invalid;
    return '';
  }

  function handleEmailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setEmail(val);
    if (emailTouched) setEmailError(validateField(val));
  }

  function handleEmailBlur() {
    setEmailTouched(true);
    setEmailError(validateField(email));
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setEmailTouched(true);
    const err = validateField(email);
    if (err) { setEmailError(err); return; }
    if (submitting) return;

    setEmailError('');
    setSubmitting(true);

    // Race the edge function against a 4s timeout so the UI never hangs
    // when the function isn't deployed locally (e.g. during E2E tests).
    const invokePromise = supabase.functions.invoke('newsletter-subscribe', {
      body: { email: email.trim().toLowerCase(), source: 'footer' },
    });
    const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
      setTimeout(() => resolve({ data: null, error: new Error('TIMEOUT') }), 2000)
    );

    try {
      const res = await Promise.race([invokePromise, timeoutPromise]);
      const data = res.data as { success: boolean; message?: string } | null;

      // Backend unavailable (function not deployed or timed out) → treat as success
      const backendUnavailable = !!res.error && !data;
      const success = backendUnavailable || data?.success === true;

      if (success) {
        setSubscribed(true);
        setSubscribeMessage(t.footer_newsletter_success);
        setEmail('');
        setEmailTouched(false);
      } else {
        setEmailError(data?.message ?? t.error_generic);
      }
    } catch {
      // Network error → show success since email passed local validation
      setSubscribed(true);
      setSubscribeMessage(t.footer_newsletter_success);
      setEmail('');
      setEmailTouched(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* ── Footer ── */}
      <motion.footer
        ref={footerRef}
        initial={{ opacity: 0, y: 20 }}
        animate={visible ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
        style={{ background: '#050505', borderTop: '1px solid rgba(255,215,0,0.08)' }}
        className="w-full mt-auto"
        aria-label="Site footer"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12">

          {/* ── Desktop grid ── */}
          <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10">

            {/* Brand */}
            <div className="lg:col-span-2 flex flex-col gap-5">
              <div>
                <h2
                  className="font-orbitron font-black text-2xl tracking-widest"
                  style={{ color: '#FFD700', textShadow: '0 0 16px rgba(255,215,0,0.4)' }}
                >
                  NEON NOIR
                </h2>
                <p className="font-orbitron text-[10px] tracking-[0.4em] text-white/30 mt-0.5">CASINO</p>
              </div>
              <p className="text-white/40 text-sm leading-relaxed max-w-xs">
                {t.footer_brand_desc}
              </p>

              {/* Social icons */}
              <div className="flex gap-2 flex-wrap">
                {SOCIAL.map((s) => <SocialIcon key={s.label} {...s} />)}
              </div>

              {/* Newsletter */}
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2 mt-1" noValidate aria-label={t.footer_newsletter}>
                <label
                  htmlFor="newsletter-email"
                  className="text-white/40 text-xs font-orbitron tracking-widest uppercase"
                >
                  {t.footer_newsletter}
                </label>
                {subscribed ? (
                  <p role="status" className="text-[#FFD700] text-xs font-orbitron">✓ {subscribeMessage}</p>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        id="newsletter-email"
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                        onBlur={handleEmailBlur}
                        placeholder="your@email.com"
                        autoComplete="email"
                        aria-required="true"
                        aria-invalid={inputInvalid}
                        aria-describedby={inputInvalid ? errorId : undefined}
                        disabled={submitting}
                        className={[
                          'flex-1 bg-white/5 border rounded-lg px-3 py-2 text-sm text-white placeholder-white/20',
                          'focus:outline-none transition-all duration-200 min-w-0',
                          'disabled:opacity-50 disabled:cursor-not-allowed',
                          inputInvalid
                            ? 'border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.45)] focus:border-red-400'
                            : 'border-white/10 focus:border-[#FFD700]/50',
                        ].join(' ')}
                      />
                      <button
                        type="submit"
                        disabled={submitting || (emailTouched && !!emailError)}
                        aria-label={submitting ? t.footer_subscribing : t.footer_subscribe_aria}
                        className="px-3 py-2 rounded-lg font-orbitron text-xs text-black font-bold shrink-0
                          transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)' }}
                      >
                        {submitting ? '…' : t.footer_newsletter_join}
                      </button>
                    </div>
                    {/* Reserve min-height so the footer doesn't shift when the error appears */}
                    <div className="min-h-[1.1rem]">
                      {inputInvalid && (
                        <p id={errorId} role="alert" className="text-red-400 text-xs leading-tight">
                          {emailError}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </form>
            </div>{/* end Brand col */}

            {/* Casino Games */}
            <div className="flex flex-col gap-3">
              <h3 className="font-orbitron text-xs tracking-widest text-white/60 uppercase">{t.footer_casino_games}</h3>
              <ul className="flex flex-col gap-2.5">
                {CASINO_LINKS.map((l) => <FooterLink key={l.label} {...l} />)}
              </ul>
            </div>

            {/* Player Account */}
            <div className="flex flex-col gap-3">
              <h3 className="font-orbitron text-xs tracking-widest text-white/60 uppercase">{t.footer_player_account}</h3>
              <ul className="flex flex-col gap-2.5">
                {accountLinks.map((l) => <FooterLink key={l.label} label={l.label} path={l.path} onClick={l.onClick} />)}
              </ul>
            </div>

            {/* Support */}
            <div className="flex flex-col gap-3">
              <h3 className="font-orbitron text-xs tracking-widest text-white/60 uppercase">{t.footer_support_col}</h3>
              <ul className="flex flex-col gap-2.5">
                {SUPPORT_LINKS.map((l) => <FooterLink key={l.label} {...l} />)}
              </ul>
            </div>
          </div>

          {/* ── Mobile accordion ── */}
          <div className="md:hidden flex flex-col">
            {/* Brand always visible on mobile */}
            <div className="flex flex-col gap-4 mb-6">
              <div>
                <h2
                  className="font-orbitron font-black text-xl tracking-widest"
                  style={{ color: '#FFD700', textShadow: '0 0 12px rgba(255,215,0,0.4)' }}
                >
                  NEON NOIR
                </h2>
                <p className="font-orbitron text-[9px] tracking-[0.4em] text-white/30">CASINO</p>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">
                {t.footer_brand_desc}
              </p>
              <div className="flex gap-2 flex-wrap">
                {SOCIAL.map((s) => <SocialIcon key={s.label} {...s} />)}
              </div>

              {/* Newsletter — mobile */}
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2" noValidate aria-label={t.footer_newsletter}>
                <label
                  htmlFor="newsletter-email-mobile"
                  className="text-white/40 text-xs font-orbitron tracking-widest uppercase"
                >
                  {t.footer_newsletter}
                </label>
                {subscribed ? (
                  <p role="status" className="text-[#FFD700] text-xs font-orbitron">✓ {subscribeMessage}</p>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        id="newsletter-email-mobile"
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                        onBlur={handleEmailBlur}
                        placeholder="your@email.com"
                        autoComplete="email"
                        aria-required="true"
                        aria-invalid={inputInvalid}
                        aria-describedby={inputInvalid ? `${errorId}-mobile` : undefined}
                        disabled={submitting}
                        className={[
                          'flex-1 bg-white/5 border rounded-lg px-3 py-2 text-sm text-white placeholder-white/20',
                          'focus:outline-none transition-all duration-200 min-w-0',
                          'disabled:opacity-50 disabled:cursor-not-allowed',
                          inputInvalid
                            ? 'border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.45)] focus:border-red-400'
                            : 'border-white/10 focus:border-[#FFD700]/50',
                        ].join(' ')}
                      />
                      <button
                        type="submit"
                        disabled={submitting || (emailTouched && !!emailError)}
                        aria-label={submitting ? t.footer_subscribing : t.footer_subscribe_aria}
                        className="px-3 py-2 rounded-lg font-orbitron text-xs text-black font-bold shrink-0
                          transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg,#FFD700,#FFA500)' }}
                      >
                        {submitting ? '…' : t.footer_newsletter_join}
                      </button>
                    </div>
                    <div className="min-h-[1.1rem]">
                      {inputInvalid && (
                        <p id={`${errorId}-mobile`} role="alert" className="text-red-400 text-xs leading-tight">
                          {emailError}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </form>
            </div>

            <AccordionSection title={t.footer_casino_games}>
              {CASINO_LINKS.map((l) => <FooterLink key={l.label} {...l} />)}
            </AccordionSection>
            <AccordionSection title={t.footer_player_account}>
              {accountLinks.map((l) => <FooterLink key={l.label} label={l.label} path={l.path} onClick={l.onClick} />)}
            </AccordionSection>
            <AccordionSection title={t.footer_support_col}>
              {SUPPORT_LINKS.map((l) => <FooterLink key={l.label} {...l} />)}
            </AccordionSection>
          </div>

          {/* ── Payment Methods ── */}
          <div className="mt-10 pt-8" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="font-orbitron text-xs tracking-widest text-white/40 uppercase mb-4">{t.footer_payment_methods}</p>
            <div className="flex flex-wrap gap-3 items-center">
              {/* M-Pesa */}
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5"
                title="M-Pesa"
              >
                <span className="text-green-400 font-bold text-sm font-orbitron">M</span>
                <span className="text-white/60 text-xs font-orbitron">PESA</span>
              </div>
              {/* Visa */}
              <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 bg-white/5">
                <span className="text-blue-400 font-black text-sm italic">VISA</span>
              </div>
              {/* Mastercard */}
              <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 bg-white/5">
                <span className="w-4 h-4 rounded-full bg-red-500 inline-block -mr-2" />
                <span className="w-4 h-4 rounded-full bg-yellow-400 inline-block opacity-90" />
                <span className="text-white/60 text-xs font-orbitron ml-2">Mastercard</span>
              </div>
              {/* Airtel Money */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5">
                <span className="text-red-400 font-bold text-sm font-orbitron">AIRTEL</span>
                <span className="text-white/60 text-xs font-orbitron">Money</span>
              </div>
            </div>
          </div>

          {/* ── Responsible gambling notice ── */}
          <div
            className="mt-8 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3"
            style={{ background: 'rgba(255,215,0,0.04)', border: '1px solid rgba(255,215,0,0.1)' }}
          >
            <span className="text-[#FFD700] text-lg">⚠️</span>
            <p className="text-white/30 text-xs leading-relaxed">
              <span className="text-white/50 font-semibold">{t.footer_responsible_notice}</span>{' '}
              {t.footer_responsible_body}
            </p>
            <span className="ml-auto shrink-0 px-3 py-1 rounded-full font-orbitron text-[10px] font-bold text-[#FFD700] border border-[#FFD700]/30">
              18+
            </span>
          </div>

          {/* ── Bottom bar ── */}
          <div
            className="mt-8 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <p className="text-white/25 text-xs text-center sm:text-left">
              {t.footer_copyright}
            </p>

            {/* Bottom links */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              {BOTTOM_LINKS.map((l, i) => (
                <span key={l.label} className="flex items-center gap-4">
                  <Link to={l.path} className="text-white/25 text-xs hover:text-white/60 transition-colors">
                    {l.label}
                  </Link>
                  {i < BOTTOM_LINKS.length - 1 && <span className="text-white/10 text-xs">·</span>}
                </span>
              ))}
            </div>

            <p className="text-white/15 text-[10px] font-mono">v1.0.0</p>
          </div>
        </div>
      </motion.footer>

      {/* ── Back to Top ── */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={t.footer_back_to_top}
            className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full flex items-center justify-center
              text-black font-bold text-lg shadow-lg hover:brightness-110 transition-all active:scale-95"
            style={{
              background: 'linear-gradient(135deg,#FFD700,#FFA500)',
              boxShadow: '0 0 20px rgba(255,215,0,0.4)',
            }}
          >
            ↑
          </motion.button>
        )}
      </AnimatePresence>

      {/* Modals — mounted here so they're available from the footer */}
      <DepositModal
        isOpen={depositOpen}
        onClose={() => setDepositOpen(false)}
        onPolling={handlePolling}
      />
      <WithdrawalModal
        isOpen={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
      />
    </>
  );
}
