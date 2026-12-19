<script setup>
import { ref, reactive, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Pencil,
  CreditCard,
  FileText,
  MapPin,
  Plus,
  QrCode,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const route = useRoute()
const router = useRouter()
const { state, getCitizenById, fullName, formatCurrency } = useSbcStore()

const citizen = computed(() => getCitizenById(route.params.id))

const activeTab = ref('resumen')
const filtroAsist = ref('Todas')
const editing = ref(false)
const showAddDom = ref(false)
const showAddCargo = ref(false)

const editDraft = reactive({
  ocupacion: '',
  telefono: '',
  residencia: '',
  estado: '',
})

const domDraft = reactive({
  tipo: 'Secundario',
  calle: '',
  barrio: '',
  referencia: '',
})

const cargoDraft = reactive({
  periodo: '2026–2027',
  area: 'Ayuntamiento',
  nombre: '',
  estado: 'Activo',
})

function calcularEdad(fechaStr) {
  if (!fechaStr) return '—'
  const [y, m, d] = fechaStr.split('-').map(Number)
  if (!y || !m || !d) return '—'
  const hoy = new Date()
  let edad = hoy.getFullYear() - y
  const diffMes = hoy.getMonth() + 1 - m
  if (diffMes < 0 || (diffMes === 0 && hoy.getDate() < d)) edad -= 1
  return edad
}

function formatFechaCorta(fechaStr) {
  if (!fechaStr) return ''
  const [y, m, d] = fechaStr.split('-').map(Number)
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return `${d} ${meses[m - 1] || ''} ${y}`
}

const iniciales = computed(() => {
  if (!citizen.value) return ''
  return `${citizen.value.nombre?.[0] || ''}${citizen.value.apellidoPaterno?.[0] || ''}`.toUpperCase()
})

const cargosResumen = computed(() => {
  if (!citizen.value) return ''
  const civ = citizen.value.cargos.filter((c) => c.area === 'Ayuntamiento').length
  const rel = citizen.value.cargos.filter((c) => c.area === 'Iglesia').length
  const esc = citizen.value.cargos.filter((c) => c.area.startsWith('Escuela')).length
  const parts = []
  if (civ) parts.push(`${civ} civil${civ > 1 ? 'es' : ''}`)
  if (rel) parts.push(`${rel} religioso${rel > 1 ? 's' : ''}`)
  if (esc) parts.push(`${esc} escolar`)
  return parts.length ? parts.join(' · ') : 'Sin cargos previos'
})

const pctAsambleas = computed(() => {
  const r = citizen.value?.asistenciaResumen2026
  if (!r || !r.asambleasTotal) return 0
  return Math.round((r.asambleasAsistidas / r.asambleasTotal) * 100)
})

const pctTequios = computed(() => {
  const r = citizen.value?.asistenciaResumen2026
  if (!r || !r.tequiosTotal) return 0
  return Math.round((r.tequiosAsistidos / r.tequiosTotal) * 100)
})

const totalEfectivo = computed(() =>
  (citizen.value?.cooperaciones || []).reduce((acc, item) => acc + (Number(item.monto) || 0), 0)
)

const asistenciasFiltradas = computed(() => {
  const list = citizen.value?.asistenciasRecientes || []
  if (filtroAsist.value === 'Todas') return list
  return list.filter((a) => a.tipo === filtroAsist.value)
})

function abrirEdicion() {
  if (!citizen.value) return
  editDraft.ocupacion = citizen.value.ocupacion
  editDraft.telefono = citizen.value.telefono
  editDraft.residencia = citizen.value.residencia
  editDraft.estado = citizen.value.estado
  editing.value = true
}

function guardarEdicion() {
  if (!citizen.value) return
  citizen.value.ocupacion = editDraft.ocupacion.trim() || citizen.value.ocupacion
  citizen.value.telefono = editDraft.telefono.trim() || citizen.value.telefono
  citizen.value.residencia = editDraft.residencia
  citizen.value.estado = editDraft.estado
  editing.value = false
}

function agregarDom() {
  if (!citizen.value || !domDraft.calle.trim() || !domDraft.barrio.trim()) return
  citizen.value.domicilios.push({
    tipo: domDraft.tipo,
    calle: domDraft.calle.trim(),
    barrio: domDraft.barrio.trim(),
    referencia: domDraft.referencia.trim(),
  })
  domDraft.calle = ''
  domDraft.barrio = ''
  domDraft.referencia = ''
  showAddDom.value = false
}

function agregarCargo() {
  if (!citizen.value || !cargoDraft.nombre.trim()) return
  citizen.value.cargos.unshift({
    periodo: cargoDraft.periodo.trim() || '2026–2027',
    area: cargoDraft.area,
    nombre: cargoDraft.nombre.trim(),
    estado: cargoDraft.estado,
  })
  cargoDraft.nombre = ''
  showAddCargo.value = false
}

function verCredencial() {
  if (!citizen.value) return
  state.credencialConfig.selectedCitizenId = citizen.value.id
  router.push('/credenciales')
}

function generarCarta() {
  if (!citizen.value) return
  router.push({ path: '/documentos', query: { tab: 'carta', ciudadano: citizen.value.id } })
}
</script>

<template>
  <div v-if="!citizen" class="card">
    <h1 class="page-title">Ciudadano no encontrado</h1>
    <p class="page-subtitle" style="margin-bottom: 14px;">
      No existe un registro con el folio "{{ route.params.id }}".
    </p>
    <button type="button" class="btn btn-primary" @click="router.push('/ciudadanos')">
      <ArrowLeft :size="15" />
      Volver al padrón
    </button>
  </div>

  <div v-else>
    <div class="page-header">
      <div>
        <div class="page-breadcrumb">
          Ciudadanos &gt; Padrón general &gt; {{ fullName(citizen) }}
        </div>
        <h1 class="page-title">Expediente del Ciudadano</h1>
      </div>

      <div class="header-actions">
        <button type="button" class="btn btn-secondary" @click="abrirEdicion">
          <Pencil :size="15" />
          Editar datos
        </button>
        <button type="button" class="btn btn-secondary" @click="verCredencial">
          <CreditCard :size="15" />
          Ver credencial
        </button>
        <button type="button" class="btn btn-primary" @click="generarCarta">
          <FileText :size="15" />
          Generar carta de apoyo
        </button>
      </div>
    </div>

    <!-- Modal rápido de edición -->
    <div v-if="editing" class="card edit-banner">
      <div class="edit-head">
        <strong>Editar datos generales</strong>
        <button type="button" class="icon-btn" @click="editing = false"><X :size="16" /></button>
      </div>
      <div class="edit-grid">
        <div>
          <label class="form-label">Ocupación</label>
          <input v-model="editDraft.ocupacion" type="text" class="form-control" />
        </div>
        <div>
          <label class="form-label">Teléfono</label>
          <input v-model="editDraft.telefono" type="text" class="form-control" />
        </div>
        <div>
          <label class="form-label">Residencia</label>
          <select v-model="editDraft.residencia" class="form-control">
            <option>Vive en la comunidad</option>
            <option>Vive fuera de la comunidad</option>
          </select>
        </div>
        <div>
          <label class="form-label">Estado</label>
          <select v-model="editDraft.estado" class="form-control">
            <option>Activo</option>
            <option>Inactivo</option>
          </select>
        </div>
      </div>
      <div class="edit-actions">
        <button type="button" class="btn btn-secondary" @click="editing = false">Cancelar</button>
        <button type="button" class="btn btn-primary" @click="guardarEdicion">
          <Check :size="15" />
          Guardar cambios
        </button>
      </div>
    </div>

    <!-- Tarjeta de perfil -->
    <section class="card profile-card">
      <div class="profile-avatar">{{ iniciales }}</div>
      <div class="profile-info">
        <div class="profile-title-row">
          <h2 class="profile-name">{{ fullName(citizen) }}</h2>
          <span class="badge" :class="citizen.estado === 'Activo' ? 'badge-success' : 'badge-neutral'">
            {{ citizen.estado }}
          </span>
          <span class="badge badge-primary badge-wrap">{{ citizen.residencia }}</span>
          <span class="badge badge-neutral">Mayor de 18 años</span>
        </div>
        <div class="profile-meta">
          ID / No. de socio: <strong>{{ citizen.id }}</strong> ·
          Ocupación: <strong>{{ citizen.ocupacion }}</strong> ·
          Edad: <strong>{{ calcularEdad(citizen.fechaNacimiento) }} años</strong> ({{ formatFechaCorta(citizen.fechaNacimiento) }}) ·
          Tel.: <strong>{{ citizen.telefono }}</strong>
        </div>
      </div>
    </section>

    <!-- KPIs -->
    <div class="kpi-grid-4">
      <div class="card kpi-mini">
        <div class="kpi-label">Cargos ocupados</div>
        <div class="kpi-val">{{ citizen.cargos.length }}</div>
        <div class="kpi-note">{{ cargosResumen }}</div>
      </div>
      <div class="card kpi-mini">
        <div class="kpi-label">Asist. a asambleas</div>
        <div class="kpi-val">{{ pctAsambleas }}%</div>
        <div class="kpi-note">{{ citizen.asistenciaResumen2026.asambleasAsistidas }} de {{ citizen.asistenciaResumen2026.asambleasTotal }} en 2026</div>
      </div>
      <div class="card kpi-mini">
        <div class="kpi-label">Asist. a tequios</div>
        <div class="kpi-val">{{ pctTequios }}%</div>
        <div class="kpi-note">{{ citizen.asistenciaResumen2026.tequiosAsistidos }} de {{ citizen.asistenciaResumen2026.tequiosTotal }} en 2026</div>
      </div>
      <div class="card kpi-mini">
        <div class="kpi-label">Cooperaciones 2026</div>
        <div class="kpi-val">{{ formatCurrency(totalEfectivo) }}</div>
        <div class="kpi-note">+ {{ citizen.apoyos.length }} apoyos en especie/trabajo</div>
      </div>
    </div>

    <!-- Pestañas -->
    <div class="tab-bar">
      <button type="button" :class="{ active: activeTab === 'resumen' }" @click="activeTab = 'resumen'">Resumen</button>
      <button type="button" :class="{ active: activeTab === 'domicilios' }" @click="activeTab = 'domicilios'">Domicilios ({{ citizen.domicilios.length }})</button>
      <button type="button" :class="{ active: activeTab === 'cargos' }" @click="activeTab = 'cargos'">Cargos ({{ citizen.cargos.length }})</button>
      <button type="button" :class="{ active: activeTab === 'asistencias' }" @click="activeTab = 'asistencias'">Asistencias</button>
      <button type="button" :class="{ active: activeTab === 'aportes' }" @click="activeTab = 'aportes'">Cooperaciones y apoyos</button>
      <button type="button" :class="{ active: activeTab === 'credencial' }" @click="activeTab = 'credencial'">Credencial</button>
    </div>

    <!-- Vista Resumen -->
    <div v-if="activeTab === 'resumen'" class="exp-grid">
      <div class="col-stack">
        <section class="card">
          <div class="card-head">
            <h3 class="card-title">Historial de cargos escalafonarios</h3>
            <button type="button" class="link-btn" @click="showAddCargo = !showAddCargo; activeTab = 'cargos'">
              + Asignar cargo
            </button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Periodo</th>
                  <th>Área / Origen</th>
                  <th>Cargo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(cg, i) in citizen.cargos" :key="i">
                  <td>{{ cg.periodo }}</td>
                  <td>{{ cg.area }}</td>
                  <td><strong>{{ cg.nombre }}</strong></td>
                  <td><span class="badge" :class="cg.estado === 'Activo' ? 'badge-primary' : 'badge-neutral'">{{ cg.estado }}</span></td>
                </tr>
                <tr v-if="!citizen.cargos.length">
                  <td colspan="4" class="empty-cell">Sin cargos registrados todavía.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="foot-note">Áreas configurables: Ayuntamiento, Iglesia (y Escuela por confirmar).</p>
        </section>

        <section class="card">
          <div class="card-head">
            <h3 class="card-title">Asistencias recientes</h3>
            <div class="chip-group">
              <button
                v-for="op in ['Todas', 'Asamblea', 'Tequio']"
                :key="op"
                type="button"
                class="chip-filter"
                :class="{ active: filtroAsist === op }"
                @click="filtroAsist = op"
              >
                {{ op === 'Todas' ? 'Todas' : `${op}s` }}
              </button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Evento</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(as, i) in asistenciasFiltradas" :key="i">
                  <td>{{ as.fecha }}</td>
                  <td>{{ as.evento }}</td>
                  <td>
                    <span class="badge" :class="as.estado === 'Presente' ? 'badge-success' : 'badge-danger'">
                      {{ as.estado }}
                    </span>
                  </td>
                </tr>
                <tr v-if="!asistenciasFiltradas.length">
                  <td colspan="3" class="empty-cell">Sin asistencias registradas en este filtro.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div class="col-stack">
        <section class="card">
          <div class="card-head">
            <h3 class="card-title">Domicilios registrados ({{ citizen.domicilios.length }})</h3>
            <button type="button" class="link-btn" @click="showAddDom = true; activeTab = 'domicilios'">
              + Agregar domicilio
            </button>
          </div>
          <div class="dom-list">
            <div v-for="(dom, i) in citizen.domicilios" :key="i" class="dom-box">
              <span class="badge" :class="dom.tipo === 'Principal' ? 'badge-primary' : 'badge-neutral'">
                {{ dom.tipo }}
              </span>
              <div class="dom-main">{{ dom.calle }}, {{ dom.barrio }}</div>
              <div v-if="dom.referencia" class="dom-ref">Ref.: {{ dom.referencia }}</div>
            </div>
          </div>
        </section>

        <section class="card">
          <h3 class="card-title" style="margin-bottom: 12px;">Cooperaciones y apoyos (2026)</h3>
          <div class="coop-list">
            <div v-for="(coop, i) in citizen.cooperaciones" :key="`c-${i}`" class="coop-row">
              <div>
                <div class="coop-title">Efectivo · {{ coop.festividad }}</div>
                <div class="coop-meta">{{ coop.fecha }} · Recibió: {{ coop.recibio }}</div>
              </div>
              <strong class="coop-amount">{{ formatCurrency(coop.monto) }}</strong>
            </div>
            <div v-for="(ap, i) in citizen.apoyos" :key="`a-${i}`" class="coop-row">
              <div>
                <div class="coop-title">{{ ap.modalidad }} · {{ ap.festividad }}</div>
                <div class="coop-meta">{{ ap.descripcion }} · {{ ap.fecha }}</div>
              </div>
              <span class="badge badge-primary">{{ ap.modalidad }}</span>
            </div>
            <p v-if="!citizen.cooperaciones.length && !citizen.apoyos.length" class="foot-note">
              Sin aportaciones registradas en 2026.
            </p>
          </div>
        </section>

        <section class="card cred-mini">
          <div class="cred-mini-left">
            <div class="qr-mini-box"><QrCode :size="26" /></div>
            <div>
              <div class="coop-title">Credencial municipal <span class="badge badge-success">Emitida</span></div>
              <div class="coop-meta">{{ citizen.id }} · Vigencia {{ citizen.vigencia }}</div>
            </div>
          </div>
          <button type="button" class="link-btn" @click="verCredencial">
            Ver o reimprimir
            <ArrowRight :size="14" />
          </button>
        </section>
      </div>
    </div>

    <!-- Pestaña Domicilios -->
    <section v-else-if="activeTab === 'domicilios'" class="card">
      <div class="card-head">
        <h3 class="card-title">Domicilios registrados</h3>
        <button type="button" class="btn btn-soft" @click="showAddDom = !showAddDom">
          <Plus :size="15" />
          Agregar domicilio
        </button>
      </div>
      <div v-if="showAddDom" class="inline-form">
        <select v-model="domDraft.tipo" class="form-control">
          <option>Principal</option>
          <option>Secundario</option>
        </select>
        <input v-model="domDraft.calle" type="text" class="form-control" placeholder="Calle y número" />
        <input v-model="domDraft.barrio" type="text" class="form-control" placeholder="Barrio o sección" />
        <input v-model="domDraft.referencia" type="text" class="form-control" placeholder="Referencia" />
        <button type="button" class="btn btn-primary" @click="agregarDom">Guardar</button>
      </div>
      <div class="dom-grid mt-12">
        <div v-for="(dom, i) in citizen.domicilios" :key="i" class="dom-box">
          <div class="dom-top">
            <span class="badge badge-primary">{{ dom.tipo }}</span>
            <MapPin :size="15" class="pin-icon" />
          </div>
          <div class="dom-main">{{ dom.calle }}, {{ dom.barrio }}</div>
          <div class="dom-ref">Ref.: {{ dom.referencia || 'Sin referencia' }}</div>
        </div>
      </div>
    </section>

    <!-- Pestaña Cargos -->
    <section v-else-if="activeTab === 'cargos'" class="card">
      <div class="card-head">
        <h3 class="card-title">Historial de cargos</h3>
        <button type="button" class="btn btn-soft" @click="showAddCargo = !showAddCargo">
          <Plus :size="15" />
          Asignar cargo
        </button>
      </div>
      <div v-if="showAddCargo" class="inline-form">
        <input v-model="cargoDraft.periodo" type="text" class="form-control" placeholder="Periodo ej. 2026–2027" />
        <select v-model="cargoDraft.area" class="form-control">
          <option>Ayuntamiento</option>
          <option>Iglesia</option>
          <option>Escuela (por confirmar)</option>
        </select>
        <input v-model="cargoDraft.nombre" type="text" class="form-control" placeholder="Nombre del cargo" />
        <select v-model="cargoDraft.estado" class="form-control">
          <option>Activo</option>
          <option>Concluido</option>
        </select>
        <button type="button" class="btn btn-primary" @click="agregarCargo">Guardar</button>
      </div>
      <div class="table-wrap mt-12">
        <table class="data-table">
          <thead>
            <tr>
              <th>Periodo</th>
              <th>Área / Origen</th>
              <th>Cargo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(cg, i) in citizen.cargos" :key="i">
              <td>{{ cg.periodo }}</td>
              <td>{{ cg.area }}</td>
              <td><strong>{{ cg.nombre }}</strong></td>
              <td><span class="badge" :class="cg.estado === 'Activo' ? 'badge-primary' : 'badge-neutral'">{{ cg.estado }}</span></td>
            </tr>
            <tr v-if="!citizen.cargos.length">
              <td colspan="4" class="empty-cell">Sin cargos registrados todavía.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Pestaña Asistencias -->
    <section v-else-if="activeTab === 'asistencias'" class="card">
      <div class="card-head">
        <h3 class="card-title">Asistencias a asambleas y tequios</h3>
        <div class="chip-group">
          <button
            v-for="op in ['Todas', 'Asamblea', 'Tequio']"
            :key="op"
            type="button"
            class="chip-filter"
            :class="{ active: filtroAsist === op }"
            @click="filtroAsist = op"
          >
            {{ op === 'Todas' ? 'Todas' : `${op}s` }}
          </button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Evento</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(as, i) in asistenciasFiltradas" :key="i">
              <td>{{ as.fecha }}</td>
              <td>{{ as.tipo }}</td>
              <td>{{ as.evento }}</td>
              <td>
                <span class="badge" :class="as.estado === 'Presente' ? 'badge-success' : 'badge-danger'">
                  {{ as.estado }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Pestaña Cooperaciones y apoyos -->
    <section v-else-if="activeTab === 'aportes'" class="card">
      <div class="card-head">
        <h3 class="card-title">Cooperaciones y apoyos 2026</h3>
        <button type="button" class="btn btn-soft" @click="router.push('/festividades')">
          Registrar nueva aportación
          <ArrowRight :size="14" />
        </button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Modalidad</th>
              <th>Festividad</th>
              <th>Detalle / Recibió</th>
              <th>Fecha</th>
              <th>Monto / Tipo</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(coop, i) in citizen.cooperaciones" :key="`fc-${i}`">
              <td><span class="badge badge-success">Efectivo</span></td>
              <td>{{ coop.festividad }}</td>
              <td>Recibió: {{ coop.recibio }}</td>
              <td>{{ coop.fecha }}</td>
              <td><strong>{{ formatCurrency(coop.monto) }}</strong></td>
            </tr>
            <tr v-for="(ap, i) in citizen.apoyos" :key="`fa-${i}`">
              <td><span class="badge badge-primary">{{ ap.modalidad }}</span></td>
              <td>{{ ap.festividad }}</td>
              <td>{{ ap.descripcion }}</td>
              <td>{{ ap.fecha }}</td>
              <td>En {{ ap.modalidad.toLowerCase() }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Pestaña Credencial -->
    <section v-else class="card">
      <div class="card-head">
        <div>
          <h3 class="card-title">Credencial municipal</h3>
          <p class="card-hint">ID / No. de respaldo: {{ citizen.id }} · Vigencia {{ citizen.vigencia }}</p>
        </div>
        <button type="button" class="btn btn-primary" @click="verCredencial">
          <CreditCard :size="15" />
          Abrir vista previa e impresión
        </button>
      </div>
      <p style="margin: 0; color: var(--text-secondary);">
        Desde el módulo de Credenciales puedes activar o desactivar fotografía, CURP, domicilio, código QR y código de barras según lo acuerde la autoridad.
      </p>
    </section>
  </div>
</template>

<style scoped>
.badge-wrap {
  white-space: normal;
  line-height: 1.3;
  text-align: left;
  max-width: 100%;
}

.edit-banner {
  margin-bottom: 16px;
  border-color: #B7D4C8;
}

.edit-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.edit-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.edit-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 16px;
}

.profile-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--primary);
  color: #FFFFFF;
  font-size: 22px;
  font-weight: 800;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.profile-info { min-width: 0; }

.profile-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.profile-name {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  overflow-wrap: break-word;
}

.profile-meta {
  margin-top: 6px;
  font-size: 13px;
  color: var(--text-secondary);
  overflow-wrap: break-word;
}

.kpi-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.kpi-mini { padding: 16px 18px; min-width: 0; }
.kpi-label { font-size: 12px; font-weight: 600; color: var(--text-secondary); }
.kpi-val { font-size: 26px; font-weight: 800; margin: 4px 0 2px; }
.kpi-note { font-size: 12px; color: var(--text-muted); }

.tab-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}

