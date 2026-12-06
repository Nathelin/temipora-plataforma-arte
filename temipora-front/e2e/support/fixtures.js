import { deflateSync } from 'node:zlib'

import { sufijo } from './usuarios.js'

// El backend rechaza publicar dos productos con la misma imagen (mismo
// SHA-256), así que cada llamada genera un PNG válido con píxeles distintos.
// Es una imagen de 2x2 RGB: alcanza para las validaciones de formato y para
// que las retries de Playwright no choquen con un duplicado.
function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc ^= byte
    for (let i = 0; i < 8; i += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function trozoPng(tipo, datos) {
  const largo = Buffer.alloc(4)
  largo.writeUInt32BE(datos.length)
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(cuerpo))
  return Buffer.concat([largo, cuerpo, crc])
}

function pngUnico() {
  const ancho = 2
  const alto = 2

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(ancho, 0)
  ihdr.writeUInt32BE(alto, 4)
  ihdr[8] = 8  // profundidad de bits
  ihdr[9] = 2  // color RGB

  const filas = []
  for (let y = 0; y < alto; y += 1) {
    const fila = Buffer.alloc(1 + ancho * 3)
    for (let x = 0; x < ancho * 3; x += 1) {
      fila[1 + x] = Math.floor(Math.random() * 256)
    }
    filas.push(fila)
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozoPng('IHDR', ihdr),
    trozoPng('IDAT', deflateSync(Buffer.concat(filas))),
    trozoPng('IEND', Buffer.alloc(0)),
  ])
}

function archivoPng() {
  return {
    name: 'e2e.png',
    mimeType: 'image/png',
    buffer: pngUnico(),
  }
}

/** Sube una imagen y devuelve los datos que exige la publicación de producto. */
export function subirImagenProducto(artistaApi) {
  return artistaApi.json('post', '/api/mis-productos/imagenes', {
    multipart: { archivo: archivoPng() },
  })
}

/** Sube una imagen pública (portada / ejemplos de un servicio). */
export async function subirImagenPublica(api) {
  const respuesta = await api.json('post', '/api/upload', {
    multipart: { archivo: archivoPng() },
  })
  return respuesta.url
}

/**
 * Publica un producto digital con una variante y su licencia.
 * El producto queda DISPONIBLE y listo para comprar.
 */
export async function crearProducto(artistaApi, catalogos, { precio = 2500 } = {}) {
  const imagen = await subirImagenProducto(artistaApi)
  const titulo = `Pieza e2e ${sufijo()}`

  const producto = await artistaApi.json('post', '/api/mis-productos', {
    data: {
      idTipoProducto: catalogos.tipoProducto.idTipoProducto,
      idMedio: catalogos.medio.idMedio,
      titulo,
      descripcion: 'Producto creado por la suite end-to-end.',
      imagenes: [
        {
          url: imagen.url,
          sha256: imagen.sha256,
          claveArchivoOriginal: imagen.claveOriginal,
          orden: 0,
        },
      ],
      variantes: [
        {
          nombre: 'Única',
          descripcion: 'Variante de prueba',
          precio,
          stockDisponible: 1,
          estado: 'DISPONIBLE',
          orden: 0,
          urlImagen: imagen.url,
          sha256: imagen.sha256,
          claveArchivoOriginal: imagen.claveOriginal,
        },
      ],
      licencia: {
        idsDerechos: [catalogos.derecho.idDerechoTermino],
        permiteModificaciones: false,
        requiereCredito: false,
        porcentajeRegalia: 0,
      },
    },
  })

  return {
    producto,
    variante: producto.variantes[0],
    titulo,
    urlImagen: imagen.url,
  }
}

/**
 * Publica un servicio con términos válidos y un formulario propio (una
 * pregunta de texto obligatoria), que es lo que consume el flujo de solicitud.
 */
export async function crearServicio(artistaApi, catalogos, { precioBase = 5000 } = {}) {
  const imagen = await subirImagenPublica(artistaApi)

  return artistaApi.json('post', '/api/servicios', {
    data: {
      idTipoServicio: catalogos.tipoServicio.idTipoServicio,
      idMedio: catalogos.medio.idMedio,
      nombre: `Servicio e2e ${sufijo()}`,
      descripcion: 'Servicio creado por la suite end-to-end.',
      precioBase,
      tiempoEntregaValor: 7,
      tiempoEntregaUnidad: 'DIAS',
      cupos: 5,
      imagenPortada: imagen,
      imagenes: [imagen],
      formulario: {
        preguntas: [
          {
            idTipoCampo: catalogos.tipoCampo.TEXTO.idTipoCampo,
            enunciado: 'Describí tu idea',
            ayuda: 'Contanos qué querés que dibuje.',
            obligatoria: true,
            opciones: [],
          },
        ],
      },
      terminos: {
        informacionGeneral: 'Términos de prueba de la suite e2e.',
        derechos: [
          {
            idDerechoTermino: catalogos.derecho.idDerechoTermino,
            disponible: true,
            porcentajeExtra: 0,
          },
        ],
        aceptaPreeminencia: true,
      },
    },
  })
}

/** Crea el presupuesto de una solicitud (lo hace el artista dueño). */
export async function presupuestarSolicitud(artistaApi, idSolicitud) {
  const solicitud = await artistaApi.json(
    'get',
    `/api/solicitudes-servicio/${idSolicitud}`,
  )

  return artistaApi.json(
    'post',
    `/api/solicitudes-servicio/${idSolicitud}/presupuesto`,
    {
      data: {
        tiempoEntregaValor: 7,
        tiempoEntregaUnidad: 'DIAS',
        mensaje: 'Presupuesto de prueba e2e.',
        items: (solicitud.items || []).map((item) => ({
          idItemSolicitud: item.idItemSolicitud,
        })),
        hitos: [
          {
            nombre: 'Seña',
            porcentaje: 50,
            requiereEntrega: false,
          },
          {
            nombre: 'Entrega final',
            porcentaje: 50,
            requiereEntrega: true,
          },
        ],
      },
    },
  )
}
