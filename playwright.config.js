import { defineConfig, devices } from '@playwright/test'

/**
 * E2E de A2C. baseURL termina en / para que page.goto('inventario') resuelva
 * bajo /A2C/: navegar siempre con rutas relativas.
 *
 * Con PW_CHANNEL=chrome se usa el Chrome instalado en vez de los navegadores
 * de Playwright (el proyecto "mobile" corre entonces en Chrome, no en WebKit).
 */
const channel = process.env.PW_CHANNEL
const browser = channel ? { channel, defaultBrowserType: 'chromium' } : {}

// Puertos propios: 5173 suele estar ocupado por el server de otro proyecto
const PORTS = { demo: 4183, backend: 4184 }
const url = (port) => `http://localhost:${port}/A2C/`

const server = (port, env) => ({
  command: `npm run dev -- --port ${port} --strictPort`,
  url: url(port),
  reuseExistingServer: !process.env.CI,
  stdout: 'ignore',
  stderr: 'pipe',
  timeout: 60_000,
  env: { ...process.env, ...env },
})

const BACKEND_SPECS = /(backend|admin)\.spec\.js/

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: url(PORTS.demo),
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], ...browser },
      testIgnore: BACKEND_SPECS,
    },
    {
      name: 'mobile',
      use: { ...devices['iPhone 13'], ...browser },
      testIgnore: BACKEND_SPECS,
    },
    {
      // Server con credenciales de Supabase falsas: los tests interceptan
      // todas las peticiones, el host nunca se contacta.
      name: 'backend',
      testMatch: BACKEND_SPECS,
      use: { ...devices['Desktop Chrome'], ...browser, baseURL: url(PORTS.backend) },
    },
  ],

  webServer: [
    // Sin credenciales: inventario de demostración
    server(PORTS.demo, { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' }),
    // Vite da prioridad a process.env sobre .env.local
    server(PORTS.backend, {
      VITE_SUPABASE_URL: 'https://backend-de-prueba.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'anon-key-de-prueba',
    }),
  ],
})
