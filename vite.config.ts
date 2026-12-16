import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Images stay files, never base64 in the JS: the smallest srcset variants are only 1–2 KB.
    assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
  },
})
