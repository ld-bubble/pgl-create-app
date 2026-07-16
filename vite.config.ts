import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `host: true` so the app is reachable when the Reverse preview sandbox
// serves it on a non-localhost interface.
//
// PGlite ships a WASM build that Vite's dep pre-bundler mishandles, so exclude
// it from optimizeDeps (the documented PGlite + Vite setup).
export default defineConfig({
  plugins: [react()],
  server: { host: true },
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
});
