import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { contentPlugin } from './vite/content-plugin.ts'

const src = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [contentPlugin(), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': src,
    },
  },
  build: {
    target: 'es2022',
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
})
