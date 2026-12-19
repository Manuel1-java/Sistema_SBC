<script setup>
import { ref, reactive, computed } from 'vue'
import { Coins, HeartHandshake, Sparkles, Plus, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const { state, addFestividad, fullName, formatCurrency } = useSbcStore()

const activeTab = ref('efectivo')
const toast = ref('')
const errorFest = ref('')

const festividades = computed(() => state.festividades)

const formCoop = reactive({
  citizenId: state.citizens[0]?.id || '',
  festividad: state.festividades[0]?.nombre || 'Fiesta Patronal',
  monto: 500,
  fecha: '18 dic 2026',
  recibio: 'Tesorero Comisión',
})

const formApoyo = reactive({
  citizenId: state.citizens[0]?.id || '',
  festividad: state.festividades[2]?.nombre || state.festividades[0]?.nombre || 'Posadas',
  modalidad: 'Especie',
  descripcion: '',
  fecha: '18 dic 2026',
})

const formFest = reactive({
  nombre: '',
  anio: 2026,
  fecha: '',
  meta: 0,
})

const cooperacionesAll = computed(() => {
  const rows = []
  for (const c of state.citizens) {
    for (const x of c.cooperaciones) {
      rows.push({ citizenId: c.id, ciudadano: fullName(c), ...x })
    }
  }
  return rows
})

const apoyosAll = computed(() => {
  const rows = []
  for (const c of state.citizens) {
    for (const a of c.apoyos) {
      rows.push({ citizenId: c.id, ciudadano: fullName(c), ...a })
    }
  }
  return rows
})

const totalEfectivoMuestra = computed(() =>
  cooperacionesAll.value.reduce((acc, x) => acc + (Number(x.monto) || 0), 0)
)

function avisar(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2400)
}

function registrarCooperacion() {
  const citizen = state.citizens.find((c) => c.id === formCoop.citizenId)
  if (!citizen || !formCoop.monto || formCoop.monto <= 0) return
  citizen.cooperaciones.unshift({
    modalidad: 'Efectivo',
    festividad: formCoop.festividad,
    monto: Number(formCoop.monto),
    fecha: formCoop.fecha,
    recibio: formCoop.recibio.trim() || 'Tesorero Comisión',
  })
  avisar(`Cooperación de ${formatCurrency(formCoop.monto)} registrada a ${fullName(citizen)}.`)
}

function registrarApoyo() {
  const citizen = state.citizens.find((c) => c.id === formApoyo.citizenId)
  if (!citizen || !formApoyo.descripcion.trim()) return
  citizen.apoyos.unshift({
    modalidad: formApoyo.modalidad,
    festividad: formApoyo.festividad,
    descripcion: formApoyo.descripcion.trim(),
    fecha: formApoyo.fecha,
  })
  formApoyo.descripcion = ''
  avisar(`Apoyo en ${formApoyo.modalidad.toLowerCase()} registrado a ${fullName(citizen)}.`)
}

function crearFestividad() {
  errorFest.value = ''
  const res = addFestividad(formFest)
  if (!res.ok) {
    errorFest.value = res.message
    return
  }
  formCoop.festividad = res.festividad.nombre
  formApoyo.festividad = res.festividad.nombre
  formFest.nombre = ''
  formFest.fecha = ''
  formFest.meta = 0
  avisar(`Festividad "${res.festividad.nombre}" agregada y lista para cooperaciones.`)
}

function totalPorFestividad(nombre) {
  return cooperacionesAll.value
    .filter((c) => c.festividad === nombre)
    .reduce((acc, x) => acc + (Number(x.monto) || 0), 0)
}

function apoyosPorFestividad(nombre) {
  return apoyosAll.value.filter((a) => a.festividad === nombre).length
}

function porcentajeMeta(f) {
  if (!f.meta || f.meta <= 0) return 0
  return Math.min(100, (totalPorFestividad(f.nombre) / f.meta) * 100)
}
</script>

