<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ScanLine,
  QrCode,
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Clock,
  Calendar,
  MapPin,
  FileText,
  List,
  Plus,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const route = useRoute()
const router = useRouter()
const {
  state,
  totalPadronActivo,
  presentesAsamblea,
  quorumPorcentaje,
  markAttendance,
  finalizarTequio,
  iniciarNuevaAsamblea,
  fullName,
} = useSbcStore()

// Control de pestañas: 'lista' (tabla de asambleas) o 'pase' (escáner en vivo)
const activeTab = ref(route.query.modo === 'tequio' || route.query.tab === 'pase' ? 'pase' : 'lista')
const filtroEstado = ref('Todas')
const searchAsamblea = ref('')

const tipoEvento = ref('Asamblea')
const eventoSeleccionado = ref(`${state.asambleaActiva.tipo} — ${state.asambleaActiva.fecha}`)
const queryManual = ref('')
const feedback = ref(null)
const actaSeleccionada = ref(null)

// Modal para programar nueva asamblea
const showNuevaAsamblea = ref(false)
const nuevaAsamblea = ref({
  tipo: 'Asamblea General Ordinaria',
  modalidad: 'Ordinaria',
  fecha: '10 ene 2027',
  hora: '10:00 h',
  lugar: 'Explanada Municipal',
  mensajeCitatorio: '',
})

function crearNuevaAsamblea() {
  const res = iniciarNuevaAsamblea({
    ...nuevaAsamblea.value,
    reiniciarLista: true,
  })
  if (res.ok) {
    showNuevaAsamblea.value = false
    eventoSeleccionado.value = `${state.asambleaActiva.tipo} — ${state.asambleaActiva.fecha}`
    activeTab.value = 'lista'
    nuevaAsamblea.value = {
      tipo: 'Asamblea General Ordinaria',
      modalidad: 'Ordinaria',
      fecha: '10 ene 2027',
      hora: '10:00 h',
      lugar: 'Explanada Municipal',
      mensajeCitatorio: '',
    }
  }
}

// Tequios programados desde el store
const tequiosProgramados = computed(() =>
  state.tequios.filter((t) => t.estado === 'Programado')
)

const tequioActivoId = ref(
  route.query.tequioId || tequiosProgramados.value[0]?.id || ''
)

// Registro local temporal si se cambia a modo Tequio durante la demo
const tequioPresentes = ref([])

function sincronizarTequioDesdeRuta() {
  const idRuta = route.query.tequioId
  if (idRuta) {
    tequioActivoId.value = String(idRuta)
  } else if (!tequioActivoId.value && tequiosProgramados.value.length) {
    tequioActivoId.value = tequiosProgramados.value[0].id
  }
  const t = state.tequios.find((item) => item.id === tequioActivoId.value)
  eventoSeleccionado.value = t
    ? `Tequio — ${t.nombre} — ${t.fecha}`
    : 'Sin tequios programados'
  tequioPresentes.value = []
}

onMounted(() => {
  if (route.query.modo === 'tequio') {
    tipoEvento.value = 'Tequio'
    sincronizarTequioDesdeRuta()
    activeTab.value = 'pase'
  }
})

watch(
  () => [route.query.modo, route.query.tab, route.query.tequioId],
  ([modo, tab]) => {
    if (modo === 'tequio') {
      tipoEvento.value = 'Tequio'
      sincronizarTequioDesdeRuta()
      activeTab.value = 'pase'
    } else if (tab === 'pase') {
      tipoEvento.value = 'Asamblea'
      eventoSeleccionado.value = `${state.asambleaActiva.tipo} — ${state.asambleaActiva.fecha}`
      activeTab.value = 'pase'
    }
  }
)

