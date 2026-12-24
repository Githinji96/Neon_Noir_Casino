/**
 * Property-based translation completeness tests
 *
 * Validates: Requirements R14 — Verification and Test Coverage
 * AC2: WHEN a property-based test enumerates every key of the Translations
 *      interface across locales, THE test SHALL assert key-set equality
 *      between en and sw (and fr for pre-existing keys).
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { TRANSLATIONS } from '../translations';

const en = TRANSLATIONS.en;
const sw = TRANSLATIONS.sw;
const fr = TRANSLATIONS.fr;

describe('Translation key-set completeness', () => {
  it('sw has exactly the same keys as en', () => {
    expect(Object.keys(sw).sort()).toEqual(Object.keys(en).sort());
  });

  it('fr has exactly the same keys as en', () => {
    expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
  });
});

/**
 * **Validates: Requirements R14**
 *
 * Property: every value in the `sw` dictionary is a non-empty string.
 */
describe('sw dictionary value completeness', () => {
  it('every sw value is a non-empty string (fast-check property)', () => {
    const swKeys = Object.keys(sw) as (keyof typeof sw)[];

    fc.assert(
      fc.property(fc.constantFrom(...swKeys), (key) => {
        const value = sw[key];
        return typeof value === 'string' && value.length > 0;
      })
    );
  });
});

/**
 * **Validates: Requirements R14 AC4**
 *
 * Property: for every key in PROPER_NOUN_KEYS, sw[key] === en[key].
 *
 * Proper_Nouns are brand names and intentionally untranslated terms that
 * SHALL remain identical across all locales (see requirements.md Glossary).
 * Only keys whose sw value is confirmed identical to en are included —
 * this list is conservative by design.
 */
const PROPER_NOUN_KEYS: (keyof typeof en)[] = [
  'nav_jackpots',  // "Jackpots" — brand/game category name
  'nav_vip',       // "VIP" — technical/brand term
];

describe('Proper Noun key identity', () => {
  it('sw value equals en value for every key in PROPER_NOUN_KEYS (fast-check property)', () => {
    fc.assert(
      fc.property(fc.constantFrom(...PROPER_NOUN_KEYS), (key) => {
        return sw[key] === en[key];
      })
    );
  });
});

/**
 * **Validates: Requirements R14 AC3**
 *
 * Property: every entry in ERROR_KEYS maps to a Translation_Key that is
 * present (non-empty string) in both `en` and `sw`.
 *
 * ERROR_KEYS mirrors the lookup table used by components (AuthModal,
 * DepositModal, WithdrawalModal, etc.) to convert Supabase/runtime error
 * code strings into localized messages (see design.md § Dynamic Message
 * Mapping).
 */
const ERROR_KEYS: Record<string, keyof typeof en> = {
  'Invalid login credentials': 'error_invalid_credentials',
  'Email not confirmed':        'error_email_not_confirmed',
  'User already registered':    'error_user_exists',
  'session_expired':            'error_session_expired',
  'insufficient_funds':         'error_insufficient_funds',
  'network_error':              'error_network',
  'validation_error':           'error_validation',
  'deposit_pending':            'error_deposit_pending',
  'deposit_failed':             'error_deposit_failed',
  'withdraw_failed':            'error_withdraw_failed',
  'amount_below_minimum':       'error_min_amount',
  'amount_exceeds_maximum':     'error_max_amount',
};

describe('Error code → translation key coverage', () => {
  it('every ERROR_KEYS entry resolves to a non-empty string in en and sw (fast-check property)', () => {
    const errorCodes = Object.keys(ERROR_KEYS) as (keyof typeof ERROR_KEYS)[];

    fc.assert(
      fc.property(fc.constantFrom(...errorCodes), (code) => {
        const key = ERROR_KEYS[code];
        const enValue = en[key];
        const swValue = sw[key];
        return (
          typeof enValue === 'string' && enValue.length > 0 &&
          typeof swValue === 'string' && swValue.length > 0
        );
      })
    );
  });

  it('sw.error_generic is a non-empty string', () => {
    expect(typeof sw.error_generic).toBe('string');
    expect(sw.error_generic.length).toBeGreaterThan(0);
  });
});
