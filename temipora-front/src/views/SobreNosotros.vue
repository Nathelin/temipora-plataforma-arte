<script setup>
import { onMounted, ref } from 'vue'
import logoFinal from '../assets/fondos/logoFinal.webp'
import logoAlt2 from '../assets/fondos/logoAlt2.webp'
import patron from '../assets/fondos/patronCrudo.webp'
import { CONTACTO_FALLBACK, obtenerContacto } from '../servicios/contacto'

const contactoEmail = ref(CONTACTO_FALLBACK)
const fotosRotas = ref({})

const fondoPatron = {
  backgroundImage: `url(${patron})`,
  backgroundSize: '420px auto',
}

const equipo = [
  {
    nombre: 'CosmicCrap',
    rol: 'Administración',
    bio: 'Hola!!',
    foto: '/uploads/8d90cf7c-8fae-4450-a652-ee211570385f.webp',
    iniciales: 'CC',
    perfil: { name: 'perfil', params: { nombreUsuario: 'CosmicCrap' } },
  },
]

const pilares = [
  {
    titulo: 'Portfolios y catálogo',
    detalle: 'Perfiles de artistas, servicios y productos con fotos, precios y disponibilidad.',
  },
  {
    titulo: 'Servicios a medida',
    detalle: 'Formularios, presupuestos e hitos para acordar cada trabajo con el artista.',
  },
  {
    titulo: 'Pagos y seguimiento',
    detalle: 'Compra, estado del pedido, entregas y mensajes en un mismo lugar.',
  },
]

const pasos = [
  {
    titulo: 'Explorá',
    detalle: 'Recorré servicios y productos, mirá portfolios y guardá lo que te interese.',
  },
  {
    titulo: 'Solicitá o comprá',
    detalle: 'Pedí un presupuesto para un trabajo a medida o comprá una pieza directamente.',
  },
  {
    titulo: 'Seguí el pedido',
    detalle: 'Coordiná los detalles con el artista y consultá el estado de cada etapa.',
  },
  {
    titulo: 'Recibí y reseñá',
    detalle: 'Descargá tu entrega y contá tu experiencia para ayudar a otros clientes.',
  },
]

const valores = [
  {
    titulo: 'Trato claro',
    detalle: 'Cada servicio muestra precio, tiempos y condiciones antes de empezar.',
    fondo: 'bg-rosa/60 text-granate',
    icono: 'M12 3l7 4v5c0 4.6-3 7.7-7 9-4-1.3-7-4.4-7-9V7l7-4z',
  },
  {
    titulo: 'Comunidad',
    detalle: 'Las reseñas y el trato entre artistas y clientes sostienen la plataforma.',
    fondo: 'bg-mantequilla text-tinta',
    icono: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  },
  {
    titulo: 'Seguridad',
    detalle: 'Los pedidos y pagos quedan registrados, y las cuentas pueden reportarse y moderarse.',
    fondo: 'bg-durazno text-tinta',
    icono: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5V11z',
  },
]

