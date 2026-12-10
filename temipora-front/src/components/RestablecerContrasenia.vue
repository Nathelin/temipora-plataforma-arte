<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../servicios/api'
import fondo from '../assets/fondos/prueba.webp'
import logoFinal from '../assets/fondos/logoFinal.webp'
import welcomeLogo from '../assets/fondos/logoAlt2.webp'

const route = useRoute()
const router = useRouter()

const token = computed(() => {
  const valor = route.query.token
  return typeof valor === 'string' ? valor : ''
})

const claveNueva = ref('')
const claveConfirmar = ref('')
const verNueva = ref(false)
const verConfirmar = ref(false)
const guardando = ref(false)
const listo = ref(false)
const error = ref('')

const nuevaValida = computed(() => /^(?=.*[A-Z])(?=.*\d).{8,}$/.test(claveNueva.value))
const clavesCoinciden = computed(() => claveNueva.value === claveConfirmar.value)

async function restablecer() {
  error.value = ''

  if (!token.value) {
    error.value = 'El enlace de recuperación no es válido. Solicitá uno nuevo.'
    return
  }
  if (!nuevaValida.value) {
    error.value = 'La nueva contraseña debe tener al menos 8 caracteres, una mayúscula y un número.'
    return
  }
  if (!clavesCoinciden.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }

  guardando.value = true
  try {
    await api.post('/auth/recuperar-contrasenia/confirmar', {
      token: token.value,
      contraseniaNueva: claveNueva.value,
      confirmarContrasenia: claveConfirmar.value,
    })
    claveNueva.value = ''
    claveConfirmar.value = ''
    listo.value = true
    router.replace({ name: 'restablecer-contrasenia' })
  } catch (e) {
    error.value = e.response?.data?.message
      || 'No pudimos actualizar la contraseña. Intentá de nuevo.'
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <div
    class="relative isolate min-h-screen w-full flex flex-col items-stretch justify-center gap-5 px-4 py-4 sm:gap-8 sm:px-8 sm:py-6 lg:flex-row lg:justify-between lg:gap-12 lg:pr-10"
  >
    <div class="auth-background-viewport" aria-hidden="true">
      <div class="auth-background-static" :style="{ backgroundImage: `url(${fondo})` }"></div>
      <div class="auth-background-track">
        <img v-for="tile in 3" :key="tile" :src="fondo" alt="" class="auth-background-tile" />
      </div>
    </div>

    <div class="relative z-10 flex w-full items-center justify-center lg:flex-1 lg:min-w-0">
      <router-link
        to="/"
        aria-label="Ir a la página de inicio"
        class="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/60"
      >
        <img
          :src="logoFinal"
          alt=""
          aria-hidden="true"
          class="auth-logo-hover w-full max-w-sm object-contain lg:max-w-2xl"
        />
      </router-link>
    </div>

    <div class="relative z-10 w-full max-w-md rounded-3xl bg-superficie px-5 py-7 shadow-xl flex flex-col justify-start sm:px-8 sm:py-10 lg:w-[28rem]">
      <router-link
        to="/login"
        class="self-start inline-flex items-center rounded-lg px-3 py-2 text-sm text-cafe/70 transition hover:bg-rosa/30 hover:text-rojizo focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
      >
        ← Volver
      </router-link>

      <div class="sm:mx-auto sm:w-full sm:max-w-sm flex flex-col items-center mt-4 sm:mt-8">
        <img :src="welcomeLogo" alt="Bienvenido a Temiporã" class="hidden sm:block w-20 h-20 object-contain mb-4" />
        <h2 class="text-center text-2xl font-normal leading-9 tracking-tight text-granate">
          Elegí una nueva contraseña
        </h2>
        <p class="text-center text-sm text-cafe/60 mt-1">
          Después vas a poder iniciar sesión con ella
        </p>
      </div>

      <div
        v-if="listo"
        class="mt-5 rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-granate"
        role="status"
      >
        <p class="font-semibold">Contraseña actualizada.</p>
        <p class="mt-1">
          Por seguridad cerramos las sesiones anteriores. La próxima vez que
          inicies sesión, usá la nueva contraseña.
        </p>
      </div>

      <div
        v-else-if="!token"
        class="mt-5 rounded-xl border border-rojizo/30 bg-rosa/40 px-4 py-3 text-sm text-granate"
        role="alert"
      >
        <p class="font-semibold text-rojizo">El enlace no es válido.</p>
        <p class="mt-1">
          Pedí uno nuevo desde la pantalla de recuperación.
        </p>
      </div>

      <form v-if="!listo && token" class="space-y-4 sm:space-y-2 sm:pt-5" @submit.prevent="restablecer">
        <div>
          <label for="claveNueva" class="block text-sm font-normal leading-6 text-cafe">
            Nueva contraseña
          </label>
          <div class="mt-2 sm:mt-3 relative">
            <input
              id="claveNueva"
              v-model="claveNueva"
              name="claveNueva"
              :type="verNueva ? 'text' : 'password'"
              autocomplete="new-password"
              required
              class="pl-4 pr-16 block w-full rounded-lg border-0 py-3 text-base text-cafe shadow-sm ring-1 ring-inset ring-rosa placeholder:text-cafe/40 focus:ring-2 focus:ring-inset focus:ring-coral"
            />
            <button
              type="button"
              class="absolute inset-y-0 right-0 flex items-center px-4 text-sm text-cafe/60 hover:text-rojizo transition"
              @click="verNueva = !verNueva"
            >
              {{ verNueva ? 'Ocultar' : 'Ver' }}
            </button>
          </div>
          <p class="text-xs text-cafe/60 pt-1">
            Al menos 8 caracteres, una mayúscula y un número.
          </p>
        </div>

        <div>
          <label for="claveConfirmar" class="block text-sm font-normal leading-6 text-cafe">
            Repetí la contraseña
          </label>
          <div class="mt-2 sm:mt-3 relative">
            <input
              id="claveConfirmar"
              v-model="claveConfirmar"
              name="claveConfirmar"
              :type="verConfirmar ? 'text' : 'password'"
              autocomplete="new-password"
              required
              class="pl-4 pr-16 block w-full rounded-lg border-0 py-3 text-base text-cafe shadow-sm ring-1 ring-inset ring-rosa placeholder:text-cafe/40 focus:ring-2 focus:ring-inset focus:ring-coral"
            />
            <button
              type="button"
              class="absolute inset-y-0 right-0 flex items-center px-4 text-sm text-cafe/60 hover:text-rojizo transition"
              @click="verConfirmar = !verConfirmar"
            >
              {{ verConfirmar ? 'Ocultar' : 'Ver' }}
            </button>
          </div>
        </div>

        <p v-if="error" class="rounded-md bg-rosa/40 px-3 py-2 text-sm text-rojizo">
          {{ error }}
        </p>

        <div class="pt-2">
          <button
            type="submit"
            :disabled="guardando"
            class="flex w-full justify-center rounded-lg bg-coral px-3 py-3 text-base font-normal leading-6 text-white shadow-sm hover:bg-rojizo disabled:opacity-50 transition"
          >
            {{ guardando ? 'Guardando...' : 'Guardar nueva contraseña' }}
          </button>
        </div>
      </form>

      <div v-if="listo" class="pt-5">
        <router-link
          to="/login"
          class="flex w-full justify-center rounded-lg bg-coral px-3 py-3 text-base font-normal leading-6 text-white shadow-sm hover:bg-rojizo transition"
        >
          Iniciar sesión
        </router-link>
      </div>

      <div v-if="!listo && !token" class="pt-5">
        <router-link
          to="/recuperar-contrasenia"
          class="flex w-full justify-center rounded-lg bg-coral px-3 py-3 text-base font-normal leading-6 text-white shadow-sm hover:bg-rojizo transition"
        >
          Pedir un enlace nuevo
        </router-link>
      </div>

      <p class="mt-auto pt-6 text-center text-sm text-cafe/70">
        ¿Recordaste tu contraseña?
        <router-link to="/login" class="text-rojizo hover:text-coral underline">
          Iniciar sesión
        </router-link>
      </p>
    </div>
  </div>
</template>
