import { test, expect } from '../support/test.js'
import { cargarCatalogos } from '../support/catalogos.js'
import { crearProducto } from '../support/fixtures.js'
import { crearArtista, crearCliente } from '../support/usuarios.js'
import { sembrarSesion } from '../support/sesion.js'

test.describe('Compra de producto', () => {
  test('el cliente compra un producto, paga y la compra queda pagada', async ({
    page,
    api,
  }) => {
    const artista = await crearArtista(api)
    const catalogos = await cargarCatalogos(artista.api)
    const { producto, titulo } = await crearProducto(artista.api, catalogos, {
      precio: 2500,
    })

    const cliente = await crearCliente(api)
    await sembrarSesion(page, cliente)

    // Detalle público del producto -> agregar al carrito.
    await page.goto(`/productos/${producto.idProducto}`)
    await expect(page.getByText(titulo).first()).toBeVisible()
    await page.getByTestId('comprar-variante').click()

    // El carrito abre el grupo del artista y se puede iniciar el pago.
    await page.waitForURL((url) => url.pathname === '/carrito')
    await page.getByTestId('pagar-grupo').click()

    await page.waitForURL(/\/compras\/\d+$/)
    const idCompra = Number(page.url().match(/\/compras\/(\d+)$/)[1])
    expect(idCompra).toBeGreaterThan(0)

    // En el detalle de compra se inicia el pago simulado y se confirma.
    await expect(page.getByText(`Compra #${idCompra}`)).toBeVisible()
    await page.getByTestId('pagar-grupo').click()
    await expect(page.getByTestId('confirmar-pago-simulado')).toBeVisible()
    await page.getByTestId('confirmar-pago-simulado').click()

    await expect
      .poll(
        async () => {
          const compra = await cliente.api.json('get', `/api/compras/${idCompra}`)
          return compra.grupos?.[0]?.estado
        },
        { timeout: 15_000 },
      )
      .toBe('PAGADO')

    await expect(page.getByText('Pagado').first()).toBeVisible()
  })
})
