<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Briefcase, Building2, CheckCircle2, ArrowRight } from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const { state, fullName } = useSbcStore()

const activeTab = ref('asignacion')
const areaFiltro = ref('Todas')
const toast = ref('')

const catalogo = ref([
  { id: 1, area: 'Ayuntamiento', nombre: 'Topil', descripcion: 'Apoyo operativo, vigilancia y entrega de citatorios.' },
  { id: 2, area: 'Ayuntamiento', nombre: 'Suplente de Policía', descripcion: 'Auxilio en seguridad comunitaria.' },
  { id: 3, area: 'Ayuntamiento', nombre: 'Tesorera de Comité', descripcion: 'Recepción y resguardo de cooperaciones.' },
  { id: 4, area: 'Iglesia', nombre: 'Tequitlato', descripcion: 'Organización de actividades y celebraciones religiosas.' },
  { id: 5, area: 'Iglesia', nombre: 'Fiscal', descripcion: 'Resguardo y coordinación del templo.' },
  { id: 6, area: 'Escuela (por confirmar)', nombre: 'Vocal de Padres de Familia', descripcion: 'Sujeto a validación en la visita municipal.' },
])

const asignForm = reactive({
  citizenId: state.citizens[0]?.id || '',
  area: 'Ayuntamiento',
  cargoNombre: 'Topil',
  periodo: '2026–2027',
  estado: 'Activo',
})

const catForm = reactive({
  area: 'Ayuntamiento',
  nombre: '',
  descripcion: '',
})

const historialGlobal = computed(() => {
  const rows = []
  for (const c of state.citizens) {
    for (const cg of c.cargos) {
      rows.push({
        citizenId: c.id,
        ciudadano: fullName(c),
        ...cg,
      })
    }
  }
  return rows.filter((r) => areaFiltro.value === 'Todas' || r.area === areaFiltro.value)
})

const catalogoFiltrado = computed(() =>
  catalogo.value.filter((c) => areaFiltro.value === 'Todas' || c.area === areaFiltro.value)
)

function avisar(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2400)
}

function asignarCargo() {
  const citizen = state.citizens.find((c) => c.id === asignForm.citizenId)
  if (!citizen || !asignForm.cargoNombre.trim()) return
  citizen.cargos.unshift({
    periodo: asignForm.periodo.trim() || '2026–2027',
    area: asignForm.area,
    nombre: asignForm.cargoNombre.trim(),
    estado: asignForm.estado,
  })
  avisar(`Cargo asignado a ${fullName(citizen)}.`)
}

