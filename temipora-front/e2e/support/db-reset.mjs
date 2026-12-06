// Recrea la base PostgreSQL que usan las pruebas end-to-end.
//
// Se ejecuta ANTES de Playwright (ver scripts "e2e" en package.json) para que
// el backend arranque siempre contra una base limpia: las migraciones de
// Flyway y el AdminSeeder crean todo desde cero y no quedan datos de corridas
// anteriores.
//
// No se hace en globalSetup porque Playwright levanta los webServer antes de
// los globalSetup, y el backend necesita la base ya creada para arrancar.

import pg from 'pg'

import { DB } from './entorno.js'

const { Client } = pg

// El nombre se interpola en el SQL (no admite parámetros en DDL), así que
// solo permitimos identificadores simples.
if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(DB.database)) {
  console.error(
    `Nombre de base inválido: "${DB.database}". Usá letras, números y guiones bajos.`,
  )
  process.exit(1)
}

const cliente = new Client({
  host: DB.host,
  port: DB.port,
  user: DB.user,
  password: DB.password,
  database: DB.adminDatabase,
})

try {
  await cliente.connect()

  // Corta las conexiones abiertas (por ejemplo, de una corrida anterior) para
  // poder borrar la base.
  await cliente.query(
    `SELECT pg_terminate_backend(pid)
       FROM pg_stat_activity
      WHERE datname = $1
        AND pid <> pg_backend_pid()`,
    [DB.database],
  )

  await cliente.query(`DROP DATABASE IF EXISTS "${DB.database}"`)
  await cliente.query(`CREATE DATABASE "${DB.database}"`)

  console.log(`Base e2e recreada: ${DB.database} (${DB.host}:${DB.port})`)
} catch (error) {
  console.error('No se pudo recrear la base e2e.')
  console.error(error.message)
  process.exitCode = 1
} finally {
  await cliente.end().catch(() => {})
}
