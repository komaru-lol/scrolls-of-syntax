import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { toolchainPayloadPlugin } from './scripts/vite-plugin-toolchain';

/**
 * Cross-origin isolation is required so the Emception worker can use
 * SharedArrayBuffer for its stdin channel. Applied to dev + preview; for
 * static hosting see `public/coi-serviceworker.js` (registered in index.html).
 */
const coiHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'cross-origin',
};

export default defineConfig({
  plugins: [react(), tailwindcss(), toolchainPayloadPlugin()],
  server: { headers: coiHeaders, port: 5173 },
  preview: { headers: coiHeaders, port: 4173 },
  worker: { format: 'es' },
  optimizeDeps: {
    // The browser adapter resolves its Web Worker with
    // `new Worker(new URL('./worker-entry', import.meta.url))`; pre-bundling
    // rewrites that URL into `.vite/deps` where the entry does not exist.
    exclude: ['emception', '@gameguild/emception-browser', '@gameguild/emception-xterm'],
  },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  resolve: { alias: { '@': new URL('./src/', import.meta.url).pathname } },
});