function agregarAlCatalogo() {
  if (!catForm.nombre.trim()) return
  catalogo.value.push({
    id: Date.now(),
    area: catForm.area,
    nombre: catForm.nombre.trim(),
    descripcion: catForm.descripcion.trim() || 'Sin descripción.',
  })
  catForm.nombre = ''
  catForm.descripcion = ''
  avisar('Cargo agregado al catálogo.')
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Cargos Escalafonarios</h1>
        <p class="page-subtitle">
          Control civil y religioso por periodo (área escolar marcada por confirmar)
        </p>
      </div>
      <div class="tabs-pill">
        <button type="button" :class="{ active: activeTab === 'asignacion' }" @click="activeTab = 'asignacion'">
          <Briefcase :size="15" /> Asignación e historial
        </button>
        <button type="button" :class="{ active: activeTab === 'catalogo' }" @click="activeTab = 'catalogo'">
          <Building2 :size="15" /> Catálogo ({{ catalogo.length }})
        </button>
      </div>
    </div>

    <div v-if="toast" class="toast-ok">
      <CheckCircle2 :size="16" /> {{ toast }}
    </div>

    <div class="two-col">
      <!-- Formulario izquierdo -->
      <section class="card">
        <template v-if="activeTab === 'asignacion'">
          <h2 class="card-title">Asignar cargo a ciudadano</h2>
          <div class="mt-12">
            <label class="form-label">Ciudadano</label>
            <select v-model="asignForm.citizenId" class="form-control">
              <option v-for="c in state.citizens" :key="c.id" :value="c.id">
                {{ fullName(c) }} · {{ c.id }}
              </option>
            </select>
          </div>
          <div class="mt-12">
            <label class="form-label">Área / Origen</label>
            <select v-model="asignForm.area" class="form-control">
              <option>Ayuntamiento</option>
              <option>Iglesia</option>
              <option>Escuela (por confirmar)</option>
            </select>
          </div>
          <div class="mt-12">
            <label class="form-label">Cargo</label>
            <input v-model="asignForm.cargoNombre" list="cargos-dl" type="text" class="form-control" />
            <datalist id="cargos-dl">
              <option v-for="cat in catalogo" :key="cat.id" :value="cat.nombre" />
            </datalist>
          </div>
          <div class="form-grid-2 mt-12">
            <div>
              <label class="form-label">Periodo</label>
              <input v-model="asignForm.periodo" type="text" class="form-control" />
            </div>
            <div>
              <label class="form-label">Estado</label>
              <select v-model="asignForm.estado" class="form-control">
                <option>Activo</option>
                <option>Concluido</option>
              </select>
            </div>
          </div>
          <button type="button" class="btn btn-primary full-btn mt-14" @click="asignarCargo">
            <Plus :size="15" /> Guardar asignación
          </button>
        </template>

        <template v-else>
          <h2 class="card-title">Nuevo cargo en catálogo</h2>
          <div class="mt-12">
            <label class="form-label">Área / Origen</label>
            <select v-model="catForm.area" class="form-control">
              <option>Ayuntamiento</option>
              <option>Iglesia</option>
              <option>Escuela (por confirmar)</option>
            </select>
          </div>
          <div class="mt-12">
            <label class="form-label">Nombre del cargo</label>
            <input v-model="catForm.nombre" type="text" class="form-control" placeholder="Ej. Comandante de Topiles" />
          </div>
          <div class="mt-12">
            <label class="form-label">Descripción</label>
            <textarea v-model="catForm.descripcion" rows="3" class="form-control" placeholder="Funciones generales..." />
          </div>
          <button type="button" class="btn btn-primary full-btn mt-14" @click="agregarAlCatalogo">
            <Plus :size="15" /> Agregar al catálogo
          </button>
        </template>
      </section>

      <!-- Tabla derecha -->
      <section class="card">
        <div class="card-head">
          <h2 class="card-title">{{ activeTab === 'asignacion' ? 'Historial escalafonario' : 'Catálogo por área' }}</h2>
          <select v-model="areaFiltro" class="form-control area-select">
            <option>Todas</option>
            <option>Ayuntamiento</option>
            <option>Iglesia</option>
            <option>Escuela (por confirmar)</option>
          </select>
        </div>

        <div v-if="activeTab === 'asignacion'" class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Periodo</th>
                <th>Ciudadano</th>
                <th>Área</th>
                <th>Cargo</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in historialGlobal" :key="i">
                <td>{{ row.periodo }}</td>
                <td><strong>{{ row.ciudadano }}</strong><div class="sub">{{ row.citizenId }}</div></td>
                <td>{{ row.area }}</td>
                <td>{{ row.nombre }}</td>
                <td><span class="badge" :class="row.estado === 'Activo' ? 'badge-primary' : 'badge-neutral'">{{ row.estado }}</span></td>
                <td>
                  <button type="button" class="link-btn" @click="router.push(`/ciudadanos/${row.citizenId}`)">
                    <ArrowRight :size="14" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Área / Origen</th>
                <th>Cargo</th>
                <th>Descripción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cat in catalogoFiltrado" :key="cat.id">
                <td>
                  <span class="badge" :class="cat.area.startsWith('Escuela') ? 'badge-warning' : 'badge-primary'">
                    {{ cat.area }}
                  </span>
                </td>
                <td><strong>{{ cat.nombre }}</strong></td>
                <td class="muted">{{ cat.descripcion }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tabs-pill {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 4px;
  gap: 4px;
}
.tabs-pill button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
}
.tabs-pill button.active { background: var(--primary-soft); color: var(--primary); }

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

.two-col {
  display: grid;
  grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.card-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; }
.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }
.area-select { width: auto; min-width: 190px; }
.form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.mt-12 { margin-top: 12px; }
.mt-14 { margin-top: 14px; }
.full-btn { width: 100%; }
.sub { font-size: 11px; color: var(--text-muted); }
.muted { color: var(--text-secondary); }
.link-btn { border: none; background: transparent; color: var(--primary); cursor: pointer; }

@media (max-width: 960px) {
  .two-col { grid-template-columns: 1fr; }
}
</style>