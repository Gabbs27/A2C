import { test, expect } from '@playwright/test'

// Sin backend la app sirve el inventario de demostración (12 vehículos con
// ids estables, ver src/lib/demoData.js).
const isMobile = (testInfo) => testInfo.project.name === 'mobile'
const cards = (page) => page.locator('.v-card:not(.v-card--skeleton)')
const waMessage = async (link) =>
  new URL(await link.getAttribute('href')).searchParams.get('text')

// Se compara con clientWidth: en móvil innerWidth crece con el contenido y
// ocultaría justo el desborde que se busca.
const overflowOf = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** En el teléfono los filtros están en una hoja; en escritorio, a la vista. */
const openFilters = async (page, testInfo) => {
  if (isMobile(testInfo)) await page.getByRole('button', { name: /^filtros/i }).click()
}

test.describe('Portada', () => {
  test('buscar por cuota lleva al inventario ya filtrado', async ({ page }) => {
    await page.goto('')
    await expect(page).toHaveTitle(/A2C/)
    await expect(cards(page).first()).toBeVisible()

    await page.getByRole('radio', { name: 'Jeepetas' }).check()
    const button = page.getByRole('button', { name: /^ver \d+ vehículos?$/i })
    const count = (await button.innerText()).match(/\d+/)[0]
    await button.click()

    await expect(page).toHaveURL(/inventario\?.*body_type=suv.*cuota_max=1250/)
    await expect(cards(page)).toHaveCount(Number(count))
    await expect(page.getByRole('button', { name: /hasta us\$1,250 al mes/i })).toBeVisible()
  })

  test('al mover la cuota cambian el carro y el color de la página', async ({ page }) => {
    await page.goto('')
    const car = page.locator('.stage__car-name')
    const toneOf = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--tone-h'))
    await expect(car).toHaveText('BMW M4 Competition 2018')
    await expect.poll(toneOf).not.toBe('')
    const before = await toneOf()

    await page.getByRole('slider', { name: 'Cuota al mes' }).fill('500')
    await expect(car).toHaveText('Toyota Corolla LE 2021')
    await expect.poll(toneOf).not.toBe(before)
    await expect(page.getByRole('button', { name: /^ver 1 vehículo$/i })).toBeVisible()
  })

  test('la barra no se mueve al cambiar de carro', async ({ page }) => {
    await page.goto('')
    const slider = page.getByRole('slider', { name: 'Cuota al mes' })
    const car = page.locator('.stage__car-name')
    await expect(car).toHaveText('BMW M4 Competition 2018')
    const top = () => slider.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))
    const before = await top()
    // Nombres de una y de dos líneas
    for (const [amount, name] of [['500', /Corolla/], ['800', /Tacoma/], ['3150', /AMG/]]) {
      await slider.fill(amount)
      await expect(car).toHaveText(name)
      expect(await top()).toBe(before)
    }
  })

  test('si no hay ninguno así, enseña el más cercano y ofrece pedirlo', async ({ page }) => {
    await page.goto('')
    await expect(cards(page).first()).toBeVisible()
    await page.getByRole('radio', { name: 'Coupés' }).check()
    await page.getByRole('slider', { name: 'Cuota al mes' }).fill('600')
    await expect(page.locator('.stage__car')).toContainText('Lo más cercano')
    await expect(page.locator('.stage__car-name')).toContainText('BMW M4')
    const ask = page.getByRole('link', { name: /pídelo por whatsapp/i })
    await expect(ask).toBeVisible()
    expect(await waMessage(ask)).toMatch(/coupés con cuota de hasta US\$600 al mes/)
  })

  test('vender: el mensaje de WhatsApp lleva los datos del carro', async ({ page, context }) => {
    // Sin salir a internet: basta con ver qué dirección se abre
    await context.route(/wa\.me|whatsapp\.com/, (route) => route.fulfill({ body: 'ok' }))
    await page.goto('')
    const form = page.locator('#vender form')
    await form.getByLabel('Marca y modelo').fill('Honda Civic')
    await form.getByLabel('Año').fill('2019')
    const opened = page.waitForEvent('popup')
    await form.getByRole('button', { name: /pedir oferta/i }).click()
    const popup = await opened
    await popup.waitForURL(/wa\.me/)
    const text = new URL(popup.url()).searchParams.get('text')
    expect(text).toContain('Honda Civic')
    expect(text).toContain('del 2019')
  })

  test('el enlace para saltar al contenido es lo primero con Tab', async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo), 'WebKit no enfoca enlaces con Tab')
    await page.goto('')
    await expect(page.locator('.stage')).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(page.locator('.skip-nav')).toBeFocused()
  })

  test('en el teléfono el menú abre, navega y se cierra', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo), 'Solo teléfono')
    await page.goto('')
    await page.getByRole('button', { name: 'Menú' }).click()
    await page.getByRole('navigation', { name: 'Menú' }).getByRole('link', { name: 'Contacto' }).click()
    await expect(page.locator('#menu-movil')).toBeHidden()
    await expect(page.locator('#contacto h2')).toBeInViewport()
  })
})

