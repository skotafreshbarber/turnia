import react from '@vitejs/plugin-react'
import { localAdmin } from './server/local.ts'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localAdmin()],
})
