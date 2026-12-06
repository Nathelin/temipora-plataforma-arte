import { test, expect } from '../support/test.js'
import { crearCliente, sufijo } from '../support/usuarios.js'
import { cerrarSesionUI, iniciarSesionUI } from '../support/sesion.js'
import { PASSWORD } from '../support/entorno.js'

test.describe('Autenticación', () => {
  test('el login vuelve a la ruta protegida que se quería abrir', async ({
    page,
    api,
  }) => {
    const cliente = await crearCliente(api)

    await page.goto('/carrito')
    await page.waitForURL((url) => url.pathname === '/login')

    await page.getByLabel(/nombre de usuario/i).fill(cliente.nombreUsuario)
    await page.getByLabel(/contrase/i).fill(PASSWORD)
    await page.getByRole('button', { name: /^iniciar sesión$/i }).click()

    await page.waitForURL((url) => url.pathname === '/carrito')
    await expect(page.getByRole('heading', { name: /tu carrito/i })).toBeVisible()
  })

  test('credenciales inválidas muestran un error y no inician sesión', async ({
    page,
  }) => {
    await page.goto('/login')

    await page.getByLabel(/nombre de usuario/i).fill(`noexiste${sufijo()}`)
    await page.getByLabel(/contrase/i).fill(PASSWORD)
    await page.getByRole('button', { name: /^iniciar sesión$/i }).click()

    await expect(
      page.getByText(/usuario o contraseña incorrecta/i),
    ).toBeVisible()
    await expect(page).toHaveURL(/\/login$/)
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull()
  })

  test('al cerrar sesión se borra el token y se protege el carrito', async ({
    page,
    api,
  }) => {
    const cliente = await crearCliente(api)

    await iniciarSesionUI(page, {
      nombreUsuario: cliente.nombreUsuario,
      contrasenia: PASSWORD,
    })
    await page.waitForURL((url) => url.pathname === '/explorar')

    await cerrarSesionUI(page)

    await page.waitForURL((url) => url.pathname === '/login')
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull()

    await page.goto('/carrito')
    await page.waitForURL(
      (url) => url.pathname === '/login' && url.searchParams.get('redirect') === '/carrito',
    )
  })
})
