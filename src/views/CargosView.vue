<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Briefcase, Building2, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const { state, addCatalogoCargo, fullName } = useSbcStore()

const activeTab = ref('asignacion')
const areaFiltro = ref('Todas')
const toast = ref('')
const errorCat = ref('')

const catalogo = computed(() => state.catalogoCargos)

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
  errorCat.value = ''
  const res = addCatalogoCargo(catForm)
  if (!res.ok) {
    errorCat.value = res.message
    return
  }
  asignForm.area = res.cargo.area
  asignForm.cargoNombre = res.cargo.nombre
  catForm.nombre = ''
  catForm.descripcion = ''
  avisar(`Cargo "${res.cargo.nombre}" agregado al catálogo.`)
}
</script>

<template>
  <div>
    <div class="page-header">
      <div class="header-copy">
        <h1 class="page-title">Cargos Escalafonarios</h1>
        <p class="page-subtitle">
          Control civil y religioso por periodo (área escolar marcada por confirmar)
        </p>
      </div>
      <div class="tabs-pill">
        <button type="button" :class="{ active: activeTab === 'asignacion' }" @click="activeTab = 'asignacion'; errorCat = ''">
          <Briefcase :size="15" /> Asignación e historial
        </button>
        <button type="button" :class="{ active: activeTab === 'catalogo' }" @click="activeTab = 'catalogo'; errorCat = ''">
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
          <div v-if="errorCat" class="error-box mt-12">
            <AlertCircle :size="15" /> {{ errorCat }}
          </div>
          <div class="mt-12">
            <label class="form-label">Área / Origen</label>
            <select v-model="catForm.area" class="form-control">
              <option>Ayuntamiento</option>
              <option>Iglesia</option>
              <option>Escuela (por confirmar)</option>
            </select>
          </div>
          <div class="mt-12">
            <label class="form-label">Nombre del cargo *</label>
            <input
              v-model="catForm.nombre"
              type="text"
              class="form-control"
              placeholder="Ej. Comandante de Topiles"
              @keyup.enter="agregarAlCatalogo"
            />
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
          <table class="data-table cargos-table">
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
                <td class="nowrap-cell">{{ row.periodo }}</td>
                <td><strong>{{ row.ciudadano }}</strong><div class="sub">{{ row.citizenId }}</div></td>
                <td>{{ row.area }}</td>
                <td>{{ row.nombre }}</td>
                <td><span class="badge" :class="row.estado === 'Activo' ? 'badge-primary' : 'badge-neutral'">{{ row.estado }}</span></td>
                <td>
                  <button
                    type="button"
                    class="link-btn"
                    title="Ver expediente"
                    @click="router.push(`/ciudadanos/${row.citizenId}`)"
                  >
                    <ArrowRight :size="15" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="table-wrap">
          <table class="data-table catalogo-table">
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
                  <span class="badge badge-wrap" :class="cat.area.startsWith('Escuela') ? 'badge-warning' : 'badge-primary'">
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
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--text-secondary);
  cursor: pointer;
}
.tabs-pill button :deep(svg) { flex-shrink: 0; }
.tabs-pill button.active { background: var(--primary-soft); color: var(--primary); }

.badge-wrap {
  white-space: normal;
  line-height: 1.3;
  text-align: left;
  max-width: 100%;
}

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

.two-col {
  display: grid;
  grid-template-columns: minmax(270px, 330px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
.two-col > .card {
  min-width: 0;
}
.form-control {
  max-width: 100%;
  min-width: 0;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px 12px;
  margin-bottom: 12px;
}
.card-head > * { min-width: 0; }
.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }
.area-select {
  width: auto;
  min-width: min(190px, 100%);
  max-width: 100%;
}

.table-wrap {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.nowrap-cell { white-space: nowrap; }

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.mt-12 { margin-top: 12px; }
.mt-14 { margin-top: 14px; }
.full-btn { width: 100%; }
.sub { font-size: 11px; color: var(--text-muted); }
.muted { color: var(--text-secondary); }
.link-btn {
  border: none;
  background: transparent;
  color: var(--primary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  border-radius: var(--radius-sm);
}
.link-btn:hover { background: var(--primary-soft); }

@media (max-width: 1080px) {
  .two-col { grid-template-columns: 1fr; }
}

@media (max-width: 680px) {
  .cargos-table { min-width: 540px; }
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
    white-space: normal;
    text-align: center;
    padding: 9px 10px;
    font-size: 12.5px;
    min-height: 40px;
  }
  .area-select {
    width: 100%;
    min-width: 0;
  }
  .full-btn {
    min-height: 42px;
    justify-content: center;
  }
  .catalogo-table { min-width: 440px; }
}

@media (max-width: 480px) {
  .form-grid-2 { grid-template-columns: 1fr; }
}
</style>