<template>
  <div>
    <div class="page-header">
      <div class="header-copy">
        <h1 class="page-title">Festividades, Cooperaciones y Apoyos</h1>
        <p class="page-subtitle">
          Aportaciones en efectivo y participaciones en especie o trabajo
        </p>
      </div>
      <div class="tabs-pill">
        <button type="button" :class="{ active: activeTab === 'efectivo' }" @click="activeTab = 'efectivo'">
          <Coins :size="15" /> Cooperaciones
        </button>
        <button type="button" :class="{ active: activeTab === 'apoyos' }" @click="activeTab = 'apoyos'">
          <HeartHandshake :size="15" /> Especie / trabajo
        </button>
        <button type="button" :class="{ active: activeTab === 'festividades' }" @click="activeTab = 'festividades'; errorFest = ''">
          <Sparkles :size="15" /> Festividades
        </button>
      </div>
    </div>

    <div v-if="toast" class="toast-ok">
      <CheckCircle2 :size="16" /> {{ toast }}
    </div>

    <div class="kpi-row">
      <div class="card kpi-mini kpi-highlight">
        <span>Total registrado (vista 2026)</span>
        <strong>{{ formatCurrency(totalEfectivoMuestra) }}</strong>
      </div>
      <div class="card kpi-mini">
        <span>Apoyos especie / trabajo</span>
        <strong>{{ apoyosAll.length }}</strong>
      </div>
      <div class="card kpi-mini">
        <span>Festividades registradas</span>
        <strong>{{ festividades.length }}</strong>
      </div>
    </div>

    <!-- Cooperaciones en efectivo -->
    <div v-if="activeTab === 'efectivo'" class="two-col">
      <section class="card">
        <h2 class="card-title">Registrar cooperación</h2>
        <div class="mt-12">
          <label class="form-label">Ciudadano</label>
          <select v-model="formCoop.citizenId" class="form-control">
            <option v-for="c in state.citizens" :key="c.id" :value="c.id">{{ fullName(c) }} · {{ c.id }}</option>
          </select>
        </div>
        <div class="mt-12">
          <label class="form-label">Festividad</label>
          <select v-model="formCoop.festividad" class="form-control">
            <option v-for="f in festividades" :key="f.id">{{ f.nombre }}</option>
          </select>
        </div>
        <div class="form-grid-2 mt-12">
          <div>
            <label class="form-label">Monto (MXN)</label>
            <input v-model.number="formCoop.monto" type="number" min="1" class="form-control" />
          </div>
          <div>
            <label class="form-label">Fecha</label>
            <input v-model="formCoop.fecha" type="text" class="form-control" />
          </div>
        </div>
        <div class="mt-12">
          <label class="form-label">Recibió (comisión / tesorero)</label>
          <input v-model="formCoop.recibio" type="text" class="form-control" />
        </div>
        <button type="button" class="btn btn-primary full-btn mt-14" @click="registrarCooperacion">
          <Plus :size="15" /> Registrar cooperación
        </button>
      </section>

      <section class="card">
        <h2 class="card-title" style="margin-bottom: 12px;">Historial de cooperaciones en efectivo</h2>
        <div class="table-wrap">
          <table class="data-table fest-table">
            <thead>
              <tr>
                <th>Ciudadano</th>
                <th>Festividad</th>
                <th>Fecha</th>
                <th>Recibió</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(c, i) in cooperacionesAll" :key="i">
                <td><strong>{{ c.ciudadano }}</strong><div class="sub">{{ c.citizenId }}</div></td>
                <td>{{ c.festividad }}</td>
                <td class="nowrap-cell">{{ c.fecha }}</td>
                <td>{{ c.recibio }}</td>
                <td><strong class="monto-val">{{ formatCurrency(c.monto) }}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- Apoyos en especie o trabajo -->
    <div v-else-if="activeTab === 'apoyos'" class="two-col">
      <section class="card">
        <h2 class="card-title">Registrar apoyo en especie o trabajo</h2>
        <div class="mt-12">
          <label class="form-label">Ciudadano</label>
          <select v-model="formApoyo.citizenId" class="form-control">
            <option v-for="c in state.citizens" :key="c.id" :value="c.id">{{ fullName(c) }} · {{ c.id }}</option>
          </select>
        </div>
        <div class="form-grid-2 mt-12">
          <div>
            <label class="form-label">Modalidad</label>
            <select v-model="formApoyo.modalidad" class="form-control">
              <option>Especie</option>
              <option>Trabajo</option>
            </select>
          </div>
          <div>
            <label class="form-label">Festividad</label>
            <select v-model="formApoyo.festividad" class="form-control">
              <option v-for="f in festividades" :key="f.id">{{ f.nombre }}</option>
            </select>
          </div>
        </div>
        <div class="mt-12">
          <label class="form-label">Descripción (ej. velas, comida, barrer, premio de rifa)</label>
          <textarea v-model="formApoyo.descripcion" rows="3" class="form-control" />
        </div>
        <button type="button" class="btn btn-primary full-btn mt-14" @click="registrarApoyo">
          <Plus :size="15" /> Registrar apoyo
        </button>
      </section>

      <section class="card">
        <h2 class="card-title" style="margin-bottom: 12px;">Apoyos registrados</h2>
        <div class="table-wrap">
          <table class="data-table fest-table">
            <thead>
              <tr>
                <th>Ciudadano</th>
                <th>Modalidad</th>
                <th>Festividad</th>
                <th>Descripción</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(a, i) in apoyosAll" :key="i">
                <td><strong>{{ a.ciudadano }}</strong><div class="sub">{{ a.citizenId }}</div></td>
                <td><span class="badge badge-primary">{{ a.modalidad }}</span></td>
                <td>{{ a.festividad }}</td>
                <td>{{ a.descripcion }}</td>
                <td class="nowrap-cell">{{ a.fecha }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- Festividades -->
    <div v-else class="two-col">
      <section class="card">
        <h2 class="card-title">Nueva festividad</h2>
        <div v-if="errorFest" class="error-box mt-12">
          <AlertCircle :size="15" /> {{ errorFest }}
        </div>
        <div class="mt-12">
          <label class="form-label">Nombre de la festividad *</label>
          <input
            v-model="formFest.nombre"
            type="text"
            class="form-control"
            placeholder="Ej. Semana Santa, Fiestas Patrias"
            @keyup.enter="crearFestividad"
          />
        </div>
        <div class="form-grid-2 mt-12">
          <div>
            <label class="form-label">Año</label>
            <input v-model.number="formFest.anio" type="number" min="2020" max="2100" class="form-control" />
          </div>
          <div>
            <label class="form-label">Meta ref. (MXN)</label>
            <input v-model.number="formFest.meta" type="number" min="0" class="form-control" />
          </div>
        </div>
        <div class="mt-12">
          <label class="form-label">Fecha o temporada</label>
          <input v-model="formFest.fecha" type="text" class="form-control" placeholder="Ej. Septiembre 2026" />
        </div>
        <button type="button" class="btn btn-primary full-btn mt-14" @click="crearFestividad">
          <Plus :size="15" /> Crear festividad
        </button>
      </section>

      <div class="fest-grid">
        <article v-for="f in festividades" :key="f.id" class="card">
          <div class="fest-top">
            <h3 class="card-title">{{ f.nombre }}</h3>
            <span class="badge badge-neutral">{{ f.anio }}</span>
          </div>
          <p class="sub" style="margin: 4px 0 12px;">{{ f.fecha }}</p>
          <div class="fest-amount">
            <span>Registrado en muestra:</span>
            <strong>{{ formatCurrency(totalPorFestividad(f.nombre)) }}</strong>
          </div>
          <div v-if="f.meta > 0" class="progress-track">
            <div
              class="progress-fill"
              :style="{ width: `${porcentajeMeta(f)}%` }"
            />
          </div>
          <div class="fest-footer mt-8">
            <span class="sub">
              {{ f.meta > 0 ? `Referencia: ${formatCurrency(f.meta)}` : 'Sin meta de referencia' }}
            </span>
            <span class="sub">{{ apoyosPorFestividad(f.nombre) }} apoyo(s)</span>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-copy {
  min-width: 0;
}

.tabs-pill {
  display: inline-flex;
  flex-wrap: wrap;
  max-width: 100%;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 4px;
  gap: 4px;
}
.tabs-pill button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: none;
  background: transparent;
  padding: 7px 13px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--text-secondary);
  cursor: pointer;
}
.tabs-pill button :deep(svg) { flex-shrink: 0; }
.tabs-pill button.active { background: var(--primary-soft); color: var(--primary); }

