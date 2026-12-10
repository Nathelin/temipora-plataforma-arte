<script setup>
import TarjetaProducto from './TarjetaProducto.vue'
import ImagenOptimizada from './ImagenOptimizada.vue'

defineProps({
  favorito: { type: Object, required: true },
  quitando: { type: Boolean, default: false },
})

const emit = defineEmits(['quitar'])

function motivoNoDisponible(favorito) {
  if (favorito?.estado === 'PAUSADO') return 'Pausado por el artista'
  if (favorito?.estado === 'ARCHIVADO') return 'Archivado'
  if (favorito?.estado === 'BORRADOR') return 'Sin publicar'
  if (favorito?.artistaActivo === false) return 'Artista no disponible'
  if (favorito?.producto?.disponible === false) return 'Sin stock'
  return 'No disponible'
}
</script>

<template>
  <TarjetaProducto
    v-if="favorito.disponible && favorito.producto"
    :producto="favorito.producto"
    mostrar-favorito
    es-favorito
    :actualizando-favorito="quitando"
    @alternar-favorito="emit('quitar', favorito)"
  />

  <article
    v-else
    class="flex h-full flex-col overflow-hidden rounded-[22px] border border-borde/60 bg-superficie shadow-[0_10px_28px_rgba(74,29,46,0.08)]"
  >
    <div class="relative aspect-[4/3] w-full overflow-hidden bg-rosa/15">
      <ImagenOptimizada
        v-if="favorito.producto?.imagenPortada"
        :src="favorito.producto.imagenPortada"
        :alt="favorito.producto.titulo"
        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
        class="h-full w-full object-cover opacity-60"
      />
      <div
        v-else
        class="flex h-full items-center justify-center text-granate"
      >
        <svg class="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        </svg>
      </div>
      <span class="absolute left-3 top-3 rounded-full bg-superficie/95 px-2.5 py-1 text-[11px] font-semibold text-granate ring-1 ring-borde/70 backdrop-blur-sm">
        {{ motivoNoDisponible(favorito) }}
      </span>
    </div>

    <div class="flex flex-1 flex-col p-4">
      <h3 class="line-clamp-1 font-display text-base font-bold leading-snug text-granate">
        {{ favorito.producto?.titulo || 'Producto' }}
      </h3>
      <router-link
        v-if="favorito.producto?.nombreArtista"
        :to="{ name: 'perfil', params: { nombreUsuario: favorito.producto.nombreArtista } }"
        class="mt-2 w-fit text-left text-xs font-semibold text-cafe/60 transition hover:text-coral"
      >
        Por @{{ favorito.producto.nombreArtista }}
      </router-link>
      <p class="mt-2 text-xs leading-relaxed text-cafe/70">
        Este producto ya no está disponible para comprar. Podés quitarlo de tus
        favoritos o visitar el perfil del artista.
      </p>

      <div class="mt-auto flex flex-wrap justify-end gap-2 border-t border-borde/40 pt-3">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border border-coral/40 px-3 py-1.5 text-xs font-bold text-coral transition hover:bg-coral hover:text-white disabled:cursor-wait disabled:opacity-60"
          :disabled="quitando"
          @click="emit('quitar', favorito)"
        >
          {{ quitando ? 'Quitando...' : 'Quitar de favoritos' }}
        </button>
      </div>
    </div>
  </article>
</template>