for (const path of ['', 'inventario', 'vehiculo/demo-amg-gt', 'comparar?ids=demo-amg-gt,demo-bmw-m4,demo-corolla', 'admin/login']) {
  test(`sin desplazamiento horizontal ni errores: /${path.split('?')[0]}`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      // Las fotos y el mapa dependen de la red, no de la app
      if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text())
    })
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await overflowOf(page)).toBeLessThanOrEqual(1)
    expect(errors).toEqual([])
  })
}

test.describe('Inventario', () => {
  test('buscar, quitar el filtro y limpiar', async ({ page }) => {
    await page.goto('inventario')
    await expect(cards(page)).toHaveCount(12)
    // Las fotos se ven (antes quedaban con opacity: 0)
    await expect(cards(page).first().locator('img')).toHaveCSS('opacity', '1')

    await page.getByPlaceholder(/buscar/i).fill('mercedes')
    await expect(cards(page).filter({ hasNotText: /mercedes/i })).toHaveCount(0)
    await expect(cards(page).first()).toBeVisible()

    await page.getByPlaceholder(/buscar/i).fill('zzz-sin-resultados')
    await expect(cards(page)).toHaveCount(0)
    await page.locator('.empty-state').getByRole('button', { name: /limpiar/i }).click()
    await expect(cards(page)).toHaveCount(12)
    await expect(page.getByPlaceholder(/buscar/i)).toHaveValue('')
  })

  test('el filtro de disponibilidad oculta los vendidos', async ({ page }, testInfo) => {
    await page.goto('inventario')
    await expect(cards(page)).toHaveCount(12)
    await openFilters(page, testInfo)
    await page.getByLabel('Disponibilidad').selectOption('disponible')
    if (isMobile(testInfo)) {
      await page.getByRole('button', { name: /^ver \d+ vehículos$/i }).click()
      await expect(page.locator('dialog')).toHaveCount(0)
    }
    await expect(cards(page).filter({ hasText: /vendido|reservado/i })).toHaveCount(0)
    await expect(cards(page).first()).toBeVisible()
  })

  test('volver de una ficha conserva filtros y posición', async ({ page, browserName }) => {
    await page.goto('inventario?body_type=suv')
    const last = cards(page).last()
    await expect(last).toBeVisible()
    if (browserName === 'chromium') {
      // En un equipo lento el navegador recorta el scroll al cambiar de página
      // antes de que React limpie los efectos: así se perdía la posición.
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
    }
    await last.scrollIntoViewIfNeeded()
    const before = await page.evaluate(() => window.scrollY)
    expect(before).toBeGreaterThan(200)
    await last.getByRole('link').click()
    await expect(page.getByRole('heading', { name: /especificaciones/i })).toBeVisible()
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(50)
    await page.goBack()
    await expect(page).toHaveURL(/body_type=suv/)
    await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(80)
  })

  test('comparar: avisa del máximo y abre la comparación', async ({ page }) => {
    await page.goto('inventario')
    const boxes = page.getByRole('checkbox', { name: /comparar/i })
    await boxes.nth(0).check()
    const bar = page.getByRole('region', { name: 'Comparación' })
    await expect(bar).toContainText(/elige otro/i)
    await boxes.nth(1).check()
    await boxes.nth(2).check()
    await expect(bar).toContainText(/máximo/i)
    await expect(boxes.nth(3)).toBeDisabled()

    await bar.getByRole('link', { name: 'Comparar' }).click()
    await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(4) // 3 carros y "Equipamiento"
  })
})

