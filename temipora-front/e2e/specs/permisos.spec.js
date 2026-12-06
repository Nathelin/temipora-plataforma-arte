import { test, expect } from '../support/test.js'
import { crearArtista, crearCliente, iniciarAdmin } from '../support/usuarios.js'
import { sembrarSesion } from '../support/sesion.js'

async function irA(page, ruta, pathEsperado) {
  await page.goto(ruta)
  await page.waitForURL((url) => url.pathname === pathEsperado)
  expect(new URL(page.url()).pathname).toBe(pathEsperado)
}

test.describe('Permisos por rol', () => {
  test('el visitante que entra a una ruta de admin termina en el login', async ({
    page,
  }) => {
    await irA(page, '/admin', '/login')
  })

  test('el admin no puede entrar al panel de artista', async ({ page, api }) => {
    const admin = await iniciarAdmin(api)
    await sembrarSesion(page, admin)

    await irA(page, '/panel/servicios', '/')
  })

  test('el cliente no puede entrar a las rutas de admin ni al panel de artista', async ({
    page,
    api,
  }) => {
    const cliente = await crearCliente(api)
    await sembrarSesion(page, cliente)

    await irA(page, '/admin', '/')
    await irA(page, '/panel/servicios', '/')
  })

  test('el artista puede entrar a su panel pero no al admin', async ({
    page,
    api,
  }) => {
    const artista = await crearArtista(api)
    await sembrarSesion(page, artista)

    await irA(page, '/admin', '/')
    await irA(page, '/panel/servicios', '/panel/servicios')
  })

  test('el admin puede entrar al resumen de administración', async ({
    page,
    api,
  }) => {
    const admin = await iniciarAdmin(api)
    await sembrarSesion(page, admin)

    await page.goto('/admin')
    await page.waitForURL((url) => url.pathname === '/admin')

    await expect(page.getByRole('heading', { name: /^resumen$/i })).toBeVisible()
  })

  test('el cliente puede abrir el carrito y el artista también', async ({
    page,
    api,
  }) => {
    const cliente = await crearCliente(api)
    await sembrarSesion(page, cliente)
    await irA(page, '/carrito', '/carrito')

    const artista = await crearArtista(api)
    await sembrarSesion(page, artista)
    await irA(page, '/carrito', '/carrito')
  })
})
