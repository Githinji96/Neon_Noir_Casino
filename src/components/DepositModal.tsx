import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { normalizeKenyanPhone } from '../services/authSchemas';
import { useTranslation } from '../i18n/useTranslation';
import type { Translations } from '../i18n/translations';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPolling: (checkoutId: string) => void;
}

type Status = 'idle' | 'loading' | 'error';

const SUPABASE_FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL.replace(
  '.supabase.co',
  '.supabase.co/functions/v1'
);

/**
 * Maps known Supabase / Edge Function error strings to translation keys.
 * Unmapped errors fall back to 'error_generic'.
 */
const ERROR_KEYS: Record<string, keyof Translations> = {
  'Invalid login credentials':  'error_invalid_credentials',
  'Email not confirmed':         'error_email_not_confirmed',
  'User already registered':     'error_user_exists',
  'JWT expired':                 'error_session_expired',
  'session_expired':             'error_session_expired',
  'Insufficient funds':          'error_insufficient_funds',
  'insufficient_funds':          'error_insufficient_funds',
  'deposit_pending':             'error_deposit_pending',
  'Deposit pending':             'error_deposit_pending',
  'deposit_failed':              'error_deposit_failed',
  'Deposit failed':              'error_deposit_failed',
  'TIMEOUT':                     'error_network',
  'Network request failed':      'error_network',
  'Failed to fetch':             'error_network',
};

function formatDisplayPhone(normalized: string): string {
  const d = normalized.startsWith('254') ? normalized.slice(3) : normalized;
  if (d.length >= 9) return `+254 ${d[0]}${d[1]}${d[2]} ${d[3]}${d[4]}${d[5]} ${d[6]}${d[7]}${d[8]}`;
  return `+254 ${d}`;
}

