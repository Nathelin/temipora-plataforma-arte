import { request } from '@playwright/test'

import { API_URL } from './entorno.js'

/**
 * Cliente HTTP mínimo para preparar datos por API.
 *
 * Los tests usan la API real (no inserts SQL) para que las precondiciones
 * respeten las mismas validaciones y reglas que usa la aplicación.
 */
export class ApiCliente {
  constructor(contexto, token = '') {
    this.contexto = contexto
    this.token = token
  }

  /** Devuelve un cliente que comparte el contexto pero manda otro token. */
  conToken(token) {
    return new ApiCliente(this.contexto, token)
  }

  async pedir(metodo, ruta, opciones = {}) {
    const { data, multipart, headers, ...resto } = opciones
    return this.contexto[metodo](ruta, {
      ...resto,
      data,
      multipart,
      headers: {
        Accept: 'application/json',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        ...headers,
      },
    })
  }

  async respuesta(metodo, ruta, opciones = {}) {
    return this.pedir(metodo, ruta, opciones)
  }

  async json(metodo, ruta, opciones = {}) {
    const respuesta = await this.pedir(metodo, ruta, opciones)
    if (!respuesta.ok()) {
      const cuerpo = await respuesta.text()
      throw new Error(
        `${metodo.toUpperCase()} ${ruta} devolvió ${respuesta.status()}: ${cuerpo}`,
      )
    }
    if (respuesta.status() === 204) return null
    return respuesta.json()
  }

  get(ruta, opciones) {
    return this.pedir('get', ruta, opciones)
  }

  post(ruta, opciones) {
    return this.pedir('post', ruta, opciones)
  }

  put(ruta, opciones) {
    return this.pedir('put', ruta, opciones)
  }

  delete(ruta, opciones) {
    return this.pedir('delete', ruta, opciones)
  }
}

export async function crearApi() {
  const contexto = await request.newContext({ baseURL: API_URL })
  return {
    api: new ApiCliente(contexto),
    cerrar: () => contexto.dispose(),
  }
}
