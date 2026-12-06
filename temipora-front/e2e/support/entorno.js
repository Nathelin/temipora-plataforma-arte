// Configuración compartida por los tests y por playwright.config.js.
// Los valores se pueden pisar por variables de entorno (por ejemplo en CI).

export const API_URL = process.env.E2E_API_URL || 'http://127.0.0.1:8080'
export const FRONT_URL = process.env.E2E_FRONT_URL || 'http://localhost:5173'

export const DB = {
  host: process.env.BD_HOST || 'localhost',
  port: Number(process.env.BD_PUERTO || 5432),
  user: process.env.BD_USUARIO || 'postgres',
  password: process.env.BD_CONTRASENIA || 'postgres',
  adminDatabase: process.env.BD_ADMIN_DB || 'postgres',
  database: process.env.BD_E2E_NOMBRE || 'temipora_e2e',
}

// El AdminSeeder solo crea este usuario si la base no tiene ningún admin.
// El reset de base previo a la corrida garantiza que se cree con estas credenciales.
export const ADMIN = {
  nombreUsuario: process.env.E2E_ADMIN_USUARIO || 'e2eadmin',
  correo: process.env.E2E_ADMIN_CORREO || 'e2e_admin@temipora.test',
  contrasenia: process.env.E2E_ADMIN_CONTRASENIA || 'E2eAdmin123',
}

export const PASSWORD = 'E2ePass123'
