import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The dev server is the single public origin: it serves the storefront (/),
// the admin website (/admin) and proxies the API + uploaded photographs to the
// `api` service, so sessions work with same-origin cookies.
const sandboxDomain = process.env.BASE44_SANDBOX_HOST_DOMAIN
const apiTarget = process.env.API_URL || 'http://api:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    // Preview requests arrive with Host: <port>-<sandbox id>.<sandbox domain>.
    allowedHosts: sandboxDomain ? ['.' + sandboxDomain] : undefined,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
      '/uploads': { target: apiTarget, changeOrigin: true },
    },
  },
})