// Listado unificado: Asamblea activa + historial del store
const todasAsambleas = computed(() => {
  const lista = []

  if (state.asambleaActiva) {
    lista.push({
      id: state.asambleaActiva.id,
      actaFolio: state.asambleaActiva.actaFolio,
      tipo: state.asambleaActiva.tipo,
      modalidad: state.asambleaActiva.modalidad || 'Ordinaria',
      fecha: state.asambleaActiva.fecha,
      hora: state.asambleaActiva.hora,
      lugar: state.asambleaActiva.lugar,
      asistentes: presentesAsamblea.value,
      total: totalPadronActivo.value,
      estado: 'Activa',
      esActiva: true,
    })
  }

  const historial = Array.isArray(state.historialAsambleas) ? state.historialAsambleas : []
  for (const h of historial) {
    lista.push({
      id: h.id,
      actaFolio: h.actaFolio,
      tipo: h.tipo,
      modalidad: h.modalidad || 'Ordinaria',
      fecha: h.fecha,
      hora: h.hora,
      lugar: h.lugar,
      asistentes: h.presentesFinal ?? 0,
      total: h.totalPadronFinal ?? totalPadronActivo.value,
      estado: 'Realizada',
      esActiva: false,
    })
  }

  return lista
})

const asambleasFiltradas = computed(() => {
  const q = searchAsamblea.value.trim().toLowerCase()
  return todasAsambleas.value.filter((a) => {
    const matchEstado = filtroEstado.value === 'Todas' || a.estado === filtroEstado.value
    const matchQ =
      !q ||
      a.id.toLowerCase().includes(q) ||
      a.tipo.toLowerCase().includes(q) ||
      a.lugar.toLowerCase().includes(q)
    return matchEstado && matchQ
  })
})

const realizadasCount = computed(
  () => todasAsambleas.value.filter((a) => a.estado === 'Realizada').length
)

const promedioAsistenciaPct = computed(() => {
  if (!todasAsambleas.value.length) return 0
  const sum = todasAsambleas.value.reduce(
    (acc, a) => acc + (a.total ? (a.asistentes / a.total) * 100 : 0),
    0
  )
  return Math.round(sum / todasAsambleas.value.length)
})

function abrirPaseLista(asamblea) {
  tipoEvento.value = 'Asamblea'
  eventoSeleccionado.value = `${asamblea.tipo} — ${asamblea.fecha}`
  feedback.value = null
  activeTab.value = 'pase'
}

function verActa(asamblea) {
  if (asamblea.esActiva) {
    router.push('/asambleas/acta')
    return
  }
  const historica = state.historialAsambleas.find((h) => h.id === asamblea.id)
  if (historica) {
    actaSeleccionada.value = historica
  }
}

function cambiarTipo(tipo) {
  tipoEvento.value = tipo
  feedback.value = null
  if (tipo === 'Asamblea') {
    eventoSeleccionado.value = `${state.asambleaActiva.tipo} — ${state.asambleaActiva.fecha}`
  } else {
    sincronizarTequioDesdeRuta()
  }
}

function cerrarTequio() {
  if (!tequioActivoId.value) return
  const res = finalizarTequio(tequioActivoId.value, tequioPresentes.value)
  if (res.ok) {
    tequioPresentes.value = []
    router.push('/tequios')
  }
}

const kpiPresentes = computed(() =>
  tipoEvento.value === 'Asamblea' ? presentesAsamblea.value : tequioPresentes.value.length
)

const kpiFaltantes = computed(() =>
  Math.max(0, totalPadronActivo.value - kpiPresentes.value)
)

const presentesLista = computed(() => {
  if (tipoEvento.value === 'Asamblea') {
    return state.citizens
      .filter((c) => c.asistenciaActual)
      .sort((a, b) => (b.horaRegistro || '').localeCompare(a.horaRegistro || ''))
  }
  return state.citizens.filter((c) => tequioPresentes.value.includes(c.id))
})

const faltantesRapidos = computed(() => {
  if (tipoEvento.value === 'Asamblea') {
    return state.citizens.filter((c) => !c.asistenciaActual)
  }
  return state.citizens.filter((c) => !tequioPresentes.value.includes(c.id))
})

function iniciales(c) {
  return `${c.nombre?.[0] || ''}${c.apellidoPaterno?.[0] || ''}`.toUpperCase()
}

