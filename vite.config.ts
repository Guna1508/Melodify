import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'
import { devFunctions } from './devFunctions'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devFunctions()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // Only scan the real app entry (not playwright-report/index.html). A failed scan makes
  // Vite discover dependencies late and force a full page reload while you are typing.
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    watch: { ignored: ['**/playwright-report/**', '**/test-results/**'] },
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          query: ['@tanstack/react-query'],
          ui: ['lucide-react', 'framer-motion', 'clsx', 'tailwind-merge'],
          forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
  },
})