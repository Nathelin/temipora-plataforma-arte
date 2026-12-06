/**
 * Catálogos maestros que siembra Flyway. Las pruebas no los crean: solo
 * eligen una fila activa de cada uno para armar los fixtures.
 */
export async function cargarCatalogos(api) {
  const [medios, tiposProducto, derechos, tiposCampo, tiposServicio] =
    await Promise.all([
      api.json('get', '/api/medios'),
      api.json('get', '/api/tipos-producto'),
      api.json('get', '/api/derechos-termino'),
      api.json('get', '/api/tipos-campo'),
      api.json('get', '/api/tipos-servicio'),
    ])

  const medioDigital = medios.find((medio) => medio.tipoEntrega === 'DIGITAL')
  const derechoSimple = derechos.find((derecho) => !derecho.requierePiezaUnica)

  return {
    medios,
    tiposProducto,
    derechos,
    tiposServicio,
    medio: medioDigital || medios[0],
    tipoProducto: tiposProducto[0],
    derecho: derechoSimple || derechos[0],
    tipoCampo: Object.fromEntries(
      tiposCampo.map((tipo) => [tipo.codigo, tipo]),
    ),
  }
}

/** Crea un tipo de servicio con el admin si el catálogo está vacío. */
export async function asegurarTipoServicio(adminApi, catalogos) {
  if (catalogos.tiposServicio.length > 0) {
    return catalogos.tiposServicio[0]
  }

  const tipo = await adminApi.json('post', '/api/admin/tipos-servicio', {
    data: {
      nombre: 'Ilustración e2e',
      descripcion: 'Tipo creado por la suite e2e',
      observaciones: 'Fixture',
    },
  })

  catalogos.tiposServicio.push(tipo)
  return tipo
}
