import { test, expect } from '../support/test.js'
import { asegurarTipoServicio, cargarCatalogos } from '../support/catalogos.js'
import { crearServicio, presupuestarSolicitud } from '../support/fixtures.js'
import { crearArtista, crearCliente, iniciarAdmin } from '../support/usuarios.js'
import { sembrarSesion } from '../support/sesion.js'

test.describe('Servicio a medida', () => {
  test('el cliente solicita, el artista presupuesta y el cliente paga la seña', async ({
    page,
    api,
  }) => {
    const artista = await crearArtista(api)
    const catalogos = await cargarCatalogos(artista.api)
    const admin = await iniciarAdmin(api)
    const tipoServicio = await asegurarTipoServicio(admin.api, catalogos)

    const servicio = await crearServicio(artista.api, {
      ...catalogos,
      tipoServicio,
    })

    const cliente = await crearCliente(api)
    await sembrarSesion(page, cliente)

    // Detalle del servicio -> iniciar solicitud.
    await page.goto(`/servicios/${servicio.idServicio}`)
    await expect(page.getByText(servicio.nombre).first()).toBeVisible()
    await page.getByTestId('solicitar-servicio').click()
    await page.waitForURL(
      (url) => url.pathname === `/servicios/${servicio.idServicio}/solicitar`,
    )

    // Paso 1: aceptar términos del servicio.
    await page
      .getByRole('checkbox', { name: /acepto los términos y condiciones/i })
      .check()
    await page.getByTestId('continuar-solicitud').click()

    // Paso 2: cantidad de dibujos (queda el valor por defecto: 1).
    await page.getByTestId('continuar-solicitud').click()

    // Paso 3: nombre del dibujo y respuesta obligatoria del formulario.
    await page.getByTestId('nombre-dibujo').fill('Retrato de prueba e2e')
    await page
      .getByPlaceholder(/escribí tu respuesta/i)
      .fill('Quiero un retrato de mi personaje con fondo simple.')
    await page.getByTestId('continuar-solicitud').click()

    // Paso 5: revisión y envío. Capturamos la respuesta para obtener el id.
    await expect(page.getByTestId('enviar-solicitud')).toBeVisible()
    const [respuesta] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.request().method() === 'POST' &&
          new URL(res.url()).pathname === '/api/solicitudes-servicio',
      ),
      page.getByTestId('enviar-solicitud').click(),
    ])

    expect(respuesta.status()).toBe(201)
    const solicitud = await respuesta.json()
    await expect(page.getByText('Solicitud enviada')).toBeVisible()

    // El artista arma el presupuesto por API (su formulario es complejo y no
    // es el objeto de este test).
    await presupuestarSolicitud(artista.api, solicitud.idSolicitud)

    // El cliente paga la seña con el proveedor simulado.
    await page.goto(`/solicitudes/${solicitud.idSolicitud}/pagar`)
    await page.getByTestId('pagar-presupuesto').click()

    await expect(page.getByRole('heading', { name: /pago pendiente/i })).toBeVisible()
    await page.getByTestId('confirmar-pago-simulado').click()

    await page.waitForURL(/\/pedidos\/\d+$/)
    const idPedido = Number(page.url().match(/\/pedidos\/(\d+)$/)[1])

    await expect(page.getByText(`Pedido #${idPedido}`)).toBeVisible()

    await expect
      .poll(
        async () => {
          const pedido = await cliente.api.json('get', `/api/pedidos/${idPedido}`)
          return pedido.estado
        },
        { timeout: 15_000 },
      )
      .toBe('EN_CURSO')
  })
})
