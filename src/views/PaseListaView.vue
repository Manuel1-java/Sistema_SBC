<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ScanLine,
  QrCode,
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Clock,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const route = useRoute()
const router = useRouter()
const {
  state,
  totalPadronActivo,
  presentesAsamblea,
  faltantesAsamblea,
  quorumPorcentaje,
  markAttendance,
  fullName,
} = useSbcStore()

const tipoEvento = ref('Asamblea')
const eventoSeleccionado = ref('Asamblea General Ordinaria — 20 dic 2026')
const queryManual = ref('')
const feedback = ref(null)

// Registro local temporal si se cambia a modo Tequio durante la demo
const tequioPresentes = ref(['SBC-0139', 'SBC-0141', 'SBC-0142', 'SBC-0127'])

onMounted(() => {
  if (route.query.modo === 'tequio') {
    tipoEvento.value = 'Tequio'
    eventoSeleccionado.value = 'Tequio — Limpieza de camino — 26 dic 2026'
  }
})

function cambiarTipo(tipo) {
  tipoEvento.value = tipo
  feedback.value = null
  if (tipo === 'Asamblea') {
    eventoSeleccionado.value = `${state.asambleaActiva.tipo} — ${state.asambleaActiva.fecha}`
  } else {
    eventoSeleccionado.value = 'Tequio — Limpieza de camino — 26 dic 2026'
  }
}

const kpiPresentes = computed(() =>
  tipoEvento.value === 'Asamblea' ? presentesAsamblea.value : 114 + tequioPresentes.value.length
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
    <div class="page-header">
      <div>
        <h1 class="page-title">Pase de lista en vivo</h1>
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
          <select v-model="eventoSeleccionado" class="form-control event-select">
            <template v-if="tipoEvento === 'Asamblea'">
              <option>{{ state.asambleaActiva.tipo }} — {{ state.asambleaActiva.fecha }}</option>
              <option>Asamblea Extraordinaria — 15 oct 2026</option>
            </template>
            <template v-else>
              <option>Tequio — Limpieza de camino — 26 dic 2026</option>
              <option>Tequio — Mantenimiento plaza — 12 sep 2026</option>
            </template>
          </select>
        </div>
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
      <button
        v-else
        type="button"
        class="btn btn-secondary"
        @click="router.push('/tequios')"
      >
        Volver a tequios
        <ArrowRight :size="15" />
      </button>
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
  </div>
</template>

<style scoped>
.event-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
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
  min-width: 0;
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
