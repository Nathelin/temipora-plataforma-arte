<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../servicios/api'
import { formatearMonto, formatearPrecio } from '../servicios/moneda'
import { descripcionHito } from '../servicios/pedidos'
import RedirigiendoMercadoPago from '../components/RedirigiendoMercadoPago.vue'

const route = useRoute()
const router = useRouter()

const idSolicitud = computed(() => Number(route.params.idSolicitud))
const idActual = Number(localStorage.getItem('idUsuario'))

const solicitud = ref(null)
const pedido = ref(null)
const cargando = ref(true)
const enviando = ref(false)
const redirigiendoPago = ref(false)
const confirmando = ref(false)
const error = ref('')
const errorAccion = ref('')

const presupuesto = computed(() => solicitud.value?.presupuesto)
const hitos = computed(() => presupuesto.value?.hitos || [])
const moneda = computed(
  () => presupuesto.value?.monedaMostrada || presupuesto.value?.moneda || 'ARS',
)
const total = computed(() => formatearPrecio(
  presupuesto.value?.precioFinalClienteMostrado
    ?? presupuesto.value?.precioFinalMostrado
    ?? presupuesto.value?.precioFinal,
  moneda.value,
))
const descuentoPorcentaje = computed(() => {
  const valor = Number(presupuesto.value?.descuentoPorcentaje)
  return Number.isFinite(valor) ? valor : 0
})
const descuentoMostrado = computed(
  () => presupuesto.value?.descuentoMostrado
    ?? presupuesto.value?.descuentoMonto
    ?? 0,
)
const precioOriginal = computed(
  () => presupuesto.value?.precioFinalMostrado
    ?? presupuesto.value?.precioFinal
    ?? null,
)
const precioCliente = computed(
  () => presupuesto.value?.precioFinalClienteMostrado
    ?? presupuesto.value?.precioFinalMostrado
    ?? presupuesto.value?.precioFinal
    ?? null,
)
const esArtista = computed(
  () => solicitud.value?.artista?.idUsuario === idActual,
)
const muestraPrecioOriginal = computed(() => (
  !esArtista.value
  && Number(descuentoMostrado.value) > 0
  && precioOriginal.value != null
  && Number(precioOriginal.value) > Number(precioCliente.value)
))
const puedePagar = computed(() => solicitud.value?.estado === 'PRESUPUESTADA'
  && !esArtista.value
  && Boolean(presupuesto.value))
const pago = computed(() => {
  const hito = pedido.value?.hitos?.[0]
  return (hito?.pagos || []).find((item) => item.estado === 'PENDIENTE') || null
})
const primerHito = computed(() => hitos.value[0] || null)
const pagaAlInicio = computed(
  () => primerHito.value?.tipo === 'SENA',
)
const esPagoUnico = computed(() => hitos.value.length === 1)
const enCursoSinPago = computed(
  () => pedido.value?.estado === 'EN_CURSO' && !pago.value,
)
function montoDeHito(hito) {
  return Number(hito?.montoMostrado ?? hito?.monto ?? 0)
}
const montoAhora = computed(
  () => (pagaAlInicio.value ? montoDeHito(primerHito.value) : 0),
)
const saldoRestante = computed(() => hitos.value
  .slice(1)
  .reduce((acumulado, hito) => acumulado + montoDeHito(hito), 0))
const pagosRestantes = computed(() => Math.max(hitos.value.length - 1, 0))
const montoEntregaFinal = computed(
  () => montoDeHito(hitos.value[hitos.value.length - 1]),
)
const textoBotonPago = computed(() => {
  if (!pagaAlInicio.value) return 'Aceptar y comenzar el pedido'
  if (esPagoUnico.value) return `Pagar el total de ${formatear(montoAhora.value)}`
  return `Pagar seña de ${formatear(montoAhora.value)}`
})
const detalleRedireccion = computed(() => {
  const hito = primerHito.value
  if (!hito) return ''
  return `Estamos preparando el pago de ${hito.nombre} (${formatear(hito.montoMostrado ?? hito.monto)}).`
})

function formatear(valor, codigo) {
  return formatearPrecio(valor, codigo || moneda.value)
}

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const resSolicitud = await api.get(
      `/solicitudes-servicio/${idSolicitud.value}`,
    )
    solicitud.value = resSolicitud.data
    if (resSolicitud.data?.idPedido) {
      router.replace({
        name: 'pedido-detalle',
        params: { idPedido: resSolicitud.data.idPedido },
      })
    }
  } catch (e) {
    if (e.response?.status === 401) {
      router.push({ name: 'login' })
      return
    }
    error.value = e.response?.data?.message || 'No se pudo cargar el presupuesto.'
  } finally {
    cargando.value = false
  }
}

