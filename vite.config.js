import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Only these reach the browser. Vercel also sets VITE_VERCEL_* with the last commit's author and message.
  envPrefix: ['VITE_CLERK_', 'VITE_CONVEX_'],
})
