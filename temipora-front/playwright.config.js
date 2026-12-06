import { defineConfig, devices } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

import { ADMIN, API_URL, DB, FRONT_URL } from './e2e/support/entorno.js'

const raizFront = path.dirname(fileURLToPath(import.meta.url))
const raizBackend = path.resolve(raizFront, '..', 'backend-springboot')

const esCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: './e2e/specs',
  outputDir: './e2e/test-results',

  // La suite comparte una única base y catálogos; corremos en serie para que
  // los datos de un test no dependan de otro.
  fullyParallel: false,
  workers: 1,

  forbidOnly: esCI,
  retries: esCI ? 2 : 0,
  timeout: 60_000,

  reporter: esCI
    ? [['github'], ['list'], ['html', { outputFolder: 'e2e/report', open: 'never' }]]
    : [['list'], ['html', { outputFolder: 'e2e/report', open: 'never' }]],

  use: {
    baseURL: FRONT_URL,
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
    trace: esCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    launchOptions: {
      // E2E_SLOWMO=400 ralentiza cada acción para poder seguirla a ojo.
      slowMo: Number(process.env.E2E_SLOWMO || 0),
    },
  },

  expect: {
    timeout: 10_000,
  },

  projects: [
    {
      name: 'chromium',
      // `channel: 'chromium'` usa el Chromium completo en modo headless
      // moderno. El headless shell que Playwright elige por defecto falla al
      // iniciar en algunas instalaciones de Windows.
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],

  webServer: [
    {
      // El backend se levanta con el perfil e2e: base dedicada, pagos
      // simulados, sin correo ni tareas externas.
      command: 'mvn -q -DskipTests spring-boot:run -Dspring-boot.run.profiles=e2e',
      cwd: raizBackend,
      url: `${API_URL}/api/tipos-servicio`,
      // Nunca reutilizamos un backend ya levantado: podría estar apuntando a
      // la base de desarrollo y no al perfil e2e.
      reuseExistingServer: false,
      timeout: 300_000,
      env: {
        BD_URL: `jdbc:postgresql://${DB.host}:${DB.port}/${DB.database}`,
        BD_USUARIO: DB.user,
        BD_CONTRASENIA: DB.password,
        JWT_KEY: 'ZTJlLXNlY3JldC1rZXktd2l0aC1hdC1sZWFzdC0zMi1jaGFycw==',
        JWT_TIME: '3600000',
        AWS_ACCESS: 'e2e',
        AWS_KEY: 'e2e',
        AWS_BUCKET: 'e2e',
        ADMIN_CORREO: ADMIN.correo,
        ADMIN_CONTRASENIA: ADMIN.contrasenia,
        ADMIN_NOMBRE_USUARIO: ADMIN.nombreUsuario,
      },
    },
    {
      command: 'npm run dev -- --host localhost --port 5173 --strictPort',
      cwd: raizFront,
      url: FRONT_URL,
      // Un Vite ya levantado sirve igual: proxya /api al 8080.
      reuseExistingServer: !esCI,
      timeout: 120_000,
    },
  ],
})
