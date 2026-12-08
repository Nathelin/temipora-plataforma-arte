<script setup>
import { computed, ref } from 'vue'
import api from '../servicios/api'
import fondo from '../assets/fondos/prueba.webp'
import logoFinal from '../assets/fondos/logoFinal.webp'
import welcomeLogo from '../assets/fondos/logoAlt2.webp'

const correo = ref('')
const enviando = ref(false)
const enviado = ref(false)
const error = ref('')

const correoValido = computed(
  () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value.trim()),
)

async function solicitar() {
  error.value = ''
  if (!correoValido.value) {
    error.value = 'Ingresá un correo electrónico válido.'
    return
  }

  enviando.value = true
  try {
    const res = await api.post('/auth/recuperar-contrasenia', {
      correo: correo.value.trim(),
    })
    enviado.value = true
    error.value = ''
    return res.data
  } catch (e) {
    error.value = e.response?.data?.message
      || 'No pudimos procesar la solicitud. Intentá de nuevo.'
  } finally {
    enviando.value = false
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
        <img :src="welcomeLogo" alt="Bienvenido a Temipora" class="hidden sm:block w-20 h-20 object-contain mb-4" />
        <h2 class="text-center text-2xl font-normal leading-9 tracking-tight text-granate">
          Recuperá tu contraseña
        </h2>
        <p class="text-center text-sm text-cafe/60 mt-1">
          Te enviaremos un enlace de un solo uso
        </p>
      </div>

      <div
        v-if="enviado"
        class="mt-5 rounded-xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-granate"
        role="status"
      >
        <p class="font-semibold">Revisá tu correo.</p>
        <p class="mt-1">
          Si el correo está registrado, te enviamos las instrucciones para
          restablecer tu contraseña. Revisá también la carpeta de spam.
        </p>
      </div>

      <form v-if="!enviado" class="space-y-4 sm:space-y-2 sm:pt-5" @submit.prevent="solicitar">
        <div>
          <label for="correo" class="block text-sm font-normal leading-6 text-cafe">
            Correo electrónico
          </label>
          <div class="mt-2 sm:mt-3">
            <input
              id="correo"
              v-model="correo"
              name="correo"
              type="email"
              autocomplete="email"
              required
              class="pl-4 pr-4 block w-full rounded-lg border-0 py-3 text-base text-cafe shadow-sm ring-1 ring-inset ring-rosa placeholder:text-cafe/40 focus:ring-2 focus:ring-inset focus:ring-coral"
            />
          </div>
          <p class="text-right text-sm text-cafe/70 pt-2">
            Usá el correo con el que te registraste.
          </p>
        </div>

        <p v-if="error" class="rounded-md bg-rosa/40 px-3 py-2 text-sm text-rojizo">
          {{ error }}
        </p>

        <div class="pt-2">
          <button
            type="submit"
            :disabled="enviando"
            class="flex w-full justify-center rounded-lg bg-coral px-3 py-3 text-base font-normal leading-6 text-white shadow-sm hover:bg-rojizo disabled:opacity-50 transition"
          >
            {{ enviando ? 'Enviando...' : 'Enviar instrucciones' }}
          </button>
        </div>
      </form>

      <div v-if="enviado" class="pt-5">
        <router-link
          to="/login"
          class="flex w-full justify-center rounded-lg bg-coral px-3 py-3 text-base font-normal leading-6 text-white shadow-sm hover:bg-rojizo transition"
        >
          Volver a iniciar sesión
        </router-link>
      </div>

      <p class="mt-auto pt-6 text-center text-sm text-cafe/70">
        ¿Ya podés entrar?
        <router-link to="/login" class="text-rojizo hover:text-coral underline">
          Iniciar sesión
        </router-link>
      </p>
    </div>
  </div>
</template>
