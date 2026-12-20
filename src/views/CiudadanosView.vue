<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  UserPlus,
  Users,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  CreditCard,
  Download,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const route = useRoute()
const { state, nextFolioPreview, addCitizen, fullName } = useSbcStore()

const activeTab = ref(route.query.tab === 'nuevo' ? 'nuevo' : 'padron')

watch(
  () => route.query.tab,
  (tab) => {
    activeTab.value = tab === 'nuevo' ? 'nuevo' : 'padron'
  }
)
const searchQuery = ref('')
const filtroResidencia = ref('Todas')
const filtroEstado = ref('Todos')

const form = reactive({
  nombre: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  fechaNacimiento: '',
  ocupacion: '',
  telefono: '',
  residencia: 'Vive en la comunidad',
  estado: 'Activo',
})

const domicilioDraft = reactive({
  calle: '',
  barrio: '',
  referencia: '',
})

const domicilios = ref([
  {
    tipo: 'Principal',
    calle: 'Calle Hidalgo #12',
    barrio: 'Barrio Centro',
    referencia: 'Frente a la plaza',
  },
])

const errorMsg = ref('')
const savedCitizen = ref(null)

function calcularEdad(fechaStr) {
  if (!fechaStr) return null
  const [y, m, d] = fechaStr.split('-').map(Number)
  if (!y || !m || !d) return null
  const hoy = new Date()
  let edad = hoy.getFullYear() - y
  const diffMes = hoy.getMonth() + 1 - m
  if (diffMes < 0 || (diffMes === 0 && hoy.getDate() < d)) edad -= 1
  return edad
}

function getDomicilioPrincipal(c) {
  const dom = c.domicilios?.[0]
  if (!dom) return 'Sin registrar'
  return `${dom.calle}, ${dom.barrio}`
}

function getCargoActual(c) {
  if (!c.cargos || !c.cargos.length) return 'Sin cargo'

  const cargoVigente = c.cargos.find((cg) => {
    const estatus = String(cg.estatus || cg.estado || '').toLowerCase()
    if (cg.activo === false) return false
    if (estatus.includes('conclu') || estatus.includes('finaliz') || estatus.includes('termin') || estatus.includes('inactivo')) {
      return false
    }
    return true
  })

  return cargoVigente?.nombre || 'Sin cargo'
}

function getResumenAsistencia(c, tipo) {
  const r = c.asistenciaResumen2026 || {
    asambleasAsistidas: 0,
    asambleasTotal: 0,
    tequiosAsistidos: 0,
    tequiosTotal: 0,
  }
  if (tipo === 'asambleas') return `${r.asambleasAsistidas}/${r.asambleasTotal}`
  return `${r.tequiosAsistidos}/${r.tequiosTotal}`
}

const edadActual = computed(() => calcularEdad(form.fechaNacimiento))

const filteredCitizens = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return state.citizens.filter((c) => {
    const domTexto = getDomicilioPrincipal(c).toLowerCase()
    const cargoTexto = getCargoActual(c).toLowerCase()
    const matchesQ =
      !q ||
      c.id.toLowerCase().includes(q) ||
      fullName(c).toLowerCase().includes(q) ||
      c.ocupacion.toLowerCase().includes(q) ||
      domTexto.includes(q) ||
      cargoTexto.includes(q)
    const matchesRes =
      filtroResidencia.value === 'Todas' || c.residencia === filtroResidencia.value
    const matchesEst =
      filtroEstado.value === 'Todos' || c.estado === filtroEstado.value
    return matchesQ && matchesRes && matchesEst
  })
})

const ultimosRegistrados = computed(() => state.citizens.slice(0, 4))

