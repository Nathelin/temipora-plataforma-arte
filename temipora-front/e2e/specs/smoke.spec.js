import { test, expect } from '../support/test.js'

test.describe('Smoke', () => {
  test('la landing pública carga', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/temipora/i)
    await expect(
      page.getByRole('heading', { name: /arte que se/i }),
    ).toBeVisible()
  })

  test('la pantalla de login muestra sus campos', async ({ page }) => {
    await page.goto('/login')

    await expect(
      page.getByRole('heading', { name: /inicia sesión/i }),
    ).toBeVisible()
    await expect(page.getByLabel(/nombre de usuario/i)).toBeVisible()
    await expect(page.getByLabel(/contrase/i)).toBeVisible()
    await expect(
      page.getByRole('button', { name: /^iniciar sesión$/i }),
    ).toBeVisible()
  })

  test('la API responde y los catálogos públicos están sembrados', async ({
    api,
  }) => {
    const [tiposServicio, medios, tiposProducto] = await Promise.all([
      api.json('get', '/api/tipos-servicio'),
      api.json('get', '/api/medios'),
      api.json('get', '/api/tipos-producto'),
    ])

    expect(Array.isArray(tiposServicio)).toBe(true)
    expect(medios.length).toBeGreaterThan(0)
    expect(tiposProducto.length).toBeGreaterThan(0)
  })
})
