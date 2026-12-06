import { test as base } from '@playwright/test'

import { crearApi } from './api.js'

/**
 * Extiende el test de Playwright con un cliente de API descartable por test.
 * El cliente habla con la API real y se usa para preparar los fixtures.
 */
export const test = base.extend({
  api: async ({}, use) => {
    const { api, cerrar } = await crearApi()
    try {
      await use(api)
    } finally {
      await cerrar()
    }
  },
})

export { expect } from '@playwright/test'