async function pagar() {
  if (!puedePagar.value || enviando.value) return
  enviando.value = true
  redirigiendoPago.value = true
  errorAccion.value = ''
  let redirigiendo = false
  try {
    const res = await api.post(
      `/solicitudes-servicio/${idSolicitud.value}/pagar`,
    )
    pedido.value = res.data
    if (pago.value?.proveedor === 'MERCADOPAGO' && pago.value.instruccion) {
      redirigiendo = true
      window.location.href = pago.value.instruccion
    }
  } catch (e) {
    errorAccion.value = e.response?.data?.message || 'No se pudo iniciar el pago.'
  } finally {
    enviando.value = false
    if (!redirigiendo) redirigiendoPago.value = false
  }
}

function irAPagarMercadoPago() {
  if (!pago.value?.instruccion) return
  redirigiendoPago.value = true
  window.location.href = pago.value.instruccion
}

async function confirmar() {
  if (!pago.value || confirmando.value) return
  confirmando.value = true
  errorAccion.value = ''
  try {
    const res = await api.post(`/pagos/simulado/${pago.value.idPago}/confirmar`)
    router.push({
      name: 'pedido-detalle',
      params: { idPedido: res.data.idPedido },
    })
  } catch (e) {
    errorAccion.value = e.response?.data?.message || 'No se pudo confirmar el pago.'
  } finally {
    confirmando.value = false
  }
}

function volver() {
  router.push({
    name: 'solicitud-detalle',
    params: { idSolicitud: idSolicitud.value },
  })
}

