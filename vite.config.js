import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const PUBLIC_ROUTES = ['/', '/inventario', '/privacidad', '/terminos']

/**
 * Dirección pública del sitio, sin barra final. De ella salen las canónicas,
 * la imagen al compartir y el sitemap. Vercel la da al construir y pasa sola al
 * dominio propio cuando se añade; VITE_SITE_URL la fija a mano.
 */
function resolveSiteUrl(env) {
  if (env.VITE_SITE_URL) return env.VITE_SITE_URL.replace(/\/+$/, '')
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
  return 'https://a2c-international.vercel.app'
}

/** sitemap.xml y robots.txt con la dirección real del despliegue. */
const searchFiles = (siteUrl) => ({
  name: 'a2c-search-files',
  apply: 'build',
  generateBundle() {
    const urls = PUBLIC_ROUTES.map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`)
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    })
    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source: `User-agent: *\nDisallow: /admin\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    })
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = resolveSiteUrl(env)
  // Así llega también a index.html (%VITE_SITE_URL%) y a import.meta.env
  process.env.VITE_SITE_URL = siteUrl

  return {
    plugins: [react(), searchFiles(siteUrl)],
    // Si quien arranca el server asigna un puerto (PORT), se respeta tal cual
    server: process.env.PORT
      ? { port: Number(process.env.PORT), strictPort: true }
      : undefined,
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'query-vendor': ['@tanstack/react-query'],
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
  }
})
