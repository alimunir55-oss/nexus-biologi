import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' supaya hasil build bisa dibuka dari folder mana pun (pratinjau & hosting)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
