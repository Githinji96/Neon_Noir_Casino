import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthCard from '../../components/auth/AuthCard';
import InputField from '../../components/auth/InputField';
import PasswordField from '../../components/auth/PasswordField';
import AuthButton from '../../components/auth/AuthButton';
import AuthAlert from '../../components/auth/AuthAlert';
import { loginSchema, type LoginFormData } from '../../services/authSchemas';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n/useTranslation';

export default function LoginPage() {
  const t = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signInWithOAuth } = useAuthStore();
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null);

  // Where to go after successful login — default to home
  const from = (location.state as { from?: { pathname: string; state?: unknown } } | null)?.from;

  // Show "session expired" message when redirected here due to inactivity
  const inactivityExpired = new URLSearchParams(location.search).get('reason') === 'inactivity';
  // Clear the message from the URL immediately (replace history so back button is clean)
  useEffect(() => {
    if (inactivityExpired) {
      navigate(location.pathname, { replace: true, state: location.state });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setServerError('');
    setOauthLoading(provider);
    const err = await signInWithOAuth(provider);
    setOauthLoading(null);
    if (err) setServerError(err);
    // On success, Supabase redirects the browser — no navigate() needed
  };

  const { register, handleSubmit, formState: { errors }, clearErrors, reset } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  // Refs to the underlying <input> DOM nodes so we can clear them directly.
  // Edge/Chromium re-injects saved credentials into the DOM well after React
  // renders — sometimes 300-500ms later — bypassing react-hook-form's reset()
  // and ignoring autoComplete="off". Writing '' directly to the native input
  // value via the HTMLInputElement prototype setter (which bypasses React's
  // controlled-value cache) is the only technique that reliably defeats this.
  const emailInputRef    = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);
  // Set to true as soon as the user (or a test) types in any field.
  // Prevents the deferred autofill-defeat timers from wiping values that were
  // legitimately entered before the timers fire.
  const userHasTyped = useRef(false);

  // Merge react-hook-form's ref with our DOM ref so both work together
  const { ref: rhfEmailRef,    ...emailRegister    } = register('email', {
    onChange: () => {
      userHasTyped.current = true;
      if (serverError) setServerError('');
      if (errors.email) clearErrors('email');
    },
  });
  const { ref: rhfPasswordRef, ...passwordRegister } = register('password', {
    onChange: () => {
      userHasTyped.current = true;
      if (serverError) setServerError('');
      if (errors.password) clearErrors('password');
    },
  });

  // Defeat Edge/Chromium autofill: clear native input values at 0, 100, and
  // 400ms. The triple-fire covers browsers that inject at different points in
  // the page lifecycle. Using the native setter + a bubbling 'input' event
  // ensures React and react-hook-form both see the cleared value.
  //
  // Guard: skip clearing if the user has already typed into a field. This
  // prevents Playwright (and fast human typists) from having their input wiped
  // by the deferred timers that fire after programmatic fill.
  useEffect(() => {
    const nativeSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype, 'value'
    )?.set;

    function clearInputs() {
      // If the user (or test) has already interacted, don't clear anything.
      if (userHasTyped.current) return;
      for (const ref of [emailInputRef, passwordInputRef]) {
        const el = ref.current;
        if (!el || el.value === '') continue;
        nativeSetter?.call(el, '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    clearInputs();
    const t1 = setTimeout(clearInputs, 100);
    const t2 = setTimeout(clearInputs, 400);
    // Also reset react-hook-form's internal state to match (only if untouched)
    const t3 = setTimeout(() => {
      if (!userHasTyped.current) reset({ email: '', password: '' });
    }, 50);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Clear stale server error whenever the user edits either field
  const handleFieldChange = () => {
    userHasTyped.current = true;
    if (serverError) setServerError('');
  };

  const onSubmit = async (data: LoginFormData) => {
    setServerError('');
    setLoading(true);
    const err = await signIn(data.email, data.password);
    setLoading(false);
    if (err) {
      const normalized = err.toLowerCase();
      let key: keyof typeof t = 'error_generic';
      if (normalized.includes('invalid login credentials') || normalized.includes('invalid_credentials')) {
        key = 'error_invalid_credentials';
      } else if (normalized.includes('email not confirmed')) {
        key = 'error_email_not_confirmed';
      } else if (normalized.includes('too many requests') || normalized.includes('rate limit')) {
        key = 'error_generic';
      } else if (normalized.includes('network') || normalized.includes('failed to fetch')) {
        key = 'error_network';
      }
      setServerError(t[key]);
    } else {
      if (from) {
        navigate(from.pathname, { state: from.state, replace: true });
      } else {
        navigate('/');
      }
    }
  };

  return (
    <AuthCard title={t.auth_welcome_back} subtitle={t.auth_sign_in_subtitle}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate autoComplete="off" className="flex flex-col gap-4">
        {/* Session-expired message — shown once after inactivity logout */}
        {inactivityExpired && (
          <AuthAlert
            type="error"
            message={t.error_session_expired}
          />
        )}

        {serverError && <AuthAlert type="error" message={serverError} />}

        <InputField
          label={t.auth_email}
          type="text"
          inputMode="email"
          placeholder="player@example.com"
          icon="✉️"
          autoComplete="off"
          error={errors.email?.message}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          ref={(el) => {
            rhfEmailRef(el);
            emailInputRef.current = el;
          }}
          {...emailRegister}
          onChange={(e) => {
            handleFieldChange();
            if (errors.email) clearErrors('email');
            emailRegister.onChange(e);
          }}
        />

        <PasswordField
          label={t.auth_password}
          placeholder={t.auth_password}
          autoComplete="new-password"
          error={errors.password?.message}
          aria-invalid={!!errors.password}
          ref={(el) => {
            rhfPasswordRef(el);
            passwordInputRef.current = el;
          }}
          {...passwordRegister}
          onChange={(e) => {
            handleFieldChange();
            if (errors.password) clearErrors('password');
            passwordRegister.onChange(e);
          }}
        />

        {/* Remember me + Forgot password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="w-4 h-4 rounded accent-yellow-400"
            />
            <span className="text-gray-400 text-xs">{t.auth_remember_me}</span>
          </label>
          <Link
            to="/auth/forgot-password"
            className="text-xs font-orbitron tracking-wider transition-colors"
            style={{ color: '#FFD700' }}
          >
            {t.auth_forgot_password}
          </Link>
        </div>

        <AuthButton type="submit" loading={loading}>
          {t.auth_sign_in}
        </AuthButton>

        {/* Divider */}
        <div className="flex items-center gap-3 my-1">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-gray-600 text-xs">{t.or}</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Social login */}
        <div className="grid grid-cols-2 gap-3">
          <AuthButton
            type="button"
            variant="secondary"
            loading={oauthLoading === 'google'}
            disabled={!!oauthLoading || loading}
            onClick={() => handleOAuth('google')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google
          </AuthButton>
          <AuthButton
            type="button"
            variant="secondary"
            loading={oauthLoading === 'apple'}
            disabled={!!oauthLoading || loading}
            onClick={() => handleOAuth('apple')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
            </svg>
            Apple
          </AuthButton>
        </div>

        <p className="text-center text-gray-500 text-xs mt-2">
          {t.auth_modal_no_account}{' '}
          <Link to="/auth/signup" className="font-semibold transition-colors hover:opacity-80"
            style={{ color: '#FFD700' }}>
            {t.auth_sign_up}
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
