import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  build: {
    chunkSizeWarningLimit: 800,
    // Target modern browsers — smaller output, better tree-shaking
    target: 'es2020',
    // No source maps in production
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          // ── Vendor splits ────────────────────────────────────────────────
          // React runtime — every page needs this, keep it one chunk
          if (id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router-dom/') ||
              id.includes('node_modules/scheduler/')) {
            return 'vendor-react';
          }
          // Framer Motion — used by many pages but not in the critical path
          if (id.includes('node_modules/framer-motion/')) {
            return 'vendor-motion';
          }
          // Supabase — needed once auth resolves
          if (id.includes('node_modules/@supabase/')) {
            return 'vendor-supabase';
          }
          // State management — tiny, keep with react
          if (id.includes('node_modules/zustand/')) {
            return 'vendor-state';
          }
          // Form handling — only auth/admin pages
          if (id.includes('node_modules/react-hook-form/') ||
              id.includes('node_modules/@hookform/') ||
              id.includes('node_modules/zod/')) {
            return 'vendor-forms';
          }
          // Recharts — ONLY used in admin pages (lazy loaded).
          // Do NOT put in manualChunks here: Rollup will include it in the
          // main chunk if any eager import transitively references it.
          // Leaving it out lets Rollup split it automatically with the
          // admin page chunks that actually import it.
          if (id.includes('node_modules/recharts/') ||
              id.includes('node_modules/d3') ||
              id.includes('node_modules/victory-')) {
            return 'vendor-charts';
          }
        },
      },
    },
  },

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    css: true,
    exclude: ['node_modules/**', 'dist/**', 'e2e/**'],
    env: {
      // Provide dummy Supabase credentials for unit tests so createClient()
      // doesn't throw "supabaseUrl is required" when test files transitively
      // import src/lib/supabase.ts without mocking it first.
      VITE_SUPABASE_URL: 'https://placeholder.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'placeholder-anon-key',
    },
  },
});
