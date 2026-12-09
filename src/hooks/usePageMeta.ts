import { useEffect } from 'react';

const FALLBACK_TITLE = 'Neon Noir Casino';
const FALLBACK_DESC  = 'Neon Noir Casino — Cyberpunk iGaming Experience';

/**
 * Sets document.title and <meta name="description"> for the current page.
 * Restores the site-wide fallbacks when the component unmounts.
 *
 * Uses only standard DOM APIs — no third-party head-management library.
 */
export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;

    let el = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', 'description');
      document.head.appendChild(el);
    }
    el.setAttribute('content', description);

    return () => {
      document.title = FALLBACK_TITLE;
      const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', FALLBACK_DESC);
    };
  }, [title, description]);
}
