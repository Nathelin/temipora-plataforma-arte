# Tests end-to-end (Playwright)

Estos tests levantan la aplicación completa —frontend Vue, backend Spring Boot y
PostgreSQL— y la usan como lo haría una persona: navegan, completan formularios
y pagan con el proveedor simulado.

## Qué cubre la suite

| Archivo | Caso |
| --- | --- |
| `specs/smoke.spec.js` | La landing, el login y la API responden. |
| `specs/auth.spec.js` | Login con redirección, credenciales inválidas y cierre de sesión. |
| `specs/permisos.spec.js` | Guards por rol: admin, artista, cliente y visitante. |
| `specs/compra-producto.spec.js` | Producto → carrito → compra → pago simulado. |
| `specs/servicio-medida.spec.js` | Solicitud por UI → presupuesto → pago de la seña. |

## Requisitos

- Node 22 (`npm`).
- JDK 21 y Maven.
- PostgreSQL corriendo en `localhost:5432` con un usuario que pueda crear bases.
- Chromium de Playwright instalado (`npx playwright install chromium`).

## Comandos

Desde `temipora-front`:

```bash
npm run e2e         # recrea la base e2e y corre toda la suite (headless)
npm run e2e:ui      # modo UI de Playwright (explorar y ver la ejecución)
npm run e2e:headed  # corre la suite con el navegador visible
npm run e2e:debug   # abre el Inspector y frena en cada acción
npm run e2e:reset   # solo recrea la base (útil si querés arrancar de cero)
npm run e2e:report  # abre el último reporte HTML
```

## Ver la ejecución en tiempo real

Por defecto `npm run e2e` corre **headless**: el navegador existe, pero no se
muestra. Es lo normal en CI y en corridas rápidas. Para mirar cómo la suite
navega e interactúa con la aplicación:

- **Navegador visible**: `npm run e2e:headed`. Vas a ver la ventana de Chromium
  completando formularios y haciendo clic. El backend tarda ~40 s en arrancar,
  así que la primera pantalla puede quedar en blanco/negro un momento.
- **Paso a paso**: `npm run e2e:debug`. Abre el Inspector, pausa antes de cada
  acción y resalta el selector que va a usar. Se avanza con el botón de play.
- **UI Mode**: `npm run e2e:ui`. Permite elegir un test, correrlo, ver la línea
  de tiempo, el DOM en cada paso y volver atrás. La ventana del navegador que
  abre al principio está vacía (en negro) hasta que corrés un test; elegí uno
  en la lista y presioná Run.
- **Más lento**: en PowerShell,
  `$env:E2E_SLOWMO=500; npm run e2e:headed` (500 ms entre acciones). En bash,
  `E2E_SLOWMO=500 npm run e2e:headed`.
- **Después de fallar**: el reporte (`npm run e2e:report`) guarda trace, video y
  captura del test que falló, aunque no hayas estado mirando.

## Cómo funciona

1. **Reset de base.** `npm run e2e` ejecuta primero
   `e2e/support/db-reset.mjs`, que borra y recrea la base `temipora_e2e`.
   No se toca la base de desarrollo.
2. **Backend con perfil `e2e`.** `playwright.config.js` levanta
   `mvn spring-boot:run -Dspring-boot.run.profiles=e2e`. Ese perfil
   (`application-e2e.properties`) apunta a la base dedicada, usa
   `pagos.proveedor=simulado` y desactiva correo, reactivaciones y anclaje.
   Flyway crea el esquema y `AdminSeeder` crea el admin con las variables
   `ADMIN_*` que define el propio config.
3. **Frontend.** Playwright también levanta Vite en `http://localhost:5173`; el
   `baseURL` de los tests es esa URL y `/api` se proxya al backend. Tiene que
   ser `localhost` (no `127.0.0.1`) porque la configuración CORS del backend
   solo admite ese origen.