function marcarFotoRota(nombre) {
  fotosRotas.value = { ...fotosRotas.value, [nombre]: true }
}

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

      <div class="relative mx-auto grid items-center gap-12 px-6 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:px-10 lg:py-24">
        <div class="max-w-2xl">
          <span class="inline-block -rotate-2 rounded-full bg-mantequilla px-4 py-2 text-sm font-bold text-tinta shadow-sm">
            Quiénes somos
          </span>

          <h1 class="mt-6 font-display text-[42px] font-extrabold leading-[0.98] tracking-[-0.04em] text-granate sm:text-6xl lg:text-[68px]">
            Sobre Temiporã
          </h1>

          <p class="mt-6 max-w-xl text-lg leading-relaxed text-cafe sm:text-xl">
            Temiporã es una plataforma para descubrir artistas, contratar servicios personalizados y comprar piezas de arte. Reúne catálogo, pedidos, pagos y mensajes en un mismo lugar.
          </p>

          <p class="mt-4 max-w-xl text-base leading-relaxed text-cafe/70">
            Artistas y clientes pueden acordar cada trabajo con precios, tiempos y condiciones claras antes de empezar.
          </p>

          <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <router-link
              to="/servicios"
              class="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-accion px-7 text-base font-bold text-white shadow-[0_12px_28px_rgba(74,29,46,0.18)] transition hover:-translate-y-0.5 hover:bg-accion-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/60 focus-visible:ring-offset-2 focus-visible:ring-offset-crema"
            >
              Explorar servicios
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </router-link>

            <a
              href="#equipo"
              class="inline-flex min-h-13 items-center justify-center rounded-full bg-durazno px-7 text-base font-bold text-tinta transition hover:-translate-y-0.5 hover:bg-coral hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/60 focus-visible:ring-offset-2 focus-visible:ring-offset-crema"
            >
              Conocer al equipo
            </a>
          </div>
        </div>

        <div class="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div class="absolute -inset-3 -rotate-3 rounded-[36px] border-2 border-coral/20 bg-durazno/20" aria-hidden="true"></div>

          <div class="relative flex min-h-72 items-center justify-center rounded-[36px] bg-superficie p-8 shadow-[0_24px_60px_rgba(74,29,46,0.16)] sm:min-h-80 sm:p-10">
            <img :src="logoFinal" alt="Temiporã" class="w-full max-w-md" />
          </div>

          <div class="absolute -bottom-8 -right-3 flex h-24 w-24 rotate-6 items-center justify-center rounded-full border-4 border-blanco bg-superficie shadow-lg sm:-right-6">
            <img :src="logoAlt2" alt="" aria-hidden="true" class="h-16 w-16 object-contain" />
          </div>

          <svg class="absolute -left-5 top-6 h-14 w-14 text-coral-vivo" viewBox="0 0 70 70" fill="currentColor" aria-hidden="true">
            <path d="M35 4 L41 28 L66 35 L41 42 L35 66 L29 42 L4 35 L29 28Z" />
          </svg>
        </div>
      </div>
    </section>

    <section class="border-y border-rosa/30 bg-superficie py-16 sm:py-24">
      <div class="mx-auto grid max-w-screen-2xl items-start gap-12 px-4 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <span class="inline-block -rotate-1 rounded-full bg-rosa/50 px-4 py-1.5 text-sm font-bold text-granate">
            La plataforma
          </span>
          <h2 class="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] text-granate sm:text-5xl">
            Qué es Temiporã
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-cafe/75">
            Muchos artistas venden por redes sociales, con acuerdos informales y sin seguimiento. Temiporã ordena ese proceso: los artistas publican su portfolio y sus servicios, y los clientes pueden consultar precios, tiempos y condiciones antes de contratar.
          </p>
          <p class="mt-4 text-lg leading-relaxed text-cafe/75">
            La plataforma también permite comprar productos, seguir el estado de un pedido, recibir entregas y dejar reseñas. La idea es que ambas partes sepan qué esperar en cada momento.
          </p>
        </div>

        <aside class="rounded-3xl border border-borde/60 bg-crema p-6 shadow-sm sm:p-8">
          <p class="font-display text-xl font-bold text-granate">Qué encontrás</p>
          <ul class="mt-5 space-y-4">
            <li v-for="pilar in pilares" :key="pilar.titulo" class="flex gap-3">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rosa/60 text-granate" aria-hidden="true">
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m4 10 4 4 8-8" />
                </svg>
              </span>
              <div>
                <p class="font-semibold text-granate">{{ pilar.titulo }}</p>
                <p class="mt-0.5 text-sm leading-relaxed text-cafe/70">{{ pilar.detalle }}</p>
              </div>
            </li>
          </ul>
        </aside>
      </div>
    </section>

    <section id="como-funciona" class="scroll-mt-24 bg-crema py-16 sm:py-24">
      <div class="mx-auto max-w-screen-2xl px-4 sm:px-8">
        <div class="max-w-2xl">
          <span class="inline-block -rotate-1 rounded-full bg-durazno px-4 py-1.5 text-sm font-bold text-tinta">
            Paso a paso
          </span>
          <h2 class="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] text-granate sm:text-5xl">
            Cómo funciona
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-cafe/75">
            El recorrido para contratar un servicio o comprar una pieza.
          </p>
        </div>

        <ol class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <li
            v-for="(paso, indice) in pasos"
            :key="paso.titulo"
            class="rounded-3xl border border-borde/60 bg-superficie p-6"
          >
            <span class="flex h-10 w-10 items-center justify-center rounded-full bg-granate font-display text-base font-extrabold text-inverso-contraste">
              {{ indice + 1 }}
            </span>
            <h3 class="mt-4 font-display text-lg font-bold text-granate">{{ paso.titulo }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-cafe/70">{{ paso.detalle }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="border-y border-rosa/30 bg-superficie py-16 sm:py-24">
      <div class="mx-auto max-w-screen-2xl px-4 sm:px-8">
        <div class="max-w-2xl">
          <span class="inline-block rotate-1 rounded-full bg-rosa/50 px-4 py-1.5 text-sm font-bold text-granate">
            Compromisos
          </span>
          <h2 class="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] text-granate sm:text-5xl">
            Lo que cuidamos
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-cafe/75">
            Tres cosas que sostienen el día a día de la plataforma.
          </p>
        </div>

        <div class="mt-10 grid gap-5 md:grid-cols-3">
          <article
            v-for="valor in valores"
            :key="valor.titulo"
            class="rounded-3xl border border-borde/60 bg-crema p-6 sm:p-7"
          >
            <span class="flex h-11 w-11 items-center justify-center rounded-2xl" :class="valor.fondo" aria-hidden="true">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path :d="valor.icono" />
              </svg>
            </span>
            <h3 class="mt-4 font-display text-xl font-bold text-granate">{{ valor.titulo }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-cafe/70">{{ valor.detalle }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="equipo" class="scroll-mt-24 bg-crema py-16 sm:py-24">
      <div class="mx-auto max-w-screen-2xl px-4 sm:px-8">
        <div class="max-w-2xl">
          <span class="inline-block -rotate-1 rounded-full bg-mantequilla px-4 py-1.5 text-sm font-bold text-tinta">
            Personas
          </span>
          <h2 class="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] text-granate sm:text-5xl">
            El equipo
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-cafe/75">
            Por ahora, una persona se encarga de la administración de la plataforma.
          </p>
        </div>

        <div class="mt-10 grid max-w-2xl gap-5">
          <article
            v-for="persona in equipo"
            :key="persona.nombre"
            class="flex flex-col gap-5 rounded-3xl border border-borde/60 bg-superficie p-6 shadow-sm sm:flex-row sm:items-start sm:p-7"
          >
            <div class="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-rosa/40">
              <img
                v-if="persona.foto && !fotosRotas[persona.nombre]"
                :src="persona.foto"
                :alt="`Foto de perfil de ${persona.nombre}`"
                class="h-full w-full object-cover"
                @error="marcarFotoRota(persona.nombre)"
              />
              <span
                v-else
                class="flex h-full w-full items-center justify-center font-display text-2xl font-extrabold text-granate"
                aria-hidden="true"
              >
                {{ persona.iniciales }}
              </span>
            </div>

            <div class="min-w-0">
              <span class="inline-block rounded-full bg-mantequilla px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-tinta">
                {{ persona.rol }}
              </span>
              <h3 class="mt-3 font-display text-2xl font-extrabold text-granate">{{ persona.nombre }}</h3>
              <p class="mt-1 text-sm leading-relaxed text-cafe/75">{{ persona.bio }}</p>
              <router-link
                :to="persona.perfil"
                class="mt-4 inline-flex items-center gap-2 text-sm font-bold text-coral transition hover:text-rojizo"
              >
                Ver perfil
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </router-link>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="contacto" class="scroll-mt-24 bg-crema px-4 pb-16 sm:px-8 sm:pb-24">
      <div class="relative mx-auto max-w-screen-2xl overflow-hidden rounded-[36px] bg-granate px-6 py-14 shadow-[0_30px_70px_rgba(74,29,46,0.25)] sm:px-12 sm:py-16">
        <div class="pointer-events-none absolute inset-0" aria-hidden="true">
          <div class="absolute inset-0 opacity-[0.10]" :style="fondoPatron"></div>
          <div class="absolute -left-10 top-8 h-40 w-40 rounded-full bg-coral/30 blur-2xl"></div>
          <div class="absolute -bottom-16 right-10 h-56 w-56 rounded-full bg-coral-vivo/20 blur-3xl"></div>
        </div>

        <div class="relative mx-auto max-w-3xl text-center">
          <span class="rounded-full border border-blanco/20 bg-blanco/10 px-4 py-1.5 text-sm font-bold text-durazno">
            Escribinos
          </span>
          <h2 class="mt-6 font-display text-4xl font-extrabold tracking-[-0.03em] text-inverso-contraste sm:text-5xl">
            Contacto
          </h2>
          <p class="mt-5 text-lg leading-relaxed text-durazno">
            Para consultas sobre la plataforma, tu cuenta o los términos de uso, podés escribirnos a:
          </p>

          <a
            :href="`mailto:${contactoEmail}`"
            class="mt-7 inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-mantequilla px-7 text-base font-extrabold text-tinta shadow-lg transition hover:-translate-y-0.5 hover:bg-coral hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mantequilla focus-visible:ring-offset-2 focus-visible:ring-offset-granate"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            {{ contactoEmail }}
          </a>

          <p class="mt-5 text-sm text-durazno/80">
            También podés leer los
            <router-link
              to="/terminos"
              class="font-semibold text-inverso-contraste underline decoration-inverso-suave/50 underline-offset-4 transition hover:text-mantequilla"
            >
              Términos de Uso
            </router-link>.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