function registrar(entrada) {
  const texto = entrada ?? queryManual.value
  if (tipoEvento.value === 'Asamblea') {
    const res = markAttendance(texto)
    feedback.value = res
    if (res.ok) queryManual.value = ''
    return
  }

  const q = String(texto || '').trim().toLowerCase()
  const citizen = state.citizens.find(
    (c) => c.id.toLowerCase() === q || fullName(c).toLowerCase().includes(q)
  )
  if (!citizen) {
    feedback.value = { ok: false, message: `No se encontró ningún ciudadano con "${texto}".` }
    return
  }
  if (tequioPresentes.value.includes(citizen.id)) {
    feedback.value = {
      ok: true,
      alreadyRegistered: true,
      message: `${fullName(citizen)} ya fue registrado en este tequio.`,
    }
    return
  }
  tequioPresentes.value.unshift(citizen.id)
  feedback.value = {
    ok: true,
    alreadyRegistered: false,
    message: `Asistencia de tequio registrada · ${fullName(citizen)} · ${citizen.id}`,
  }
  queryManual.value = ''
}

function simularEscaneo() {
  const target = faltantesRapidos.value[0] || state.citizens[0]
  if (target) registrar(target.id)
}
</script>

<template>
  <div>
    <!-- Encabezado con pestañas -->
    <div class="page-header">
      <div>
        <h1 class="page-title">
          {{ activeTab === 'lista' ? 'Gestión de Asambleas' : 'Pase de lista en vivo' }}
        </h1>
        <p class="page-subtitle">
          {{
            activeTab === 'lista'
              ? 'Historial, seguimiento y acceso al pase de lista de asambleas comunitarias'
              : 'Registro de asistencia con credencial QR o respaldo manual'
          }}
        </p>
      </div>

      <div class="header-right">
        <div class="tabs-pill">
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'lista' }"
            @click="activeTab = 'lista'"
          >
            <List :size="15" />
            Listado ({{ todasAsambleas.length }})
          </button>
          <button
            type="button"
            class="tab-btn"
            :class="{ active: activeTab === 'pase' }"
            @click="activeTab = 'pase'"
          >
            <QrCode :size="15" />
            Pase de lista
          </button>
        </div>

        <button
          type="button"
          class="btn btn-primary"
          @click="showNuevaAsamblea = true"
        >
          <Plus :size="15" />
          Nueva asamblea
        </button>
      </div>
    </div>

    <!-- PESTAÑA 1: TABLA DE ASAMBLEAS -->
    <template v-if="activeTab === 'lista'">
      <div class="kpi-row">
        <div class="kpi-card kpi-success">
          <div class="kpi-label">Asamblea activa</div>
          <div class="kpi-value">{{ state.asambleaActiva ? 1 : 0 }}</div>
          <div class="kpi-sub">{{ state.asambleaActiva?.fecha || 'Sin asamblea activa' }}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Realizadas (historial)</div>
          <div class="kpi-value">{{ realizadasCount }}</div>
          <div class="kpi-sub">Con acta archivada</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Asistencia promedio</div>
          <div class="kpi-value">{{ promedioAsistenciaPct }}%</div>
          <div class="kpi-sub">Sobre el padrón activo</div>
        </div>
      </div>

      <section class="card">
        <div class="filter-bar">
          <div class="search-wrap">
            <Search :size="16" class="search-icon" />
            <input
              v-model="searchAsamblea"
              type="text"
              class="form-control pl-34"
              placeholder="Buscar por folio, tipo o lugar..."
            />
          </div>
          <select v-model="filtroEstado" class="form-control filter-select">
            <option value="Todas">Estado: Todas</option>
            <option value="Activa">Activa</option>
            <option value="Realizada">Realizada</option>
          </select>
        </div>

        <div class="table-wrap mt-14">
          <table class="data-table">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Asamblea</th>
                <th>Modalidad</th>
                <th>Fecha y hora</th>
                <th>Lugar</th>
                <th>Asistencia</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in asambleasFiltradas" :key="a.id">
                <td><strong>{{ a.id }}</strong></td>
                <td>{{ a.tipo }}</td>
                <td><span class="badge badge-neutral">{{ a.modalidad }}</span></td>
                <td>
                  <span class="meta-line">
                    <Calendar :size="13" /> {{ a.fecha }} · {{ a.hora }}
                  </span>
                </td>
                <td>
                  <span class="meta-line">
                    <MapPin :size="13" /> {{ a.lugar }}
                  </span>
                </td>
                <td>
                  <strong>{{ a.asistentes }} / {{ a.total }}</strong>
                </td>
                <td>
                  <span
                    class="badge"
                    :class="a.esActiva ? 'badge-warning' : 'badge-success'"
                  >
                    {{ a.estado }}
                  </span>
                </td>
                <td>
                  <div class="row-actions">
                    <button
                      v-if="a.esActiva"
                      type="button"
                      class="btn btn-soft btn-xs"
                      @click="abrirPaseLista(a)"
                    >
                      <QrCode :size="13" />
                      Pase de lista
                    </button>
                    <button
                      type="button"
                      class="btn btn-secondary btn-xs"
                      @click="verActa(a)"
                    >
                      <FileText :size="13" />
                      Acta
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!asambleasFiltradas.length">
                <td colspan="8" class="empty-cell">No hay asambleas que coincidan con el filtro.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <!-- PESTAÑA 2: PASE DE LISTA EN VIVO -->
    <template v-else>
      <div class="sub-toolbar">
        <div class="event-controls">
          <div class="segmented">
            <button
              type="button"
              :class="{ active: tipoEvento === 'Asamblea' }"
              @click="cambiarTipo('Asamblea')"
            >
              Asamblea
            </button>
            <button
              type="button"
              :class="{ active: tipoEvento === 'Tequio' }"
              @click="cambiarTipo('Tequio')"
            >
              Tequio
            </button>
          </div>
          <select
            v-if="tipoEvento === 'Asamblea'"
            v-model="eventoSeleccionado"
            class="form-control event-select"
          >
            <option>{{ state.asambleaActiva.tipo }} — {{ state.asambleaActiva.fecha }}</option>
          </select>
          <select
            v-else
            v-model="tequioActivoId"
            class="form-control event-select"
          >
            <option
              v-for="t in tequiosProgramados"
              :key="t.id"
              :value="t.id"
            >
              Tequio — {{ t.nombre }} — {{ t.fecha }}
            </option>
            <option v-if="!tequiosProgramados.length" value="">
              Sin tequios programados
            </option>
          </select>
        </div>

        <button
          v-if="tipoEvento === 'Asamblea'"
          type="button"
          class="btn btn-secondary"
          @click="router.push('/asambleas/acta')"
        >
          Ir al Acta de asamblea
          <ArrowRight :size="15" />
        </button>
        <div v-else style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button
            type="button"
            class="btn btn-secondary"
            @click="router.push('/tequios')"
          >
            Volver a tequios
          </button>
          <button
            v-if="tequioActivoId"
            type="button"
            class="btn btn-primary"
            @click="cerrarTequio"
          >
            Finalizar tequio ({{ tequioPresentes.length }} / {{ totalPadronActivo }})
          </button>
        </div>
      </div>

      <!-- KPIs -->
      <div class="kpi-row">
        <div class="kpi-card kpi-success">
          <div class="kpi-label">Presentes</div>
          <div class="kpi-value">{{ kpiPresentes }}</div>
          <div v-if="tipoEvento === 'Asamblea'" class="kpi-sub">{{ quorumPorcentaje }}% de quórum</div>
        </div>
        <div class="kpi-card kpi-danger">
          <div class="kpi-label">Faltantes</div>
          <div class="kpi-value">{{ kpiFaltantes }}</div>
          <div class="kpi-sub">Pendientes por registrar</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total padrón activo</div>
          <div class="kpi-value">{{ totalPadronActivo }}</div>
          <div class="kpi-sub">Mayores de 18 años</div>
        </div>
      </div>

      <!-- Cuerpo en 2 columnas -->
      <div class="pase-grid">
        <section class="card scanner-card">
          <h2 class="card-title">Escáner de credenciales</h2>

          <div class="scanner-box">
            <div class="scanner-icon-wrap">
              <QrCode :size="44" />
            </div>
            <div class="scanner-title">Escanear credencial municipal con lector o cámara</div>
            <div class="scanner-status">
              <span class="pulse-dot" />
              Listo para escanear
            </div>
            <button type="button" class="btn btn-soft mt-10" @click="simularEscaneo">
              <ScanLine :size="15" />
              Simular escaneo QR (demo)
            </button>
          </div>

          <div class="manual-block">
            <label class="form-label">
              Respaldo manual (si olvidó o extravió su credencial)
            </label>
            <div class="manual-row">
              <div class="search-wrap">
                <Search :size="16" class="search-icon" />
                <input
                  v-model="queryManual"
                  type="text"
                  class="form-control pl-34"
                  placeholder="Escribe ID/número (ej. SBC-0143) o nombre completo..."
                  @keyup.enter="registrar()"
                />
              </div>
              <button type="button" class="btn btn-primary" @click="registrar()">
                Registrar asistencia
              </button>
            </div>

            <div v-if="faltantesRapidos.length" class="quick-pending">
              <span class="quick-pending-label">Pendientes para probar:</span>
              <button
                v-for="c in faltantesRapidos.slice(0, 3)"
                :key="c.id"
                type="button"
                class="chip-btn"
                @click="registrar(c.id)"
              >
                + {{ c.id }} · {{ c.nombre }}
              </button>
            </div>
          </div>

          <div
            v-if="feedback"
            class="feedback-box"
            :class="feedback.ok ? (feedback.alreadyRegistered ? 'fb-warn' : 'fb-ok') : 'fb-err'"
          >
            <CheckCircle2 v-if="feedback.ok" :size="18" />
            <AlertCircle v-else :size="18" />
            <span>{{ feedback.message }}</span>
          </div>
        </section>

        <aside class="card">
          <div class="list-head">
            <h2 class="card-title">Últimas asistencias registradas</h2>
            <span class="badge badge-neutral">{{ presentesLista.length }} en vista</span>
          </div>

          <div class="attendance-list">
            <div v-for="c in presentesLista" :key="c.id" class="attendance-row">
              <div class="avatar-init">{{ iniciales(c) }}</div>
              <div class="att-info">
                <div class="att-name">{{ fullName(c) }}</div>
                <div class="att-folio">{{ c.id }}</div>
              </div>
              <div class="att-right">
                <div class="att-time">
                  <Clock :size="12" />
                  {{ tipoEvento === 'Asamblea' ? (c.horaRegistro || '10:05 h') : '08:15 h' }}
                </div>
                <span class="badge badge-success">Presente</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </template>

    <!-- Modal de consulta de acta archivada -->
    <div v-if="actaSeleccionada" class="modal-overlay" @click.self="actaSeleccionada = null">
      <div class="modal-box">
        <div class="modal-head">
          <div>
            <h3 class="card-title" style="margin: 0;">
              {{ actaSeleccionada.tipo }}
            </h3>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              {{ actaSeleccionada.actaFolio }} · {{ actaSeleccionada.fecha }} ({{ actaSeleccionada.hora }} – {{ actaSeleccionada.horaCierre || 'Cerrada' }})
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-xs" @click="actaSeleccionada = null">
            Cerrar
          </button>
        </div>

        <div class="modal-meta">
          <span class="badge badge-success">{{ actaSeleccionada.estatusActa || 'Archivada' }}</span>
          <span class="badge badge-neutral">{{ actaSeleccionada.lugar }}</span>
          <span class="badge badge-primary">
            Asistencia: {{ actaSeleccionada.presentesFinal }} / {{ actaSeleccionada.totalPadronFinal }}
          </span>
        </div>

        <div class="acuerdos-box">
          <strong style="font-size: 13px; display: block; margin-bottom: 8px;">
            Acuerdos registrados ({{ actaSeleccionada.acuerdos?.length || 0 }})
          </strong>
          <ul v-if="actaSeleccionada.acuerdos?.length" class="acuerdos-list">
            <li v-for="ac in actaSeleccionada.acuerdos" :key="ac.id">
              <strong>{{ ac.titulo }}:</strong> {{ ac.detalle }}
            </li>
          </ul>
          <p v-else style="font-size: 12.5px; color: var(--text-muted); margin: 0;">
            No hay acuerdos capturados en esta acta.
          </p>
        </div>
      </div>
    </div>

    <!-- Modal para programar nueva asamblea -->
    <div v-if="showNuevaAsamblea" class="modal-overlay" @click.self="showNuevaAsamblea = false">
      <div class="modal-box">
        <div class="modal-head">
          <div>
            <h3 class="card-title" style="margin: 0;">Programar nueva asamblea</h3>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              La asamblea actual se archivará automáticamente en el historial.
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-xs" @click="showNuevaAsamblea = false">
            Cerrar
          </button>
        </div>

        <div style="display: grid; gap: 12px; margin-top: 12px;">
          <div>
            <label class="form-label">Tipo de asamblea</label>
            <input
              v-model="nuevaAsamblea.tipo"
              type="text"
              class="form-control"
              placeholder="Ej. Asamblea General Ordinaria"
            />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <label class="form-label">Modalidad</label>
              <select v-model="nuevaAsamblea.modalidad" class="form-control">
                <option value="Ordinaria">Ordinaria</option>
                <option value="Extraordinaria">Extraordinaria</option>
              </select>
            </div>
            <div>
              <label class="form-label">Hora</label>
              <input
                v-model="nuevaAsamblea.hora"
                type="text"
                class="form-control"
                placeholder="10:00 h"
              />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div>
              <label class="form-label">Fecha</label>
              <input
                v-model="nuevaAsamblea.fecha"
                type="text"
                class="form-control"
                placeholder="10 ene 2027"
              />
            </div>
            <div>
              <label class="form-label">Lugar</label>
              <input
                v-model="nuevaAsamblea.lugar"
                type="text"
                class="form-control"
                placeholder="Explanada Municipal"
              />
            </div>
          </div>

          <div>
            <label class="form-label">Mensaje del citatorio (opcional)</label>
            <textarea
              v-model="nuevaAsamblea.mensajeCitatorio"
              class="form-control"
              rows="2"
              placeholder="Asuntos generales a tratar..."
            />
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px;">
            <button type="button" class="btn btn-secondary" @click="showNuevaAsamblea = false">
              Cancelar
            </button>
            <button type="button" class="btn btn-primary" @click="crearNuevaAsamblea">
              Guardar asamblea
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.tabs-pill {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 4px;
  gap: 4px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--primary-soft);
  color: var(--primary);
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.filter-select {
  width: auto;
  min-width: 170px;
}