4. **Fixtures por API.** Cada test crea sus propios usuarios, productos,
   servicios y presupuestos usando la API real
   (`e2e/support/{api,usuarios,catalogos,fixtures}.js`). Así las
   precondiciones respetan las mismas validaciones que la aplicación y cada
   test tiene datos únicos.
5. **Acciones por UI.** Los flujos fuertes (compra y solicitud) se hacen con
   clics reales en el navegador. El pago usa el proveedor `simulado`, así que
   no se llama a MercadoPago.

## Variables de entorno

Todas tienen valores por defecto pensados para desarrollo local
(`e2e/support/entorno.js`). Se pueden pisar:

| Variable | Default |
| --- | --- |
| `E2E_API_URL` | `http://127.0.0.1:8080` |
| `E2E_FRONT_URL` | `http://localhost:5173` |
| `BD_HOST` / `BD_PUERTO` | `localhost` / `5432` |
| `BD_USUARIO` / `BD_CONTRASENIA` | `postgres` / `postgres` |
| `BD_E2E_NOMBRE` | `temipora_e2e` |
| `E2E_ADMIN_USUARIO` | `e2eadmin` |
| `E2E_ADMIN_CORREO` | `e2e_admin@temipora.test` |
| `E2E_ADMIN_CONTRASENIA` | `E2eAdmin123` |
| `E2E_SLOWMO` | `0` (ms entre acciones; útil con `e2e:headed`) |

## Selectores

Se prefieren selectores accesibles (`getByRole`, `getByLabel`, `getByText`).
Los `data-testid` se reservan para listas, tarjetas y botones repetidos donde
un texto o un rol no alcanza para distinguir el elemento.

## Alternar entre la suite y el sistema normal

No hace falta tocar código ni archivos de configuración: la base la elige el
**perfil de Spring** con el que arranca el backend.

| Cuándo | Cómo arranca | Perfil | Base | Pagos |
| --- | --- | --- | --- | --- |
| Tests e2e | `npm run e2e` (Playwright) | `e2e` | `temipora_e2e` | `simulado` |
| Sistema normal | `.\mvnw.cmd spring-boot:run` | `local` (por defecto) | `temipora` | según `application-local.properties` |

- `spring.profiles.default=local` en `application.properties` hace que el
  sistema normal use tu configuración local sin pasar ningún flag.
- Playwright agrega `-Dspring-boot.run.profiles=e2e` solo para sus propios
  servidores.
- El reset de `npm run e2e` borra y recrea **únicamente `temipora_e2e`**; tu
  base `temipora` no se toca.
- Ambos backends usan el puerto **8080**, así que hay que correr uno por vez. Al
  terminar, Playwright apaga los servidores que levantó.
- Secuencia típica para una demo: `npm run e2e:headed` → cuando termina, levantar
  el backend normal y `npm run dev`.

## Solución de problemas

- **"Process from config.webServer was not able to start"**: revisá que el
  puerto 8080 esté libre. Playwright nunca reutiliza un backend existente para
  no correr contra la base de desarrollo.
- **"`http://127.0.0.1:8080/api/tipos-servicio` is already used"**: quedó un
  backend de una corrida anterior (o tenés levantado el de desarrollo). Cerrá
  ese proceso y volvé a intentar. En PowerShell, para ver quién ocupa el puerto:
  `Get-NetTCPConnection -LocalPort 8080 -State Listen`. Ojo: no lo cierres si es
  el backend que estás usando para desarrollar.
- **Error de conexión a PostgreSQL**: verificá usuario/contraseña y que la base
  `postgres` exista para poder crear `temipora_e2e`.
- **El login devuelve 403 "Invalid CORS request"**: entraste por
  `127.0.0.1:5173` en lugar de `localhost:5173`. Usá `E2E_FRONT_URL` con
  `localhost` o abrí `http://localhost:5173`.
- **Un test falló**: `npm run e2e:report` abre el reporte con el trace, las
  capturas y el detalle del paso que falló.