test.describe('Ficha', () => {
  test('datos, galería y contacto', async ({ page }, testInfo) => {
    await page.goto('vehiculo/demo-amg-gt')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/AMG GT R/)
    await expect(page.getByText('US$148,500').first()).toBeVisible()
    await expect(page.getByText(/577 HP/).first()).toBeVisible()

    const message = await waMessage(page.getByRole('link', { name: /preguntar por whatsapp/i }))
    expect(message).toContain('AMG GT R 2020')
    expect(message).toContain('/vehiculo/demo-amg-gt')

    const photo = page.locator('.gallery__main img')
    await page.getByRole('button', { name: 'Foto siguiente' }).click()
    await expect(photo).toHaveAttribute('alt', /foto 2 de/)
    await page.locator('.gallery__zoom').click()
    const lightbox = page.getByRole('dialog', { name: /fotos de/i })
    await expect(lightbox).toBeVisible()
    if (!isMobile(testInfo)) {
      await page.keyboard.press('ArrowRight')
      await expect(lightbox.getByText(/^3 de/)).toBeVisible()
    }
    await page.keyboard.press('Escape')
    await expect(lightbox).toHaveCount(0)
  })

  test('la barra de contacto solo aparece si el botón de la página no se ve', async ({ page }) => {
    await page.goto('vehiculo/demo-corolla')
    const bar = page.locator('.detail-bar')
    const main = page.getByRole('link', { name: /preguntar por whatsapp/i })
    await main.scrollIntoViewIfNeeded()
    await expect(bar).toBeHidden()
    await page.getByRole('heading', { name: 'Ajusta tu cuota' }).scrollIntoViewIfNeeded()
    await expect(bar).toBeVisible()
    await expect(bar.getByRole('link', { name: /whatsapp/i })).toBeVisible()
  })

  test('la calculadora responde al plazo', async ({ page }) => {
    await page.goto('vehiculo/demo-corolla')
    const calc = page.getByRole('region', { name: 'Ajusta tu cuota' })
    await expect(calc.getByText('US$461')).toBeVisible()
    await calc.getByText('60', { exact: true }).click()
    await expect(calc.getByText('US$461')).toHaveCount(0)
  })

  test('un enlace viejo explica qué pasó y ofrece salida', async ({ page }) => {
    await page.goto('vehiculo/demo-no-existe')
    await expect(page.getByText('Vehículo no encontrado')).toBeVisible()
    await expect(page.getByRole('link', { name: /ver el inventario/i })).toBeVisible()
  })
})

test('comparador: solo diferencias y quitar uno', async ({ page }) => {
  await page.goto('comparar?ids=demo-amg-gt,demo-bmw-m4')
  const table = page.getByRole('table')
  await expect(table.getByRole('rowheader', { name: 'Combustible' })).toBeVisible()
  await page.getByLabel(/solo las diferencias/i).check()
  await expect(table.getByRole('rowheader', { name: 'Combustible' })).toHaveCount(0)
  await expect(table.getByRole('rowheader', { name: 'Precio' })).toBeVisible()
  await page.getByRole('button', { name: /quitar bmw/i }).click()
  await expect(page).toHaveURL(/ids=demo-amg-gt$/)
})

test('ruta inexistente: 404 con salida al inventario', async ({ page }) => {
  await page.goto('ruta-inexistente')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/no existe/i)
  await expect(page.getByRole('link', { name: 'Ver el inventario' })).toHaveAttribute('href', /\/inventario$/)
  // Una página que no existe no declara canónica
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})
