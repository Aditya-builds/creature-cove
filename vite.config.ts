import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    // Three and Rapier are single runtimes the first view needs. Splitting them
    // keeps the app chunk small; the limit matches those library payloads.
    // Rapier inlines its WASM runtime (~2.2 MB). It is loaded on demand
    // with the collider and is not part of the first render chunk.
    chunkSizeWarningLimit: 2400,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules\/(react|react-dom|scheduler|zustand)\// },
            { name: 'three', test: /node_modules\/(three|@react-three\/fiber|@react-three\/drei)\// },
            { name: 'rapier', test: /node_modules\/(@react-three\/rapier|@dimforge)\// },
          ],
        },
      },
    },
  },
});