function exportarExcel() {
  const encabezados = [
    'Folio',
    'Nombre Completo',
    'Ocupación',
    'Domicilio',
    'Cargo',
    'Asambleas',
    'Tequios',
    'Residencia',
    'Estado',
  ]

  const filas = filteredCitizens.value.map((c) => [
    c.id,
    fullName(c),
    c.ocupacion,
    getDomicilioPrincipal(c),
    getCargoActual(c),
    getResumenAsistencia(c, 'asambleas'),
    getResumenAsistencia(c, 'tequios'),
    c.residencia,
    c.estado,
  ])

  const escapar = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const csv = [encabezados, ...filas].map((fila) => fila.map(escapar).join(',')).join('\r\n')

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `padron_ciudadanos_sbc_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function agregarDomicilio() {
  if (!domicilioDraft.calle.trim() || !domicilioDraft.barrio.trim()) {
    errorMsg.value = 'Captura al menos calle/número y barrio o sección para agregar el domicilio.'
    return
  }
  errorMsg.value = ''
  domicilios.value.push({
    tipo: domicilios.value.length === 0 ? 'Principal' : 'Secundario',
    calle: domicilioDraft.calle.trim(),
    barrio: domicilioDraft.barrio.trim(),
    referencia: domicilioDraft.referencia.trim(),
  })
  domicilioDraft.calle = ''
  domicilioDraft.barrio = ''
  domicilioDraft.referencia = ''
}

function quitarDomicilio(index) {
  domicilios.value.splice(index, 1)
  if (domicilios.value.length > 0 && domicilios.value[0].tipo !== 'Principal') {
    domicilios.value[0].tipo = 'Principal'
  }
}

function limpiarFormulario() {
  form.nombre = ''
  form.apellidoPaterno = ''
  form.apellidoMaterno = ''
  form.fechaNacimiento = ''
  form.ocupacion = ''
  form.telefono = ''
  form.residencia = 'Vive en la comunidad'
  form.estado = 'Activo'
  domicilioDraft.calle = ''
  domicilioDraft.barrio = ''
  domicilioDraft.referencia = ''
  domicilios.value = []
  errorMsg.value = ''
}

function guardarCiudadano() {
  errorMsg.value = ''
  savedCitizen.value = null

  if (!form.nombre.trim() || !form.apellidoPaterno.trim()) {
    errorMsg.value = 'Nombre(s) y apellido paterno son obligatorios.'
    return
  }
  if (!form.fechaNacimiento) {
    errorMsg.value = 'La fecha de nacimiento es obligatoria para validar mayoría de edad.'
    return
  }
  if (edadActual.value === null || edadActual.value < 18) {
    errorMsg.value = 'Solo se pueden registrar ciudadanos mayores de 18 años.'
    return
  }

  const domsFinal = [...domicilios.value]
  if (domicilioDraft.calle.trim() && domicilioDraft.barrio.trim()) {
    domsFinal.push({
      tipo: domsFinal.length === 0 ? 'Principal' : 'Secundario',
      calle: domicilioDraft.calle.trim(),
      barrio: domicilioDraft.barrio.trim(),
      referencia: domicilioDraft.referencia.trim(),
    })
  }

  const nuevo = addCitizen({
    ...form,
    domicilios: domsFinal,
  })
  savedCitizen.value = nuevo
  limpiarFormulario()
}

function irExpediente(id) {
  router.push(`/ciudadanos/${id}`)
}

function irCredencial(id) {
  state.credencialConfig.selectedCitizenId = id
  router.push('/credenciales')
}
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Padrón de Ciudadanos</h1>
        <p class="page-subtitle">Registro y consulta de habitantes mayores de 18 años</p>
      </div>
      <div class="tabs-pill">
        <button
          type="button"
          class="tab-btn"
          :class="{ active: activeTab === 'padron' }"
          @click="activeTab = 'padron'"
        >
          <Users :size="15" />
          Padrón general ({{ state.citizens.length }})
        </button>
        <button
          type="button"
          class="tab-btn"
          :class="{ active: activeTab === 'nuevo' }"
          @click="activeTab = 'nuevo'"
        >
          <UserPlus :size="15" />
          Nuevo registro
        </button>
      </div>
    </div>

    <!-- Alertas -->
    <div v-if="savedCitizen" class="alert alert-success">
      <CheckCircle2 :size="18" />
      <span>
        Ciudadano registrado con folio <strong>{{ savedCitizen.id }}</strong> ({{ fullName(savedCitizen) }}).
      </span>
      <button type="button" class="btn btn-soft btn-sm" @click="irExpediente(savedCitizen.id)">
        Ver expediente
        <ArrowRight :size="14" />
      </button>
    </div>

    <div v-if="errorMsg" class="alert alert-danger">
      <AlertCircle :size="18" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- Pestaña: Nuevo registro -->
    <div v-if="activeTab === 'nuevo'" class="ciudadanos-grid">
      <div class="form-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Datos generales</h2>
            <span class="badge badge-primary">Folio siguiente: {{ nextFolioPreview }}</span>
          </div>

          <div class="form-grid-3">
            <div>
              <label class="form-label">Nombre(s) *</label>
              <input v-model="form.nombre" type="text" class="form-control" placeholder="Escribe el nombre" />
            </div>
            <div>
              <label class="form-label">Apellido paterno *</label>
              <input v-model="form.apellidoPaterno" type="text" class="form-control" placeholder="Primer apellido" />
            </div>
            <div>
              <label class="form-label">Apellido materno</label>
              <input v-model="form.apellidoMaterno" type="text" class="form-control" placeholder="Segundo apellido" />
            </div>
          </div>

          <div class="form-grid-3 mt-14">
            <div>
              <label class="form-label">Fecha de nacimiento *</label>
              <input v-model="form.fechaNacimiento" type="date" class="form-control" />
              <div class="field-hint" :class="{ invalid: edadActual !== null && edadActual < 18 }">
                <template v-if="edadActual === null">Solo mayores de 18 años</template>
                <template v-else-if="edadActual < 18">Edad detectada: {{ edadActual }} años (no permitido)</template>
                <template v-else>Edad validada: {{ edadActual }} años</template>
              </div>
            </div>
            <div>
              <label class="form-label">Ocupación</label>
              <input v-model="form.ocupacion" type="text" class="form-control" placeholder="Ej. Campesino, Estudiante" />
            </div>
            <div>
              <label class="form-label">Teléfono</label>
              <input v-model="form.telefono" type="text" class="form-control" placeholder="Ej. 951 123 4567" />
            </div>
          </div>

          <div class="form-grid-3 mt-14">
            <div class="span-2">
              <label class="form-label">Lugar de residencia</label>
              <div class="radio-group">
                <label class="radio-card" :class="{ checked: form.residencia === 'Vive en la comunidad' }">
                  <input v-model="form.residencia" type="radio" value="Vive en la comunidad" />
                  <span>Vive en la comunidad</span>
                </label>
                <label class="radio-card" :class="{ checked: form.residencia === 'Vive fuera de la comunidad' }">
                  <input v-model="form.residencia" type="radio" value="Vive fuera de la comunidad" />
                  <span>Vive fuera de la comunidad</span>
                </label>
              </div>
            </div>
            <div>
              <label class="form-label">Estado</label>
              <select v-model="form.estado" class="form-control">
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>
        </section>

        <section class="card mt-16">
          <div class="card-head">
            <h2 class="card-title">Domicilios</h2>
            <span class="card-hint">Puedes registrar más de uno</span>
          </div>

          <div class="form-grid-3">
            <div>
              <label class="form-label">Calle y número</label>
              <input v-model="domicilioDraft.calle" type="text" class="form-control" placeholder="Ej. Calle Morelos 34" />
            </div>
            <div>
              <label class="form-label">Barrio o sección</label>
              <input v-model="domicilioDraft.barrio" type="text" class="form-control" placeholder="Ej. Segunda Sección" />
            </div>
            <div>
              <label class="form-label">Referencia</label>
              <input v-model="domicilioDraft.referencia" type="text" class="form-control" placeholder="Ej. Junto a la capilla" />
            </div>
          </div>

          <div class="mt-12">
            <button type="button" class="btn btn-soft" @click="agregarDomicilio">
              <Plus :size="15" />
              Agregar otro domicilio
            </button>
          </div>

          <div v-if="domicilios.length" class="table-wrap mt-14">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Calle y número</th>
                  <th>Barrio / sección</th>
                  <th>Referencia</th>
                  <th style="width: 56px;"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(dom, idx) in domicilios" :key="idx">
                  <td><span class="badge badge-neutral">{{ dom.tipo }}</span></td>
                  <td>{{ dom.calle }}</td>
                  <td>{{ dom.barrio }}</td>
                  <td class="muted-cell">{{ dom.referencia || '—' }}</td>
                  <td>
                    <button
                      type="button"
                      class="icon-btn"
                      title="Eliminar domicilio"
                      @click="quitarDomicilio(idx)"
                    >
                      <Trash2 :size="15" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="limpiarFormulario">
              Cancelar
            </button>
            <button type="button" class="btn btn-primary" @click="guardarCiudadano">
              <CheckCircle2 :size="16" />
              Guardar ciudadano
            </button>
          </div>
        </section>
      </div>

      <!-- Columna derecha: Últimos registrados -->
      <aside class="card side-list">
        <div class="card-head">
          <div>
            <h2 class="card-title">Últimos registrados</h2>
            <p class="card-hint">Altas recientes en el padrón</p>
          </div>
          <span class="badge badge-neutral">Muestra</span>
        </div>

        <div class="recent-items">
          <button
            v-for="c in ultimosRegistrados"
            :key="c.id"
            type="button"
            class="recent-row"
            @click="irExpediente(c.id)"
          >
            <div>
              <div class="recent-name">{{ fullName(c) }}</div>
              <div class="recent-meta">
                {{ c.id }} · {{ c.residencia === 'Vive en la comunidad' ? 'En comunidad' : 'Vive fuera' }}
              </div>
            </div>
            <span class="badge" :class="c.estado === 'Activo' ? 'badge-success' : 'badge-neutral'">
              {{ c.estado }}
            </span>
          </button>
        </div>

        <button type="button" class="btn btn-secondary full-btn mt-14" @click="activeTab = 'padron'">
          Ver padrón completo
          <ArrowRight :size="15" />
        </button>
      </aside>
    </div>

    <!-- Pestaña: Padrón general -->
    <section v-else class="card">
      <div class="filter-bar">
        <div class="search-wrap">
          <Search :size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="form-control pl-34"
            placeholder="Buscar por folio, nombre, domicilio, cargo u ocupación..."
          />
        </div>
        <select v-model="filtroResidencia" class="form-control filter-select">
          <option value="Todas">Residencia: Todas</option>
          <option value="Vive en la comunidad">Vive en la comunidad</option>
          <option value="Vive fuera de la comunidad">Vive fuera de la comunidad</option>
        </select>
        <select v-model="filtroEstado" class="form-control filter-select">
          <option value="Todos">Estado: Todos</option>
          <option value="Activo">Activo</option>
          <option value="Inactivo">Inactivo</option>
        </select>
        <button type="button" class="btn btn-secondary export-btn" @click="exportarExcel">
          <Download :size="15" />
          Exportar Excel
        </button>
      </div>

      <div class="table-wrap mt-14">
        <table class="data-table">
          <thead>
            <tr>
              <th>Folio / ID</th>
              <th>Nombre completo</th>
              <th>Domicilio</th>
              <th>Cargo</th>
              <th>Asambleas</th>
              <th>Tequios</th>
              <th>Residencia</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in filteredCitizens" :key="c.id">
              <td><strong>{{ c.id }}</strong></td>
              <td>
                <div style="font-weight: 600;">{{ fullName(c) }}</div>
                <div class="muted-cell" style="font-size: 11.5px;">{{ c.ocupacion }}</div>
              </td>
              <td>{{ getDomicilioPrincipal(c) }}</td>
              <td>
                <span
                  class="badge"
                  :class="getCargoActual(c) === 'Sin cargo' ? 'badge-neutral' : 'badge-primary'"
                >
                  {{ getCargoActual(c) }}
                </span>
              </td>
              <td><strong>{{ getResumenAsistencia(c, 'asambleas') }}</strong></td>
              <td><strong>{{ getResumenAsistencia(c, 'tequios') }}</strong></td>
              <td>
                <span class="badge" :class="c.residencia === 'Vive en la comunidad' ? 'badge-primary' : 'badge-warning'">
                  {{ c.residencia === 'Vive en la comunidad' ? 'En comunidad' : 'Vive fuera' }}
                </span>
              </td>
              <td>
                <span class="badge" :class="c.estado === 'Activo' ? 'badge-success' : 'badge-neutral'">
                  {{ c.estado }}
                </span>
              </td>
              <td>
                <div class="row-actions">
                  <button type="button" class="link-btn" @click="irExpediente(c.id)">
                    Ver expediente
                    <ArrowRight :size="14" />
                  </button>
                  <button
                    type="button"
                    class="icon-btn"
                    title="Ver credencial"
                    @click="irCredencial(c.id)"
                  >
                    <CreditCard :size="15" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredCitizens.length">
              <td colspan="9" class="empty-cell">No hay ciudadanos que coincidan con el filtro.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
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

.tab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--primary-soft);
  color: var(--primary);
}

.alert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  margin-bottom: 16px;
  font-size: 13.5px;
}

.alert :deep(svg) {
  flex-shrink: 0;
}

.alert span {
  min-width: 0;
  overflow-wrap: break-word;
}

.alert-success {
  background: var(--success-bg);
  color: var(--success-text);
  border: 1px solid #B7E1C4;
}

.alert-danger {
  background: var(--danger-bg);
  color: var(--danger-text);
  border: 1px solid #F5C2C0;
}

.btn-sm {
  padding: 5px 10px;
  font-size: 12px;
  margin-left: auto;
}

.ciudadanos-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.75fr) minmax(270px, 1fr);
  gap: 18px;
  align-items: start;
}

.form-col,
.side-list {
  min-width: 0;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px 12px;
  margin-bottom: 16px;
}

.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
}

.card-hint {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.form-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.span-2 {
  grid-column: span 2;
}

.mt-12 { margin-top: 12px; }
.mt-14 { margin-top: 14px; }
.mt-16 { margin-top: 16px; }

.table-wrap {
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.field-hint {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.field-hint.invalid {
  color: var(--danger-text);
  font-weight: 600;
}

.radio-group {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.radio-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 13px;
  color: var(--text-main);
}

.radio-card.checked {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 600;
}

.radio-card input {
  accent-color: var(--primary);
  flex-shrink: 0;
}

.muted-cell {
  color: var(--text-secondary);
}

.icon-btn {
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  padding: 6px;
  min-width: 34px;
  min-height: 34px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-btn:hover {
  background: var(--bg-app);
  color: var(--danger-text);
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.recent-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recent-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  padding: 11px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.recent-row > div {
  min-width: 0;
}

.recent-row:hover {
  border-color: #B7D4C8;
  background: #FAFCFB;
}

.recent-name {
  font-weight: 600;
  font-size: 13px;
  color: var(--text-main);
  overflow-wrap: break-word;
}

.recent-meta {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
}

.full-btn {
  width: 100%;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.search-wrap {
  position: relative;
  flex: 1 1 240px;
  min-width: min(240px, 100%);
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.pl-34 {
  padding-left: 34px;
}

.filter-select {
  width: auto;
  min-width: 180px;
}

.export-btn {
  white-space: nowrap;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: transparent;
  color: var(--primary);
  font-weight: 600;
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
}

.link-btn:hover {
  text-decoration: underline;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: 24px !important;
}

@media (max-width: 1100px) {
  .ciudadanos-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .form-grid-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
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
  .tab-btn {
    flex: 1 1 auto;
    white-space: normal;
    text-align: center;
    padding: 9px 10px;
    font-size: 12.5px;
  }
  .form-grid-3,
  .radio-group {
    grid-template-columns: 1fr;
  }
  .span-2 {
    grid-column: span 1;
  }
  .btn-sm {
    margin-left: 0;
    width: 100%;
    justify-content: center;
  }
  .filter-select {
    flex: 1 1 calc(50% - 5px);
    min-width: 0;
    width: 100%;
  }
  .form-actions {
    flex-direction: column-reverse;
  }
  .form-actions .btn {
    width: 100%;
    justify-content: center;
    min-height: 42px;
  }
}

@media (max-width: 480px) {
  .filter-select {
    flex: 1 1 100%;
  }
  .recent-row {
    flex-wrap: wrap;
  }
}
</style>
