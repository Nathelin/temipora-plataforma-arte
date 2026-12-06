import { ADMIN, PASSWORD } from './entorno.js'

let contador = 0

/** Sufijo único por test. La base se resetea por corrida, no por test. */
export function sufijo() {
  contador += 1
  const tiempo = Date.now().toString(36)
  const azar = Math.random().toString(36).slice(2, 6)
  return `${tiempo}${contador}${azar}`
}

/**
 * Registra un usuario por la API real y devuelve su sesión.
 *
 * Se usa la API (y no el formulario) para preparar precondiciones: el alta de
 * usuarios es un flujo que se prueba aparte y no queremos repetirla en cada
 * caso.
 */
export async function crearUsuario(api, { rol = 'CLIENTE', prefijo = 'e2e' } = {}) {
  const plataforma = await api.json('get', '/api/terminos-plataforma')
  const nombreUsuario = `${prefijo}${sufijo()}`

  const registro = {
    nombreUsuario,
    correo: `${nombreUsuario}@e2e.test`,
    contrasenia: PASSWORD,
    confirmarContrasenia: PASSWORD,
    acceptaTOS: true,
    ...(plataforma?.version != null ? { versionTerminos: plataforma.version } : {}),
    nombre: 'Prueba',
    apellido: 'Prueba',
    fechaNacimiento: '1990-01-01',
    rol,
  }

  await api.json('post', '/api/auth/registrarse', { data: registro })
  return iniciarSesion(api, {
    nombreUsuario,
    contrasenia: PASSWORD,
    rol,
  })
}

/** Login por API y sesión lista para inyectar en el navegador. */
export async function iniciarSesion(api, { nombreUsuario, contrasenia = PASSWORD }) {
  const sesion = await api.json('post', '/api/auth/login', {
    data: { nombreUsuario, contrasenia },
  })

  return {
    nombreUsuario: sesion.NombreUsuario || nombreUsuario,
    token: sesion.token,
    rol: sesion.rol,
    idUsuario: sesion.idUsuario,
    restringido: Boolean(sesion.restringido),
    sesion,
    api: api.conToken(sesion.token),
  }
}

export function crearCliente(api) {
  return crearUsuario(api, { rol: 'CLIENTE', prefijo: 'e2ecli' })
}

export function crearArtista(api) {
  return crearUsuario(api, { rol: 'ARTISTA', prefijo: 'e2eart' })
}

/** El admin lo crea el AdminSeeder al arrancar el backend (base limpia). */
export async function iniciarAdmin(api) {
  const admin = await iniciarSesion(api, {
    nombreUsuario: ADMIN.nombreUsuario,
    contrasenia: ADMIN.contrasenia,
  })

  // El seeder no registra la aceptación de los TOS de plataforma y el filtro
  // bloquea cualquier endpoint autenticado hasta que se acepten.
  const plataforma = await api.json('get', '/api/terminos-plataforma')
  if (plataforma?.version != null) {
    await admin.api.json('post', '/api/terminos-plataforma/aceptar', {
      data: { version: plataforma.version },
    })
  }

  return admin
}
