import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSettingsStore } from '../store/settingsStore';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import ChangeMpesaModal from './ChangeMpesaModal';
import { normalizeKenyanPhone } from '../services/authSchemas';

type Tab = 'account' | 'wallet' | 'game' | 'notifications' | 'security' | 'preferences';

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'account',       icon: '👤', label: 'Account' },
  { id: 'wallet',        icon: '💰', label: 'Wallet & Limits' },
  { id: 'game',          icon: '🎮', label: 'Game' },
  { id: 'notifications', icon: '🔔', label: 'Notifications' },
  { id: 'security',      icon: '🔐', label: 'Security' },
  { id: 'preferences',   icon: '🌐', label: 'Preferences' },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${checked ? 'bg-yellow-400' : 'bg-white/20'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`} />
    </button>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 border-b border-white/5">
      <span className="text-white/70 text-sm shrink-0">{label}</span>
      <div className="flex items-center gap-2 min-w-0 flex-wrap">{children}</div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p className="font-orbitron text-xs text-yellow-400/60 tracking-widest uppercase mt-4 mb-1">{children}</p>;
}

export default function SettingsModal() {
  const isOpen = useSettingsStore((s) => s.isOpen);
  const closeSettings = useSettingsStore((s) => s.closeSettings);
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const saveToSupabase = useSettingsStore((s) => s.saveToSupabase);
  const loadFromSupabase = useSettingsStore((s) => s.loadFromSupabase);

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const balance = useGameStore((s) => s.balance);
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>('account');
  const [pwForm, setPwForm] = useState({ next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [username, setUsername] = useState('');
  const [changeMpesaOpen, setChangeMpesaOpen] = useState(false);

  // Suspend flow
  const [suspendStep, setSuspendStep] = useState<'idle' | 'confirm'>('idle');
  const [suspendPassword, setSuspendPassword] = useState('');
  const [suspendMsg, setSuspendMsg] = useState('');
  const [suspendLoading, setSuspendLoading] = useState(false);

  // Delete flow
  const [deleteStep, setDeleteStep] = useState<'idle' | 'confirm'>('idle');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !user?.id) return;
    loadFromSupabase(user.id);
    useAuthStore.getState().refreshBalance();
    supabase
      .from('profiles')
      .select('username')
      .eq('id', user.id)
      .single()
      .then(({ data }) => { if (data?.username) setUsername(data.username); });
  }, [isOpen, user?.id]);

  useEffect(() => {
    if (profile?.username) setUsername(profile.username);
  }, [profile?.username]);

  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSettings(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [isOpen]);

  // Apply theme to document root
  useEffect(() => {
    if (settings.theme === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      document.documentElement.classList.remove('theme-light');
    }
  }, [settings.theme]);

  async function handleSave() {
    if (user?.id) await saveToSupabase(user.id);
    useGameStore.setState({ soundEnabled: settings.soundEnabled });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleChangePassword() {
    setPwMsg('');
    if (pwForm.next !== pwForm.confirm) { setPwMsg('Passwords do not match'); return; }
    if (pwForm.next.length < 8) { setPwMsg('Min 8 characters'); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pwForm.next });
    setPwLoading(false);
    setPwMsg(error ? error.message : '✓ Password updated!');
    if (!error) setPwForm({ next: '', confirm: '' });
  }

  async function handleSuspend() {
    if (!suspendPassword) { setSuspendMsg('Password is required.'); return; }
    setSuspendLoading(true);
    setSuspendMsg('');
    // Verify password
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: user!.email!, password: suspendPassword,
    });
    if (authErr) {
      setSuspendMsg('Incorrect password. Please try again.');
      setSuspendLoading(false);
      return;
    }
    // Set account_status = suspended
    await supabase.from('profiles').update({ account_status: 'suspended' }).eq('id', user!.id);
    await supabase.auth.signOut();
    useGameStore.setState({ balance: 0 });
    setSuspendLoading(false);
    closeSettings();
    navigate('/auth/login');
  }

  async function handleDeleteAccount() {
    if (!deletePassword) { setDeleteMsg('Password is required.'); return; }
    setDeleteLoading(true);
    setDeleteMsg('');
    // Verify password first
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: user!.email!, password: deletePassword,
    });
    if (authErr) {
      setDeleteMsg('Incorrect password. Please try again.');
      setDeleteLoading(false);
      return;
    }
    // Mark as deleted in profiles
    await supabase.from('profiles').update({ account_status: 'banned' }).eq('id', user!.id);
    await supabase.auth.signOut();
    useGameStore.setState({ balance: 0 });
    setDeleteLoading(false);
    closeSettings();
    navigate('/auth/login');
  }

  return (
    <>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="settings-overlay"
          className="fixed inset-0 z-[200] flex justify-start items-stretch"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSettings}
        >
          <motion.div
            key="settings-panel"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col overflow-hidden"
            style={{
              background: settings.theme === 'light'
                ? 'linear-gradient(160deg, #ffffff 0%, #f0f2f5 100%)'
                : 'linear-gradient(160deg, #0d0020 0%, #050010 100%)',
              borderRight: `1px solid ${settings.theme === 'light' ? 'rgba(0,0,0,0.12)' : 'rgba(255,215,0,0.15)'}`,
              boxShadow: '8px 0 40px rgba(0,0,0,0.3)',
              width: 'min(520px, 100vw)',
              maxWidth: '100vw',
              height: '100dvh',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
              <div>
                <p className="font-orbitron text-xs text-white/30 tracking-widest uppercase">Configuration</p>
                <h2 className="font-orbitron text-xl font-bold text-yellow-400 tracking-widest">SETTINGS</h2>
              </div>
              <button onClick={closeSettings} className="w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all">✕</button>
            </div>

            <div className="flex min-h-0 flex-1 overflow-hidden">
              {/* Sidebar */}
              <div className="settings-scroll w-36 sm:w-44 shrink-0 border-r border-white/10 flex flex-col py-3 overflow-y-auto">
                <div className="flex flex-col gap-1 flex-1">
                  {TABS.map((t) => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 text-left text-xs font-orbitron tracking-wider transition-all ${
                        tab === t.id ? 'text-yellow-400 bg-yellow-400/10 border-r-2 border-yellow-400' : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                      }`}>
                      <span>{t.icon}</span> {t.label}
                    </button>
                  ))}
                </div>
                <button onClick={async () => { closeSettings(); await signOut(); useGameStore.setState({ balance: 0 }); navigate('/auth/login'); }}
                  className="flex items-center gap-2 px-4 py-2.5 text-left text-xs font-orbitron tracking-wider text-red-400 hover:bg-red-400/10 transition-all border-t border-white/10 mt-2">
                  <span>🚪</span> Logout
                </button>
              </div>

              {/* Content */}
              <div className="settings-scroll flex-1 overflow-y-auto px-6 py-4">

                {tab === 'account' && (
                  <div>
                    <SectionTitle>Profile</SectionTitle>
                    <Row label="Username">
                      <span className="font-orbitron text-sm text-cyan-400">{username || user?.email?.split('@')[0] || '—'}</span>
                    </Row>
                    <div className="flex flex-col py-3 border-b border-white/5 gap-0.5">
                      <span className="text-white/70 text-sm">Email</span>
                      <span className="text-sm text-white/60 break-all">{user?.email ?? '—'}</span>
                    </div>
                    <Row label="Balance">
                      <span className="font-orbitron text-sm text-yellow-400">KES {balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </Row>

                    <SectionTitle>M-Pesa Account</SectionTitle>
                    <Row label="Registered Number">
                      {profile?.phone ? (
                        <span className="font-orbitron text-sm text-white truncate max-w-[140px]">
                          {(() => {
                            const n = normalizeKenyanPhone(profile.phone);
                            const d = n.startsWith('254') ? n.slice(3) : n;
                            // Mask middle digits for privacy: +254 7XX *** XXX
                            if (d.length >= 9)
                              return `+254 ${d[0]}${d[1]}${d[2]} ${'*'.repeat(3)} ${d[6]}${d[7]}${d[8]}`;
                            return `+254 ${d}`;
                          })()}
                        </span>
                      ) : (
                        <span className="text-white/25 text-sm font-mono">—</span>
                      )}
                      <button
                        onClick={() => setChangeMpesaOpen(true)}
                        className="font-orbitron text-xs px-2 py-1 rounded-lg bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/20 transition-colors"
                      >
                        {profile?.phone ? 'Change' : 'Add Number'}
                      </button>
                    </Row>
                  </div>
                )}

                {tab === 'wallet' && (
                  <div>
                    <SectionTitle>Responsible Gambling</SectionTitle>
                    <Row label="Enable Limits">
                      <Toggle checked={settings.responsibleGambling} onChange={(v) => updateSettings({ responsibleGambling: v })} />
                    </Row>
                    {settings.responsibleGambling && (
                      <>
                        <SectionTitle>Deposit Limits (KES)</SectionTitle>
                        {(['dailyDepositLimit', 'weeklyDepositLimit', 'monthlyDepositLimit'] as const).map((key) => (
                          <Row key={key} label={key.replace('DepositLimit', '').replace('daily', 'Daily').replace('weekly', 'Weekly').replace('monthly', 'Monthly')}>
                            <input type="number" min={0} value={settings[key] || ''} placeholder="0 = no limit"
                              onChange={(e) => updateSettings({ [key]: Number(e.target.value) })}
                              className="w-28 bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-sm text-white focus:outline-none text-right" />
                          </Row>
                        ))}
                        <SectionTitle>Loss Limits</SectionTitle>
                        <Row label="Daily Loss (KES)">
                          <input type="number" min={0} value={settings.dailyLossLimit || ''} placeholder="0 = no limit"
                            onChange={(e) => updateSettings({ dailyLossLimit: Number(e.target.value) })}
                            className="w-28 bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-sm text-white focus:outline-none text-right" />
                        </Row>
                      </>
                    )}
                  </div>
                )}

                {tab === 'game' && (
                  <div>
                    <SectionTitle>Sound</SectionTitle>
                    <Row label="Sound Effects">
                      <Toggle
                        checked={settings.soundEnabled}
                        onChange={(v) => {
                          updateSettings({ soundEnabled: v });
                          // Sync immediately to gameStore so in-game sounds respond without needing SAVE
                          useGameStore.setState({ soundEnabled: v });
                        }}
                      />
                    </Row>
                    <Row label="Background Music">
                      <Toggle
                        checked={settings.musicEnabled}
                        onChange={(v) => {
                          updateSettings({ musicEnabled: v });
                          // Immediately pause/resume music without requiring SAVE
                          import('../utils/jamendo').then(({ pauseMusic, resumeMusic }) => {
                            if (v) resumeMusic();
                            else pauseMusic();
                          });
                        }}
                      />
                    </Row>
                    <SectionTitle>Animation Speed</SectionTitle>
                    <Row label="Speed">
                      <div className="flex gap-1">
                        {(['slow', 'normal', 'fast'] as const).map((s) => (
                          <button key={s} onClick={() => updateSettings({ animationSpeed: s })}
                            className={`px-3 py-1 rounded-lg text-xs font-orbitron capitalize transition-colors ${settings.animationSpeed === s ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white/50 hover:bg-white/20'}`}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </Row>
                    <SectionTitle>Auto-Spin</SectionTitle>
                    <Row label="Spins">
                      <select
                        value={settings.autoSpinCount}
                        onChange={(e) => updateSettings({ autoSpinCount: Number(e.target.value) })}
                        className="border border-white/10 rounded-lg px-3 py-1 text-sm text-gray-300 focus:outline-none focus:border-yellow-400/50"
                        style={{ background: '#0d0020', colorScheme: 'dark' }}
                      >
                        {[5, 10, 25, 50, 100].map((n) => (
                          <option key={n} value={n} style={{ background: '#0d0020', color: '#d1d5db' }}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </Row>
                    <Row label="Stop on Win">
                      <Toggle checked={settings.stopOnWin} onChange={(v) => updateSettings({ stopOnWin: v })} />
                    </Row>
                  </div>
                )}

                {tab === 'notifications' && (
                  <div>
                    <SectionTitle>Notifications</SectionTitle>
                    {([
                      { label: 'Promotions', key: 'notifPromotions' },
                      { label: 'Jackpot Alerts', key: 'notifJackpot' },
                      { label: 'Win Notifications', key: 'notifWins' },
                      { label: 'Security Alerts', key: 'notifSecurity' },
                    ] as const).map(({ label, key }) => (
                      <Row key={key} label={label}>
                        <Toggle checked={settings[key]} onChange={(v) => updateSettings({ [key]: v })} />
                      </Row>
                    ))}
                  </div>
                )}

                {tab === 'security' && (
                  <div>
                    <SectionTitle>Change Password</SectionTitle>
                    <div className="flex flex-col gap-2 mt-2">
                      {(['next', 'confirm'] as const).map((k) => (
                        <div key={k}>
                          <label className="text-white/40 text-xs">{k === 'next' ? 'New Password' : 'Confirm Password'}</label>
                          <input type="password" value={pwForm[k]}
                            onChange={(e) => setPwForm((p) => ({ ...p, [k]: e.target.value }))}
                            className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50" />
                        </div>
                      ))}
                      {pwMsg && <p className={`text-xs ${pwMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>{pwMsg}</p>}
                      <button onClick={handleChangePassword} disabled={pwLoading}
                        className="px-4 py-2 rounded-lg bg-yellow-400 text-black font-orbitron text-xs font-bold tracking-widest hover:bg-yellow-300 transition-colors disabled:opacity-50">
                        {pwLoading ? 'UPDATING...' : 'UPDATE PASSWORD'}
                      </button>
                    </div>

                    <SectionTitle>Sessions</SectionTitle>
                    <button
                      onClick={() => supabase.auth.signOut({ scope: 'global' }).then(() => { closeSettings(); navigate('/auth/login'); })}
                      className="mt-2 px-4 py-2 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 font-orbitron text-xs tracking-widest hover:bg-red-600/30 transition-colors"
                    >
                      LOGOUT ALL DEVICES
                    </button>

                    {/* ── Self-Exclusion ── */}
                    <SectionTitle>Self-Exclusion</SectionTitle>
                    <div className="mt-2 p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 flex flex-col gap-3">
                      <p className="text-white/60 text-xs leading-relaxed">
                        Temporarily suspend your account. You will be logged out and unable to log back in until you contact support to reactivate.
                      </p>
                      {suspendStep === 'idle' && (
                        <button
                          onClick={() => setSuspendStep('confirm')}
                          className="self-start px-4 py-2 rounded-lg bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 font-orbitron text-xs tracking-widest hover:bg-yellow-500/30 transition-colors"
                        >
                          ⏸ SUSPEND MY ACCOUNT
                        </button>
                      )}
                      {suspendStep === 'confirm' && (
                        <div className="flex flex-col gap-2">
                          <p className="text-yellow-400 text-xs font-orbitron">Enter your password to confirm suspension:</p>
                          <input
                            type="password"
                            value={suspendPassword}
                            onChange={(e) => { setSuspendPassword(e.target.value); setSuspendMsg(''); }}
                            placeholder="Current password"
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                          />
                          {suspendMsg && <p className={`text-xs ${suspendMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>{suspendMsg}</p>}
                          <div className="flex gap-2">
                            <button
                              onClick={handleSuspend}
                              disabled={suspendLoading}
                              className="px-4 py-2 rounded-lg bg-yellow-500 text-black font-orbitron text-xs font-bold tracking-widest hover:bg-yellow-400 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                              {suspendLoading && <span className="w-3 h-3 rounded-full border-2 border-black border-t-transparent animate-spin" />}
                              {suspendLoading ? 'SUSPENDING...' : 'CONFIRM SUSPEND'}
                            </button>
                            <button
                              onClick={() => { setSuspendStep('idle'); setSuspendPassword(''); setSuspendMsg(''); }}
                              className="px-4 py-2 rounded-lg bg-white/10 text-white/60 font-orbitron text-xs tracking-widest hover:bg-white/20 transition-colors"
                            >
                              CANCEL
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ── Delete Account ── */}
                    <SectionTitle>Delete Account</SectionTitle>
                    <div className="mt-2 p-4 rounded-xl border border-red-500/25 bg-red-500/5 flex flex-col gap-3">
                      <p className="text-white/50 text-xs leading-relaxed">
                        Permanently delete your account and all associated data. <span className="text-red-400 font-semibold">This cannot be undone.</span>
                      </p>
                      {deleteStep === 'idle' && (
                        <button
                          onClick={() => setDeleteStep('confirm')}
                          className="self-start px-4 py-2 rounded-lg bg-red-600/20 border border-red-500/40 text-red-400 font-orbitron text-xs tracking-widest hover:bg-red-600/40 transition-colors"
                        >
                          🗑 DELETE MY ACCOUNT
                        </button>
                      )}
                      {deleteStep === 'confirm' && (
                        <div className="flex flex-col gap-2">
                          <p className="text-red-400 text-xs font-orbitron">Enter your password to permanently delete your account:</p>
                          <input
                            type="password"
                            value={deletePassword}
                            onChange={(e) => { setDeletePassword(e.target.value); setDeleteMsg(''); }}
                            placeholder="Current password"
                            className="w-full bg-white/5 border border-red-500/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-400/60"
                          />
                          {deleteMsg && <p className={`text-xs ${deleteMsg.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>{deleteMsg}</p>}
                          <div className="flex gap-2">
                            <button
                              onClick={handleDeleteAccount}
                              disabled={deleteLoading}
                              className="px-4 py-2 rounded-lg bg-red-600 text-white font-orbitron text-xs font-bold tracking-widest hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                              {deleteLoading && <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />}
                              {deleteLoading ? 'DELETING...' : 'YES, DELETE PERMANENTLY'}
                            </button>
                            <button
                              onClick={() => { setDeleteStep('idle'); setDeletePassword(''); setDeleteMsg(''); }}
                              className="px-4 py-2 rounded-lg bg-white/10 text-white/60 font-orbitron text-xs tracking-widest hover:bg-white/20 transition-colors"
                            >
                              CANCEL
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {tab === 'preferences' && (
                  <div>
                    <SectionTitle>Theme</SectionTitle>
                    <Row label="Theme">
                      <div className="flex gap-1">
                        {(['dark', 'light'] as const).map((t) => (
                          <button key={t} onClick={() => updateSettings({ theme: t })}
                            className={`px-3 py-1 rounded-lg text-xs font-orbitron capitalize transition-colors ${settings.theme === t ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white/50 hover:bg-white/20'}`}>
                            {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
                          </button>
                        ))}
                      </div>
                    </Row>
                    <SectionTitle>Language</SectionTitle>
                    <Row label="Language">
                      <select
                        value={settings.language}
                        onChange={(e) => updateSettings({ language: e.target.value })}
                        className="border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                        style={{ background: '#0d0020', colorScheme: 'dark' }}
                      >
                        <option value="en" style={{ background: '#0d0020', color: '#fff' }}>🇬🇧 English</option>
                        <option value="sw" style={{ background: '#0d0020', color: '#fff' }}>🇰🇪 Swahili</option>
                        <option value="fr" style={{ background: '#0d0020', color: '#fff' }}>🇫🇷 French</option>
                      </select>
                    </Row>
                    <SectionTitle>Currency</SectionTitle>
                    <Row label="Currency"><span className="font-orbitron text-sm text-yellow-400">KES</span></Row>
                  </div>
                )}

              </div>
            </div>

            {/* Footer — extra bottom padding on mobile so Save clears the BottomNav */}
            <div className="px-6 py-3 pb-[calc(0.75rem+68px)] md:pb-3 border-t border-white/10 flex items-center justify-between shrink-0">
              <p className="text-white/20 text-xs">Changes saved locally</p>
              <button onClick={handleSave}
                className="px-6 py-2 rounded-xl font-orbitron text-sm font-bold tracking-widest text-black transition-all"
                style={{ background: 'linear-gradient(135deg, #FFD700, #FFA500)' }}>
                {saved ? '✓ SAVED' : 'SAVE'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

    <ChangeMpesaModal
      isOpen={changeMpesaOpen}
      onClose={() => setChangeMpesaOpen(false)}
      onSuccess={() => setChangeMpesaOpen(false)}
    />
  </>
  );
}