onMounted(cargar)
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-10">
    <button
      type="button"
      class="text-sm font-medium text-cafe/70 transition hover:text-coral"
      @click="volver"
    >
      ← Volver a la solicitud
    </button>

    <CargandoPagina v-if="cargando" tipo="detalle" mensaje="Cargando presupuesto…" />
    <p v-else-if="error" class="mt-8 py-16 text-center text-sm text-rojizo">
      {{ error }}
    </p>

    <template v-else>
      <header class="mt-6">
        <p class="text-sm font-semibold uppercase tracking-[0.18em] text-coral">
          Pagar presupuesto
        </p>
        <h1 class="mt-1 font-display text-3xl font-extrabold tracking-[-0.02em] text-granate sm:text-4xl">
          {{ solicitud.nombreServicio || 'Servicio' }}
        </h1>
        <p class="mt-2 text-sm text-cafe/65">
          Artista: {{ solicitud.artista?.nombreUsuario || '—' }}
        </p>
      </header>

      <section class="mt-6 rounded-2xl border border-rosa/50 bg-blanco p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-cafe/45">
              {{ pagaAlInicio ? 'Pagás ahora' : 'Hoy no pagás' }}
            </p>
            <p class="mt-1 text-3xl font-bold text-granate">
              {{ pagaAlInicio ? formatear(montoAhora) : '—' }}
            </p>
            <p v-if="pagaAlInicio" class="mt-1 text-sm text-cafe/60">
              <template v-if="esPagoUnico">Pago único: cubre el total del pedido.</template>
              <template v-else-if="primerHito.porcentaje != null">
                Seña del {{ formatearMonto(primerHito.porcentaje) }}% del total.
              </template>
              <template v-else>Seña del pedido.</template>
            </p>
            <p v-else class="mt-1 text-sm text-cafe/60">
              El pago se realiza al recibir la entrega final
              ({{ formatear(montoEntregaFinal) }}).
            </p>
            <p v-if="!esPagoUnico" class="mt-2 text-sm text-cafe/65">
              Total del pedido:
              <span class="font-semibold text-granate">{{ total }}</span>
              <span
                v-if="muestraPrecioOriginal"
                class="ml-1 text-cafe/45 line-through decoration-cafe/50"
              >
                {{ formatear(precioOriginal) }}
              </span>
              <span v-if="pagaAlInicio">
                · te queda {{ formatear(saldoRestante) }} en
                {{ pagosRestantes }} {{ pagosRestantes === 1 ? 'pago' : 'pagos' }}
              </span>
            </p>
            <p
              v-if="Number(descuentoMostrado) > 0"
              class="mt-2 inline-flex items-center gap-2 rounded-full bg-mantequilla px-3 py-1 text-xs font-bold text-tinta"
            >
              Descuento de reactivación ({{ descuentoPorcentaje }}%):
              − {{ formatearPrecio(descuentoMostrado, moneda) }}
            </p>
          </div>
        </div>

        <div class="mt-5">
          <h2 class="text-sm font-semibold text-granate">Plan de pagos</h2>
          <ol class="mt-3 space-y-2">
            <li
              v-for="(hito, indice) in hitos"
              :key="hito.idHitoPresupuesto || hito.orden"
              class="flex items-start justify-between gap-3 rounded-xl bg-rosa/10 px-3 py-2"
            >
              <div class="min-w-0">
                <p class="text-sm font-medium text-cafe">
                  {{ hito.nombre }}
                  <span
                    v-if="pagaAlInicio && indice === 0"
                    class="ml-1 align-middle rounded-full bg-coral/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-coral"
                  >
                    Ahora
                  </span>
                  <span class="text-xs text-cafe/45">
                    ({{ formatearMonto(hito.porcentaje) }}%)
                  </span>
                </p>
                <p class="text-xs text-cafe/50">{{ descripcionHito(hito) }}</p>
              </div>
              <p class="shrink-0 text-sm font-semibold text-granate">
                {{ formatear(hito.montoMostrado ?? hito.monto) }}
              </p>
            </li>
          </ol>
          <p class="mt-4 rounded-xl bg-rosa/10 px-3 py-2 text-xs leading-relaxed text-cafe/60">
            La entrega se cuenta desde el pago de la seña.
            <template v-if="pagosRestantes > 0">
              Si más adelante una cuota se paga tarde, la fecha de entrega se corre
              esos mismos días.
            </template>
            El atraso del artista no la mueve: el pedido queda marcado como atrasado.
          </p>
        </div>
      </section>

      <p
        v-if="errorAccion"
        class="mt-4 rounded-xl border border-rojizo/25 bg-rojizo/5 px-4 py-3 text-sm text-rojizo"
        role="alert"
      >
        {{ errorAccion }}
      </p>

      <div v-if="!pedido" class="mt-5">
        <p v-if="esArtista" class="text-sm text-cafe/60">
          No podés pagar tu propio presupuesto.
        </p>
        <p v-else-if="!puedePagar" class="text-sm text-cafe/60">
          Este presupuesto no está disponible para pagar. Si venció, pedile al artista uno nuevo.
        </p>
        <button
          v-else
          type="button"
          data-testid="pagar-presupuesto"
          :disabled="enviando"
          class="inline-flex min-h-11 items-center justify-center rounded-full bg-coral px-6 text-sm font-semibold text-white transition hover:bg-rojizo disabled:cursor-not-allowed disabled:bg-coral/40"
          @click="pagar"
        >
          {{ enviando ? 'Iniciando...' : textoBotonPago }}
        </button>
      </div>

      <section
        v-else-if="enCursoSinPago"
        class="mt-5 rounded-2xl border border-coral/30 bg-coral/5 p-5 sm:p-6"
      >
        <h2 class="text-lg font-semibold text-granate">Pedido en curso</h2>
        <p class="mt-1 text-sm leading-relaxed text-cafe/70">
          El pedido ya está activo. El artista va a subir la entrega; cuando la
          suba, vas a poder pagar y descargar el original.
        </p>
        <router-link
          :to="{ name: 'pedido-detalle', params: { idPedido: pedido.idPedido } }"
          class="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-coral px-6 text-sm font-semibold text-white transition hover:bg-rojizo"
        >
          Ir al pedido
        </router-link>
      </section>

      <section
        v-else
        class="mt-5 rounded-2xl border border-coral/30 bg-coral/5 p-5 sm:p-6"
      >
        <h2 class="text-lg font-semibold text-granate">Pago pendiente</h2>
        <p class="mt-1 text-sm text-cafe/70">
          <template v-if="pago?.proveedor === 'MERCADOPAGO'">
            Completá el pago en MercadoPago. Al volver, el pedido se activa
            automáticamente cuando se confirma el pago.
          </template>
          <template v-else>
            {{ pago?.instruccion || 'El pago quedó pendiente de confirmación.' }}
          </template>
        </p>
        <p class="mt-2 text-xs text-cafe/50">
          El pedido se activa cuando el pago se confirma.
        </p>
        <button
          v-if="pago && pago.proveedor === 'SIMULADO'"
          type="button"
          data-testid="confirmar-pago-simulado"
          :disabled="confirmando"
          class="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-coral px-6 text-sm font-semibold text-white transition hover:bg-rojizo disabled:opacity-50"
          @click="confirmar"
        >
          {{ confirmando ? 'Confirmando...' : 'Confirmar pago (simulado)' }}
        </button>
        <button
          v-else-if="pago?.proveedor === 'MERCADOPAGO' && pago.instruccion"
          type="button"
          class="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-coral px-6 text-sm font-semibold text-white transition hover:bg-rojizo"
          @click="irAPagarMercadoPago"
        >
          Ir a pagar con MercadoPago
        </button>
      </section>
    </template>

    <RedirigiendoMercadoPago
      :visible="redirigiendoPago"
      :detalle="detalleRedireccion"
    />
  </div>
</template>