export default function DepositModal({ isOpen, onClose, onPolling }: DepositModalProps) {
  const t = useTranslation();
  const { profile } = useAuthStore();
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  /** Map an error message string to a localized translation value. */
  function mapError(msg: string): string {
    const key = ERROR_KEYS[msg] ?? 'error_generic';
    return t[key];
  }

  // Derive the registered phone — never user-editable
  const registeredPhone = profile?.phone ? normalizeKenyanPhone(profile.phone) : '';
  const hasPhone        = !!registeredPhone && registeredPhone.length >= 12;
  const phoneDisplay    = hasPhone ? formatDisplayPhone(registeredPhone) : '';

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setAmountError('');
      setStatus('idle');
      setMessage('');
    }
  }, [isOpen]);

  function validateAmount(val: string): string {
    if (!val.trim()) return t.error_validation;
    const n = Number(val);
    if (isNaN(n) || !isFinite(n)) return t.error_validation;
    if (n <= 0)      return t.error_validation;
    if (n < 10)      return t.error_min_amount;
    if (n > 150_000) return t.error_max_amount;
    return '';
  }

  function handleAmountChange(val: string) {
    setAmount(val);
    if (amountError) setAmountError(validateAmount(val));
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!hasPhone) {
      setStatus('error');
      setMessage(t.deposit_no_phone);
      return;
    }

    const err = validateAmount(amount);
    if (err) {
      setAmountError(err);
      return;
    }
    setAmountError('');

    const amt = Number(amount);

    setStatus('loading');
    setMessage('');

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('TIMEOUT')), 20000)
    );

    try {
      const session = (await supabase.auth.getSession()).data.session;
      if (!session) { setStatus('error'); setMessage(t.error_session_expired); return; }

      const fetchPromise = fetch(`${SUPABASE_FUNCTIONS_URL}/mpesa-stk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ amount: amt }),
      });

      const res = await Promise.race([fetchPromise, timeoutPromise]);

      // Check Content-Type before attempting JSON parse.
      // If the endpoint is not deployed or returns an error page, the response
      // will be HTML — parsing it as JSON produces the misleading
      // "Unexpected token '<'" error. Detect this upfront and show a clear message.
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        setStatus('error');
        setMessage(t.error_generic);
        return;
      }

      let data: { error?: string; checkoutRequestId?: string };
      try {
        data = await res.json();
      } catch {
        setStatus('error');
        setMessage(t.error_generic);
        return;
      }

      if (!res.ok) {
        setStatus('error');
        setMessage(data.error ? mapError(data.error) : t.error_generic);
        return;
      }

      onPolling(data.checkoutRequestId ?? '');
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      // A SyntaxError here means the response body wasn't JSON — almost always
      // means the Edge Function is not deployed and the server returned an HTML page.
      const isParseError = err instanceof SyntaxError || msg.startsWith('Unexpected token');
      setStatus('error');
      setMessage(
        isParseError
          ? t.error_generic
          : mapError(msg)
      );
    }
  };

  const isLoading = status === 'loading';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center pb-[80px] sm:pb-0 sm:items-center sm:px-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-5 sm:p-8 flex flex-col gap-4 sm:gap-6 overflow-y-auto scrollbar-none"
            style={{
              /* Mobile: constrained above BottomNav. Desktop: standard max-h */
              maxHeight: 'calc(100dvh - 88px)',
              background: 'linear-gradient(160deg, #0d0020 0%, #050010 100%)',
              border: '1px solid rgba(255,215,0,0.25)',
              boxShadow: '0 0 0 1px rgba(255,255,255,0.05), 0 32px 80px rgba(0,0,0,0.9), 0 0 60px rgba(255,215,0,0.1)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="font-orbitron text-xs text-white/30 tracking-[0.3em] uppercase mb-1">
                  Neon Noir Casino
                </p>
                <h2 className="font-orbitron text-2xl font-bold tracking-widest"
                  style={{ color: '#FFD700', textShadow: '0 0 20px rgba(255,215,0,0.5)' }}>
                  {t.deposit_title}
                </h2>
              </div>
              <button onClick={onClose}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all text-lg">
                ✕
              </button>
            </div>

            {/* Balance */}
            {profile && (
              <div className="rounded-xl px-4 py-3 flex items-center justify-between"
                style={{ background: 'rgba(255,215,0,0.06)', border: '1px solid rgba(255,215,0,0.12)' }}>
                <span className="font-orbitron text-xs text-white/40 tracking-widest">CURRENT BALANCE</span>
                <span className="font-orbitron text-sm font-bold" style={{ color: '#FFD700' }}>
                  KES {profile.balance.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

              {/* Registered phone — READ ONLY */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-orbitron text-sm text-white/60 tracking-widest uppercase">
                    {t.deposit_to}
                  </label>
                  {hasPhone && (
                    <span className="flex items-center gap-1 text-[10px] font-orbitron text-green-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      {t.deposit_verified}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 rounded-xl px-4 py-3.5 border"
                  style={{
                    background: hasPhone ? 'rgba(0,255,136,0.04)' : 'rgba(255,68,68,0.05)',
                    borderColor: hasPhone ? 'rgba(0,255,136,0.2)' : 'rgba(255,68,68,0.25)',
                  }}>
                  <span className="text-lg shrink-0">{hasPhone ? '📱' : '⚠️'}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-orbitron text-sm font-bold ${hasPhone ? 'text-white' : 'text-red-400'}`}>
                      {hasPhone ? phoneDisplay : t.deposit_no_phone}
                    </p>
                    <p className="text-white/30 text-[10px] mt-0.5">
                      {hasPhone
                        ? 'STK push will be sent to this number.'
                        : 'Add your M-Pesa number in Account Settings.'}
                    </p>
                  </div>
                  {hasPhone && <span className="text-green-400 text-sm shrink-0">✓</span>}
                </div>
              </div>

              {/* Amount */}
              <div className="flex flex-col gap-2">
                <label className="font-orbitron text-sm text-white/60 tracking-widest uppercase">
                  {t.deposit_amount}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={amount}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                    handleAmountChange(val);
                  }}
                  placeholder="Min. KES 10"
                  disabled={isLoading || !hasPhone}
                  className={`w-full rounded-xl px-5 py-4 text-base text-white placeholder-gray-600 outline-none transition-all bg-white/5 border focus:border-yellow-400/60 disabled:opacity-50 ${
                    amountError ? 'border-red-500/70' : 'border-white/10'
                  }`}
                />
                <p className="text-white/30 text-[11px] font-orbitron">
                  {t.deposit_min_max}
                </p>
                {amountError && (
                  <p
                    data-testid="deposit-error"
                    className="text-red-400 text-xs font-orbitron flex items-center gap-1.5"
                    role="alert"
                  >
                    <span>⚠</span> {amountError}
                  </p>
                )}
                <div className="flex gap-2 mt-1">
                  {[100, 500, 1000, 5000].map((v) => (
                    <button key={v} type="button"
                      onClick={() => { setAmount(String(v)); setAmountError(''); }}
                      disabled={isLoading || !hasPhone}
                      className="flex-1 py-2 rounded-lg font-orbitron text-sm text-white/60 hover:text-white border border-white/10 hover:border-yellow-400/40 transition-all disabled:opacity-40">
                      {v >= 1000 ? `${v / 1000}K` : v}
                    </button>
                  ))}
                </div>
              </div>

              {status === 'error' && message && (
                <div
                  className="rounded-xl px-4 py-3 text-xs font-orbitron tracking-wider bg-red-500/10 border border-red-500/30 text-red-400"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !hasPhone || !!amountError}
                className="w-full py-3.5 rounded-xl font-orbitron text-sm font-bold tracking-wide sm:tracking-widest text-black transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                  boxShadow: isLoading ? 'none' : '0 0 20px rgba(255,215,0,0.3)',
                }}>
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin" />
                    <span>{t.loading}</span>
                  </>
                ) : (
                  <>
                    <span>📱</span>
                    <span className="sm:hidden">{t.deposit_button}</span>
                    <span className="hidden sm:inline">{t.deposit_button}</span>
                  </>
                )}
              </button>

              <p className="text-center text-white/20 text-xs">
                Secured by Safaricom Daraja API
              </p>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
