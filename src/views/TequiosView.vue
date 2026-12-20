<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, QrCode, Calendar, MapPin, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const { state, addTequio } = useSbcStore()

const filtroArea = ref('Todas')
const showForm = ref(false)
const toast = ref('')
const errorForm = ref('')

const tequios = computed(() => state.tequios)

const draft = reactive({
  nombre: '',
  area: 'Caminos y accesos',
  fecha: '2027-01-09',
  hora: '07:00 h',
  lugar: 'Explanada Municipal',
})

const filtrados = computed(() =>
  tequios.value.filter((t) => filtroArea.value === 'Todas' || t.area === filtroArea.value)
)

const programados = computed(() => tequios.value.filter((t) => t.estado === 'Programado'))
const realizados = computed(() => tequios.value.filter((t) => t.estado === 'Realizado'))
const promedioPct = computed(() => {
  if (!realizados.value.length) return 0
  const sum = realizados.value.reduce(
    (a, t) => a + (t.total ? (t.asistentes / t.total) * 100 : 0),
    0
  )
  return Math.round(sum / realizados.value.length)
})

function avisar(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2400)
}

function crearTequio() {
  errorForm.value = ''
  const res = addTequio(draft)
  if (!res.ok) {
    errorForm.value = res.message
    return
  }
  draft.nombre = ''
  showForm.value = false
  avisar(`Tequio ${res.tequio.id} programado para el ${res.tequio.fecha}.`)
}

function abrirPaseLista(tequioId) {
  const idDestino = tequioId || programados.value[0]?.id || ''
  router.push({
    path: '/asambleas/pase-de-lista',
    query: idDestino ? { modo: 'tequio', tequioId: idDestino } : { modo: 'tequio' },
  })
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Gestión de Tequios</h1>
        <p class="page-subtitle">Programación comunitaria filtrable por área y fecha</p>
      </div>
      <div class="header-actions">
        <button
          v-if="programados.length"
          type="button"
          class="btn btn-secondary"
          @click="abrirPaseLista(programados[0].id)"
        >
          <QrCode :size="15" /> Pase de lista tequio
        </button>
        <button type="button" class="btn btn-primary" @click="showForm = !showForm; errorForm = ''">
          <Plus :size="15" /> Programar tequio
        </button>
      </div>
    </div>

    <div v-if="toast" class="toast-ok">
      <CheckCircle2 :size="16" /> {{ toast }}
    </div>

    <div class="kpi-row">
      <div class="card kpi-mini">
        <span>Programados</span>
        <strong>{{ programados.length }}</strong>
      </div>
      <div class="card kpi-mini">
        <span>Realizados</span>
        <strong>{{ realizados.length }}</strong>
      </div>
      <div class="card kpi-mini">
        <span>Asistencia promedio</span>
        <strong>{{ promedioPct }}%</strong>
      </div>
    </div>

    <section v-if="showForm" class="card mb-16">
      <h2 class="card-title" style="margin-bottom: 12px;">Nuevo tequio</h2>
      <div v-if="errorForm" class="error-box mb-12">
        <AlertCircle :size="15" /> {{ errorForm }}
      </div>
      <div class="form-grid">
        <input
          v-model="draft.nombre"
          type="text"
          class="form-control"
          placeholder="Actividad o nombre del tequio"
          @keyup.enter="crearTequio"
        />
        <select v-model="draft.area" class="form-control">
          <option>Caminos y accesos</option>
          <option>Plaza y centro</option>
          <option>Agua potable</option>
          <option>Espacios comunitarios</option>
        </select>
        <input v-model="draft.fecha" type="date" class="form-control" />
        <input v-model="draft.lugar" type="text" class="form-control" placeholder="Punto de reunión" />
        <button type="button" class="btn btn-primary" @click="crearTequio">Guardar</button>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <h2 class="card-title">Listado de tequios</h2>
        <select v-model="filtroArea" class="form-control area-select">
          <option>Todas</option>
          <option>Caminos y accesos</option>
          <option>Plaza y centro</option>
          <option>Agua potable</option>
          <option>Espacios comunitarios</option>
        </select>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Tequio</th>
              <th>Área</th>
              <th>Fecha y hora</th>
              <th>Lugar</th>
              <th>Asistencia</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in filtrados" :key="t.id">
              <td><strong>{{ t.id }}</strong></td>
              <td>{{ t.nombre }}</td>
              <td><span class="badge badge-neutral">{{ t.area }}</span></td>
              <td><span class="meta-line"><Calendar :size="13" /> {{ t.fecha }} · {{ t.hora }}</span></td>
              <td><span class="meta-line"><MapPin :size="13" /> {{ t.lugar }}</span></td>
              <td>{{ t.estado === 'Programado' ? 'Pendiente' : `${t.asistentes} / ${t.total}` }}</td>
              <td>
                <span class="badge" :class="t.estado === 'Programado' ? 'badge-warning' : 'badge-success'">
                  {{ t.estado }}
                </span>
              </td>
              <td>
                <button
                  v-if="t.estado === 'Programado'"
                  type="button"
                  class="btn btn-soft btn-xs"
                  @click="abrirPaseLista(t.id)"
                >
                  <QrCode :size="13" />
                  Pase de lista
                </button>
                <span v-else class="cerrado-label">Cerrado</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.toast-ok {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--success-bg);
  color: var(--success-text);
  border: 1px solid #B7E1C4;
  padding: 9px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
}
.error-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--danger-bg);
  color: var(--danger-text);
  border: 1px solid #F5C2C0;
  padding: 8px 11px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  font-weight: 600;
}
.kpi-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}
.kpi-mini { padding: 14px 18px; display: flex; flex-direction: column; }
.kpi-mini span { font-size: 12px; color: var(--text-secondary); font-weight: 600; }
.kpi-mini strong { font-size: 28px; color: var(--primary); margin-top: 2px; }
.mb-12 { margin-bottom: 12px; }
.mb-16 { margin-bottom: 16px; }
.form-grid { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr auto; gap: 10px; }
.card-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; }
.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }
.area-select { width: auto; min-width: 200px; }
.meta-line { display: inline-flex; align-items: center; gap: 5px; color: var(--text-secondary); }
.btn-xs { padding: 5px 10px; font-size: 12px; display: inline-flex; align-items: center; gap: 5px; }
.cerrado-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }

@media (max-width: 980px) {
  .kpi-row, .form-grid { grid-template-columns: 1fr; }
}
</style>