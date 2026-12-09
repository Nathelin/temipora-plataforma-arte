<script setup>
import { onMounted, ref } from 'vue'
import logoAlt2 from '../assets/fondos/logoAlt2.webp'
import patron from '../assets/fondos/patronCrudo.webp'
import { CONTACTO_FALLBACK, obtenerContacto } from '../servicios/contacto'

const contactoEmail = ref(CONTACTO_FALLBACK)

const fondoPatron = {
  backgroundImage: `url(${patron})`,
  backgroundSize: '420px auto',
}

const ayuda = [
  'Tu nombre de usuario o el correo con el que te registraste.',
  'Una descripción de lo que necesitás o del problema.',
  'Si es sobre un pedido o una compra, el número correspondiente.',
  'Capturas de pantalla si el problema aparece en una pantalla.',
]

onMounted(async () => {
  contactoEmail.value = await obtenerContacto()
})
</script>

<template>
  <div class="w-full bg-crema">
    <section class="relative overflow-hidden">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <div class="absolute -left-24 top-10 h-56 w-56 rounded-full bg-rosa/40 blur-3xl"></div>
        <div class="absolute right-0 top-0 h-72 w-72 rounded-full bg-mantequilla/50 blur-3xl"></div>
        <div class="absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-durazno/50 blur-2xl"></div>
        <div class="absolute inset-0 opacity-[0.08]" :style="fondoPatron"></div>
      </div>

      <div class="relative mx-auto max-w-screen-2xl px-4 pb-14 pt-12 sm:px-8 sm:pb-18 sm:pt-16 lg:pb-20 lg:pt-20">
        <div class="max-w-3xl">
          <span class="inline-block -rotate-2 rounded-full bg-mantequilla px-4 py-2 text-sm font-bold text-tinta shadow-sm">
            Escribinos
          </span>

          <h1 class="mt-6 font-display text-[42px] font-extrabold leading-[0.98] tracking-[-0.04em] text-granate sm:text-6xl lg:text-[68px]">
            Contacto
          </h1>

          <p class="mt-6 max-w-2xl text-lg leading-relaxed text-cafe sm:text-xl">
            Para consultas sobre la plataforma, tu cuenta, los pagos o los términos de uso, escribinos por correo.
          </p>

          <p class="mt-4 max-w-2xl text-base leading-relaxed text-cafe/70">
            Por ahora, el único canal de contacto es el correo electrónico.
          </p>
        </div>
      </div>
    </section>

    <section class="border-y border-rosa/30 bg-superficie py-14 sm:py-20">
      <div class="mx-auto grid max-w-screen-2xl gap-6 px-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        <article class="rounded-3xl border border-borde/60 bg-crema p-6 shadow-sm sm:p-8">
          <div class="flex flex-wrap items-center gap-4">
            <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-rosa/40">
              <img :src="logoAlt2" alt="" aria-hidden="true" class="h-11 w-11 object-contain" />
            </div>
            <div class="min-w-0">
              <h2 class="font-display text-xl font-bold text-granate">Correo electrónico</h2>
              <a
                :href="`mailto:${contactoEmail}`"
                class="mt-1 block break-all text-lg font-semibold text-coral transition hover:text-rojizo"
              >
                {{ contactoEmail }}
              </a>
            </div>
          </div>

          <p class="mt-5 text-cafe/75">
            Contanos qué necesitás y te respondemos por ese mismo medio.
          </p>

          <a
            :href="`mailto:${contactoEmail}`"
            class="mt-6 inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-accion px-7 text-base font-bold text-white shadow-[0_12px_28px_rgba(74,29,46,0.18)] transition hover:-translate-y-0.5 hover:bg-accion-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/60 focus-visible:ring-offset-2 focus-visible:ring-offset-crema"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            Escribir un correo
          </a>

          <p class="mt-4 text-sm leading-relaxed text-cafe/60">
            También podés copiar la dirección y escribirnos desde tu casilla.
          </p>
        </article>

        <div class="grid gap-6">
          <article class="rounded-3xl border border-borde/60 bg-crema p-6 shadow-sm sm:p-8">
            <h2 class="font-display text-xl font-bold text-granate">Para ayudarnos a responderte</h2>
            <ul class="mt-4 space-y-3">
              <li v-for="item in ayuda" :key="item" class="flex gap-3">
                <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rosa/60 text-granate" aria-hidden="true">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m4 10 4 4 8-8" />
                  </svg>
                </span>
                <p class="text-sm leading-relaxed text-cafe/75">{{ item }}</p>
              </li>
            </ul>
          </article>

          <article class="rounded-3xl border border-borde/60 bg-crema p-6 shadow-sm sm:p-8">
            <h2 class="font-display text-xl font-bold text-granate">Antes de escribirnos</h2>
            <p class="mt-2 text-sm leading-relaxed text-cafe/75">
              Puede que tu duda ya esté resuelta en alguno de estos lugares.
            </p>

            <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <router-link
                to="/terminos"
                class="inline-flex items-center justify-center gap-2 rounded-full border border-borde/70 bg-superficie px-4 py-2.5 text-sm font-bold text-granate transition hover:bg-rosa/30"
              >
                Términos de Uso
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </router-link>

              <router-link
                to="/about"
                class="inline-flex items-center justify-center gap-2 rounded-full border border-borde/70 bg-superficie px-4 py-2.5 text-sm font-bold text-granate transition hover:bg-rosa/30"
              >
                Sobre Temiporã
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </router-link>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
