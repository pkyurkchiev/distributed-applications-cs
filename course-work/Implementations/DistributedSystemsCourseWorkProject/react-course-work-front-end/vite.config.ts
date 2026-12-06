import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5035,
    proxy: {
      '/api': {
        target: 'http://localhost:5034',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})