.mt-14 { margin-top: 14px; }

.meta-line {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-xs {
  padding: 5px 10px;
  font-size: 12px;
  white-space: nowrap;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: 24px !important;
}

.sub-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.event-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.segmented {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 3px;
}

.segmented button {
  border: none;
  background: transparent;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
}

.segmented button.active {
  background: var(--primary);
  color: #FFFFFF;
}

.event-select {
  width: auto;
  min-width: min(290px, 100%);
  max-width: 100%;
}

.kpi-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.kpi-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 16px 20px;
  min-width: 0;
}

.kpi-success {
  background: #F1F8F3;
  border-color: #C7E3D0;
}

.kpi-danger {
  background: #FDF3F3;
  border-color: #F4CFCF;
}

.kpi-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-secondary);
}

.kpi-value {
  font-size: 32px;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1.15;
  margin-top: 4px;
}

.kpi-success .kpi-value { color: var(--success-text); }
.kpi-danger .kpi-value { color: var(--danger-text); }

.kpi-sub {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 4px;
}

.pase-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(300px, 1fr);
  gap: 18px;
  align-items: start;
}

.scanner-card,
aside.card {
  min-width: 0;
}

.card-title {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 700;
}

.scanner-box {
  border: 2px dashed #BFD3CA;
  background: #F7FAF8;
  border-radius: var(--radius-md);
  padding: 28px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.scanner-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 16px;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
}