.tab-bar button {
  border: none;
  background: transparent;
  padding: 10px 14px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 2px solid transparent;
  cursor: pointer;
}

.tab-bar button.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.exp-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(300px, 1fr);
  gap: 16px;
  align-items: start;
}

.col-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }
.card-hint { margin: 2px 0 0; font-size: 12px; color: var(--text-muted); }

.table-wrap {
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: var(--primary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.foot-note {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--text-muted);
}

.chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
.chip-filter {
  border: 1px solid var(--border);
  background: var(--bg-app);
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.chip-filter.active {
  background: var(--primary-soft);
  color: var(--primary);
  border-color: #B7D4C8;
}

.dom-list, .dom-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dom-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.dom-box {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px;
  background: #FAFBFB;
}

.dom-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pin-icon { color: var(--primary); flex-shrink: 0; }
.dom-main { font-weight: 600; font-size: 13px; margin-top: 6px; overflow-wrap: break-word; }
.dom-ref { font-size: 12px; color: var(--text-muted); margin-top: 2px; overflow-wrap: break-word; }

.coop-list { display: flex; flex-direction: column; gap: 10px; }
.coop-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #EDF1EF;
}
.coop-row > div {
  min-width: 0;
  flex: 1 1 180px;
}
.coop-row:last-child { border-bottom: none; padding-bottom: 0; }
.coop-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.coop-meta { font-size: 11.5px; color: var(--text-muted); margin-top: 2px; }
.coop-amount { color: var(--primary); font-size: 14px; flex-shrink: 0; }

.cred-mini {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.cred-mini-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.qr-mini-box {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 8px;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
}

.inline-form {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  padding: 12px;
  background: var(--bg-app);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

.icon-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  padding: 6px;
  border-radius: var(--radius-sm);
}

.empty-cell {
  text-align: center;
  color: var(--text-muted);
  padding: 16px !important;
}

.mt-12 { margin-top: 12px; }

@media (max-width: 1280px) {
  .inline-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .inline-form .btn {
    grid-column: 1 / -1;
    justify-self: end;
  }
}

@media (max-width: 1080px) {
  .kpi-grid-4,
  .edit-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .exp-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .tab-bar {
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    padding-bottom: 2px;
  }
  .tab-bar button {
    white-space: nowrap;
    flex-shrink: 0;
    padding: 10px 12px;
    font-size: 13px;
  }
}

@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .header-actions {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
  }
  .header-actions .btn {
    flex: 1 1 auto;
    justify-content: center;
    min-height: 42px;
  }
  .dom-grid {
    grid-template-columns: 1fr;
  }
  .kpi-mini {
    padding: 14px;
  }
  .kpi-val {
    font-size: 22px;
  }
}

@media (max-width: 560px) {
  .edit-grid,
  .inline-form {
    grid-template-columns: 1fr;
  }
  .inline-form .btn {
    justify-self: stretch;
    justify-content: center;
    min-height: 42px;
  }
  .profile-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .profile-avatar {
    width: 52px;
    height: 52px;
    font-size: 18px;
  }
  .profile-name {
    font-size: 19px;
  }
}

@media (max-width: 480px) {
  .kpi-grid-4 {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .edit-actions {
    flex-direction: column-reverse;
  }
  .edit-actions .btn {
    width: 100%;
    justify-content: center;
    min-height: 42px;
  }
}
</style>
