/**
 * Siembra la sesión que devolvió la API en el localStorage del navegador.
 *
 * Se usa addInitScript para que la sesión exista ya en la primera navegación
 * (el router lee el token antes de montar la vista). Los tests de auth usan el
 * formulario real; los de flujo arrancan con la sesión lista.
 */
export async function sembrarSesion(page, sesion) {
  await page.addInitScript((datos) => {
    localStorage.setItem('token', datos.token || '')
    localStorage.setItem('rol', datos.rol || '')
    localStorage.setItem('nombreUsuario', datos.nombreUsuario || '')
    localStorage.setItem('idUsuario', String(datos.idUsuario ?? ''))
    localStorage.setItem('restringido', datos.restringido ? '1' : '0')
  }, sesion)
}

export async function iniciarSesionUI(page, { nombreUsuario, contrasenia }) {
  await page.goto('/login')
  await page.getByLabel(/nombre de usuario/i).fill(nombreUsuario)
  await page.getByLabel(/contrase/i).fill(contrasenia)
  await page.getByRole('button', { name: /^iniciar sesión$/i }).click()
}

export async function cerrarSesionUI(page) {
  await page.getByRole('button', { name: /abrir menú de usuario/i }).click()
  await page.getByTestId('cerrar-sesion').click()
}