.scanner-title {
  font-weight: 600;
  color: var(--text-main);
}

.scanner-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  color: var(--success-text);
  font-weight: 600;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success-text);
}

.mt-10 { margin-top: 8px; }

.manual-block {
  margin-top: 20px;
}

.manual-row {
  display: flex;
  gap: 10px;
}

.manual-row .btn {
  flex-shrink: 0;
}

.search-wrap {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.pl-34 { padding-left: 34px; }

.quick-pending {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
}

.quick-pending-label {
  font-size: 12px;
  color: var(--text-muted);
}

.chip-btn {
  border: 1px solid var(--border);
  background: var(--bg-app);
  color: var(--text-main);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.chip-btn:hover {
  background: var(--primary-soft);
  border-color: #B7D4C8;
  color: var(--primary);
}

.feedback-box {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
}

.feedback-box :deep(svg) {
  flex-shrink: 0;
}

.feedback-box span {
  min-width: 0;
  overflow-wrap: break-word;
}

.fb-ok { background: var(--success-bg); color: var(--success-text); border: 1px solid #B7E1C4; }
.fb-warn { background: var(--warning-bg); color: var(--warning-text); border: 1px solid #F7D78E; }
.fb-err { background: var(--danger-bg); color: var(--danger-text); border: 1px solid #F5C2C0; }

.list-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.list-head .card-title { margin-bottom: 0; }

.attendance-list {
  display: flex;
  flex-direction: column;
}

.attendance-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid #EDF1EF;
}

.attendance-row:last-child { border-bottom: none; }

.avatar-init {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 12px;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.att-info {
  flex: 1;
  min-width: 0;
}

.att-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
  overflow-wrap: break-word;
}

.att-folio {
  font-size: 11.5px;
  color: var(--text-muted);
}

.att-right {
  flex-shrink: 0;
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.att-time {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(16, 24, 40, 0.45);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 50;
}

.modal-box {
  background: var(--surface);
  border-radius: var(--radius-md);
  width: 100%;
  max-width: 580px;
  padding: 20px;
  box-shadow: var(--shadow-sheet);
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.modal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.acuerdos-box {
  background: #F8FAF9;
  border: 1px solid #DCE3DF;
  border-radius: var(--radius-sm);
  padding: 14px;
}

.acuerdos-list {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-main);
}

.acuerdos-list li + li {
  margin-top: 8px;
}

@media (max-width: 1040px) {
  .pase-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .page-header > .btn {
    width: 100%;
    justify-content: center;
    min-height: 42px;
  }
  .event-controls {
    flex-direction: column;
    align-items: stretch;
  }
  .segmented {
    width: 100%;
    display: flex;
  }
  .segmented button {
    flex: 1;
    padding: 9px 12px;
    text-align: center;
  }
  .event-select {
    width: 100%;
    min-width: 0;
  }
  .manual-row {
    flex-direction: column;
  }
  .manual-row .btn {
    width: 100%;
    justify-content: center;
    min-height: 44px;
  }
  .scanner-box {
    padding: 20px 14px;
  }
  .scanner-icon-wrap {
    width: 58px;
    height: 58px;
  }
  .scanner-box .btn {
    width: 100%;
    justify-content: center;
    min-height: 44px;
  }
  .chip-btn {
    padding: 7px 12px;
    min-height: 36px;
  }
}

@media (max-width: 560px) {
  .kpi-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .kpi-card {
    padding: 14px;
  }
  .kpi-value {
    font-size: 26px;
  }
  .kpi-row .kpi-card:nth-child(3) {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-areas:
      'label val'
      'sub val';
    align-items: center;
    gap: 2px 12px;
  }
  .kpi-row .kpi-card:nth-child(3) .kpi-label { grid-area: label; }
  .kpi-row .kpi-card:nth-child(3) .kpi-sub { grid-area: sub; margin-top: 0; }
  .kpi-row .kpi-card:nth-child(3) .kpi-value { grid-area: val; margin-top: 0; font-size: 28px; }
}

@media (max-width: 380px) {
  .attendance-row {
    flex-wrap: wrap;
    gap: 8px 10px;
  }
  .att-right {
    flex-direction: row;
    align-items: center;
    width: 100%;
    justify-content: space-between;
    padding-left: 46px;
  }
}
</style>