.toast-ok {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  background: var(--success-bg);
  color: var(--success-text);
  border: 1px solid #B7E1C4;
  padding: 9px 14px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
}
.toast-ok :deep(svg) { flex-shrink: 0; }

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
.error-box :deep(svg) { flex-shrink: 0; }

.kpi-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}
.kpi-mini {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.kpi-mini span { font-size: 12px; color: var(--text-secondary); font-weight: 600; }
.kpi-mini strong { font-size: 26px; color: var(--primary); margin-top: 2px; overflow-wrap: break-word; }

.two-col {
  display: grid;
  grid-template-columns: minmax(270px, 330px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.two-col > *,
.fest-grid > * {
  min-width: 0;
}
.form-control {
  max-width: 100%;
  min-width: 0;
}

.card-title { margin: 0; font-size: 15.5px; font-weight: 700; overflow-wrap: break-word; }
.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.mt-8 { margin-top: 8px; }
.mt-12 { margin-top: 12px; }
.mt-14 { margin-top: 14px; }
.full-btn { width: 100%; }
.sub { font-size: 11.5px; color: var(--text-muted); }

.table-wrap {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.nowrap-cell { white-space: nowrap; }
.monto-val { color: var(--primary); white-space: nowrap; }

.fest-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.fest-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 6px 8px;
}
.fest-top .card-title { min-width: 0; }
.fest-amount {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 4px 10px;
  font-size: 13px;
  margin-bottom: 8px;
}
.fest-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 10px;
}
.progress-track { height: 8px; border-radius: 999px; background: var(--surface-muted); overflow: hidden; }
.progress-fill { height: 100%; background: var(--primary); border-radius: 999px; }

@media (max-width: 1100px) {
  .two-col { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .kpi-mini { padding: 13px 14px; }
  .kpi-mini strong { font-size: 22px; }
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .tabs-pill {
    display: flex;
    width: 100%;
    border-radius: var(--radius-md);
  }
  .tabs-pill button {
    flex: 1 1 auto;
    padding: 8px 10px;
    font-size: 12.5px;
    min-height: 40px;
  }
  .fest-grid { grid-template-columns: 1fr; }
  .fest-table { min-width: 520px; }
  .full-btn {
    min-height: 42px;
    justify-content: center;
  }
}

@media (max-width: 600px) {
  .kpi-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .kpi-highlight {
    grid-column: 1 / -1;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 4px 12px;
  }
  .kpi-highlight strong { margin-top: 0; font-size: 24px; }
}

@media (max-width: 480px) {
  .form-grid-2 { grid-template-columns: 1fr; }
}

@media (max-width: 400px) {
  .tabs-pill button {
    font-size: 12px;
    padding: 8px 8px;
  }
  .kpi-mini strong { font-size: 20px; }
}
</style>
