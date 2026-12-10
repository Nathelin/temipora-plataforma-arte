<script setup>
import { ref, computed, watch } from 'vue'
import api from '../servicios/api'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  idMedio: { type: Number, default: 0 },
})
const emit = defineEmits(['update:modelValue'])

const MAXIMO = 5

const disponibles = ref([])
const cargando = ref(false)
const error = ref('')
const busqueda = ref('')
const desplegado = ref(false)
const indiceActivo = ref(-1)

const habilitado = computed(() => !!props.idMedio)

watch(
  () => props.idMedio,
  () => {
    disponibles.value = []
    busqueda.value = ''
    desplegado.value = false
    indiceActivo.value = -1
    error.value = ''
    if (props.idMedio) cargarDisponibles()
  },
  { immediate: true },
)

async function cargarDisponibles() {
  cargando.value = true
  error.value = ''
  try {
    const res = await api.get('/materiales', { params: { idMedio: props.idMedio } })
    disponibles.value = res.data
  } catch {
    error.value = 'No se pudieron cargar los materiales.'
  } finally {
    cargando.value = false
  }
}

const seleccionadas = computed(() => props.modelValue)
const lleno = computed(() => seleccionadas.value.length >= MAXIMO)

const materialesFiltrados = computed(() => {
  const texto = busqueda.value.trim().toLowerCase()
  const ids = new Set(seleccionadas.value.map(m => m.idMaterial))
  return disponibles.value
    .filter(m => !ids.has(m.idMaterial))
    .filter(m => !texto || m.nombre.toLowerCase().includes(texto))
})

const opcionesVisibles = materialesFiltrados

watch(busqueda, () => {
  indiceActivo.value = -1
})

watch(opcionesVisibles, (lista) => {
  if (!lista.length) {
    indiceActivo.value = -1
  } else if (indiceActivo.value >= lista.length) {
    indiceActivo.value = lista.length - 1
  }
})

function moverActivo(delta) {
  const total = opcionesVisibles.value.length
  if (!total) return
  desplegado.value = true
  if (indiceActivo.value === -1) {
    indiceActivo.value = delta > 0 ? 0 : total - 1
    return
  }
  const siguiente = indiceActivo.value + delta
  indiceActivo.value = siguiente < 0 ? total - 1 : siguiente >= total ? 0 : siguiente
}

function onKeydown(event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moverActivo(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moverActivo(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (indiceActivo.value >= 0 && opcionesVisibles.value[indiceActivo.value]) {
      agregar(opcionesVisibles.value[indiceActivo.value])
    } else if (opcionesVisibles.value.length) {
      agregar(opcionesVisibles.value[0])
    }
  } else if (event.key === 'Escape') {
    desplegado.value = false
    indiceActivo.value = -1
  }
}

function agregar(material) {
  if (lleno.value) return
  emit('update:modelValue', [...seleccionadas.value, material])
  busqueda.value = ''
  indiceActivo.value = -1
}

function quitar(idMaterial) {
  emit('update:modelValue', seleccionadas.value.filter(m => m.idMaterial !== idMaterial))
}

function cerrarSiSaleDelSelector(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    desplegado.value = false
    indiceActivo.value = -1
  }
}
</script>

<template>
  <div>
    <label class="block text-sm text-cafe mb-2">
      Materiales y herramientas <span class="text-cafe/50">(máx. {{ MAXIMO }})</span>
    </label>

    <div class="flex flex-wrap items-center gap-2 mb-2 min-h-8">
      <span
        v-for="m in seleccionadas"
        :key="m.idMaterial"
        class="px-2.5 py-1 rounded-full text-xs flex items-center gap-1.5 bg-durazno/40 text-cafe"
        :title="m.nombreTipoArte ? `${m.nombre} · ${m.nombreTipoArte}` : m.nombre"
      >
        {{ m.nombre }}
        <button
          type="button"
          class="w-4 h-4 leading-none hover:text-rojizo"
          :aria-label="`Quitar material ${m.nombre}`"
          @click="quitar(m.idMaterial)"
        >
          ×
        </button>
      </span>
      <span v-if="!seleccionadas.length" class="text-xs text-cafe/50">
        Sin materiales seleccionados.
      </span>
    </div>

    <div class="relative" @focusout="cerrarSiSaleDelSelector">
      <input
        v-model="busqueda"
        type="text"
        :disabled="!habilitado || lleno || cargando"
        :placeholder="!habilitado
          ? 'Primero selecciona el tipo de arte'
          : (lleno ? 'Máximo de materiales alcanzado' : 'Buscar o elegir material...')"
        class="pl-4 pr-4 block w-full rounded-lg border-0 py-2.5 text-base text-cafe shadow-sm ring-1 ring-inset ring-rosa focus:ring-2 focus:ring-inset focus:ring-coral focus:outline-none disabled:opacity-60"
        @focus="habilitado && (desplegado = true)"
        @keydown="onKeydown"
      />
      <div
        v-if="habilitado && desplegado && !lleno"
        class="absolute z-10 mt-1 w-full bg-blanco border border-rosa rounded-lg shadow-lg"
      >
        <ul class="max-h-64 overflow-y-auto">
          <li v-for="(m, i) in opcionesVisibles" :key="m.idMaterial">
            <button
              type="button"
              class="w-full text-left px-3 py-2 text-sm text-cafe hover:bg-rosa/20 flex items-center justify-between gap-2"
              :class="i === indiceActivo ? 'bg-rosa/30' : ''"
              @click="agregar(m)"
              @mouseenter="indiceActivo = i"
            >
              <span>{{ m.nombre }}</span>
              <span class="text-xs text-cafe/50">{{ m.nombreTipoArte }}</span>
            </button>
          </li>
          <li v-if="opcionesVisibles.length === 0" class="px-3 py-2 text-sm text-cafe/50">
            <template v-if="busqueda.trim()">Sin resultados para "{{ busqueda.trim() }}".</template>
            <template v-else-if="!cargando">Todavía no hay materiales cargados para este tipo de arte.</template>
          </li>
        </ul>
      </div>
      <p v-if="habilitado && cargando" class="text-xs text-cafe/50 mt-1">Cargando materiales...</p>
      <p v-if="error" class="text-xs text-rojizo mt-1">{{ error }}</p>
    </div>
  </div>
</template>
