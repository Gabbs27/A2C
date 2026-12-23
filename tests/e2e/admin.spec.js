import { test, expect } from '@playwright/test'

// El panel contra un Supabase simulado: ninguna petición sale a internet.
const ID = '11111111-1111-4111-8111-111111111111'
const USER = { id: '22222222-2222-4222-8222-222222222222', aud: 'authenticated', role: 'authenticated', email: 'admin@prueba.test' }

/** Simula auth y REST; devuelve las escrituras que recibe el "servidor". */
async function mockBackend(page, { failWrites = false } = {}) {
  const writes = []
  // Registro antiguo: valores escritos con mayúsculas y acentos
  let vehicle = {
    id: ID, brand: 'Toyota', model: 'Fortuner', year: 2024, price_usd: 55000, mileage: 12000,
    fuel_type: 'Diesel', transmission: 'Automática', body_type: 'SUV', condition: 'Usado',
    status: 'disponible', doors: 4, featured: true, features: ['Sunroof'],
    created_at: '2026-12-01T12:00:00Z', vehicle_images: [],
  }
  const json = (route, body, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })

  await page.route('https://backend-de-prueba.supabase.co/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    if (url.pathname === '/auth/v1/token') {
      const { password } = request.postDataJSON()
      if (password !== 'clave-de-prueba') {
        return json(route, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400)
      }
      return json(route, {
        access_token: 'token', refresh_token: 'refresh', token_type: 'bearer',
        expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: USER,
      })
    }
    if (url.pathname.startsWith('/auth/')) return json(route, USER)
    if (url.pathname.startsWith('/storage/')) return json(route, [])
    if (method !== 'GET') {
      const body = request.postDataJSON()
      writes.push({ method, table: url.pathname.split('/').pop(), body })
      if (failWrites) return json(route, { message: 'permiso denegado' }, 403)
      if (method === 'PATCH') vehicle = { ...vehicle, ...body }
      if (method === 'DELETE') vehicle = null
      return json(route, { id: ID })
    }
    if (url.pathname.endsWith('/exchange_rates')) {
      return json(route, [{ usd_to_dop: 61.25, updated_at: '2026-12-10T12:00:00Z' }])
    }
    if (url.pathname.endsWith('/vehicle_images')) return json(route, [])
    const wantsOne = request.headers().accept?.includes('vnd.pgrst.object')
    return json(route, wantsOne ? vehicle : [vehicle].filter(Boolean))
  })
  return writes
}

async function signIn(page, password = 'clave-de-prueba') {
  await page.goto('admin')
  await page.getByLabel('Correo electrónico').fill(USER.email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

test('sin sesión pide entrar, y explica una clave incorrecta', async ({ page }) => {
  await mockBackend(page)
  await signIn(page, 'otra')
  await expect(page.getByRole('alert')).toContainText(/no coinciden/i)
  await expect(page).toHaveURL(/admin\/login/)
})

test('cambiar el estado se guarda', async ({ page }) => {
  const writes = await mockBackend(page)
  await signIn(page)
  const status = page.getByLabel('Estado del Toyota Fortuner')
  await expect(status).toHaveValue('disponible')
  await status.selectOption('vendido')
  await expect(status).toBeEnabled()
  await expect(status).toHaveValue('vendido')
  expect(writes).toEqual([{ method: 'PATCH', table: 'vehicles', body: { status: 'vendido' } }])
  await expect(page.getByText('Vendidos (1)')).toBeVisible()
})

test('si el servidor rechaza el cambio, vuelve al estado anterior y avisa', async ({ page }) => {
  await mockBackend(page, { failWrites: true })
  await signIn(page)
  const status = page.getByLabel('Estado del Toyota Fortuner')
  await status.selectOption('vendido')
  await expect(page.getByRole('alert')).toContainText(/no se cambió el estado/i)
  await expect(status).toHaveValue('disponible')
})

test('editar un registro antiguo no pierde sus datos', async ({ page }) => {
  const writes = await mockBackend(page)
  await signIn(page)
  await page.getByRole('link', { name: /editar toyota fortuner/i }).click()
  await expect(page.getByLabel('Transmisión')).toHaveValue('automatica')
  await expect(page.getByLabel('Tipo', { exact: true })).toHaveValue('suv')
  await expect(page.getByLabel('Combustible')).toHaveValue('diesel')

  await page.getByLabel('Precio (US$)').fill('53900')
  await page.getByRole('button', { name: 'Cámara de reversa' }).click()
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page).toHaveURL(/\/admin$/)
  expect(writes).toHaveLength(1)
  expect(writes[0].body).toMatchObject({
    price_usd: 53900, transmission: 'automatica', body_type: 'suv', fuel_type: 'diesel',
    condition: 'usado', features: ['Sunroof', 'Cámara de reversa'],
  })
  await expect(page.getByText('US$53,900')).toBeVisible()
})

test('eliminar pide confirmación', async ({ page }) => {
  const writes = await mockBackend(page)
  await signIn(page)
  await page.getByRole('button', { name: 'Eliminar Toyota Fortuner' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialog).toHaveCount(0)
  expect(writes).toEqual([])

  await page.getByRole('button', { name: 'Eliminar Toyota Fortuner' }).click()
  await dialog.getByRole('button', { name: 'Eliminar' }).click()
  await expect(page.getByText(/aún no hay vehículos/i)).toBeVisible()
  expect(writes.map((w) => w.method)).toEqual(['DELETE'])
})

test('guardar la tasa del dólar', async ({ page }) => {
  const writes = await mockBackend(page)
  await signIn(page)
  await page.getByLabel(/nueva tasa/i).fill('62.10')
  await page.getByRole('button', { name: 'Guardar tasa' }).click()
  await expect(page.getByRole('status').filter({ hasText: /tasa guardada/i })).toBeVisible()
  await expect(page.getByText('RD$62.10')).toBeVisible()
  expect(writes[0]).toMatchObject({ table: 'exchange_rates', body: { usd_to_dop: 62.1 } })
})

test('el panel cabe en un teléfono', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await mockBackend(page)
  await signIn(page)
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await expect(page.getByLabel('Estado del Toyota Fortuner')).toBeVisible()
  expect(await overflow()).toBeLessThanOrEqual(1)
  await page.getByRole('link', { name: /editar toyota fortuner/i }).click()
  await expect(page.getByLabel('Modelo')).toHaveValue('Fortuner')
  expect(await overflow()).toBeLessThanOrEqual(1)
  await context.close()
})
