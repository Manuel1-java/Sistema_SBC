<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft,
  Save,
  Printer,
  Plus,
  Trash2,
  RefreshCw,
  Landmark,
  CheckCircle2,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const {
  state,
  totalPadronActivo,
  presentesAsamblea,
  faltantesAsamblea,
  quorumPorcentaje,
  addAcuerdo,
  fullName,
} = useSbcStore()

const nuevoTitulo = ref('')
const nuevoDetalle = ref('')
const showNewForm = ref(false)
const mostrarTodos = ref(false)
const toast = ref('')

const asistentesVista = computed(() =>
  mostrarTodos.value ? state.citizens : state.citizens.slice(0, 5)
)

const presentesAnexo = computed(() =>
  state.citizens.filter((c) => c.asistenciaActual)
)

const estatusBadgeClass = computed(() => {
  if (state.asambleaActiva.estatusActa === 'Firmada y cerrada') return 'badge-success'
  if (state.asambleaActiva.estatusActa === 'Lista para firmas') return 'badge-primary'
  return 'badge-warning'
})

function avisar(msg) {
  toast.value = msg
  setTimeout(() => {
    toast.value = ''
  }, 2400)
}

function guardarNuevoAcuerdo() {
  if (!nuevoTitulo.value.trim()) return
  addAcuerdo(nuevoTitulo.value, nuevoDetalle.value || 'Por redactar...')
  nuevoTitulo.value = ''
  nuevoDetalle.value = ''
  showNewForm.value = false
  avisar('Acuerdo agregado al acta y a la vista previa.')
}

function eliminarAcuerdo(idx) {
  state.acuerdos.splice(idx, 1)
}

function imprimirActa() {
  window.print()
}
</script>

<template>
  <div>
    <div class="page-header no-print">
      <div>
        <div class="page-breadcrumb">
          Asambleas &gt; {{ state.asambleaActiva.tipo }} · {{ state.asambleaActiva.fecha }} &gt; Acta
        </div>
        <div class="title-row">
          <h1 class="page-title">Acta de Asamblea</h1>
          <span class="badge" :class="estatusBadgeClass">
            {{ state.asambleaActiva.estatusActa }}
          </span>
        </div>
      </div>

      <div class="header-actions">
        <button type="button" class="btn btn-secondary" @click="router.push('/asambleas/pase-de-lista')">
          <ArrowLeft :size="15" />
          Volver al pase de lista
        </button>
        <button type="button" class="btn btn-secondary" @click="avisar('Borrador guardado en navegador.')">
          <Save :size="15" />
          Guardar borrador
        </button>
        <button type="button" class="btn btn-primary" @click="imprimirActa">
          <Printer :size="15" />
          Imprimir / Exportar PDF
        </button>
      </div>
    </div>

    <div v-if="toast" class="toast-ok no-print">
      <CheckCircle2 :size="16" />
      <span>{{ toast }}</span>
    </div>

    <div class="acta-grid">
      <!-- Columna izquierda: captura -->
      <div class="left-col no-print">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Datos generales del acta</h2>
            <span class="badge badge-success badge-wrap">
              Pase de lista sincronizado ({{ presentesAsamblea }} presentes · {{ faltantesAsamblea }} faltantes · {{ quorumPorcentaje }}% quórum)
            </span>
          </div>

          <div class="form-grid-4">
            <div>
              <label class="form-label">Folio</label>
              <input v-model="state.asambleaActiva.actaFolio" type="text" class="form-control" />
            </div>
            <div>
              <label class="form-label">Fecha y hora</label>
              <input
                :value="`${state.asambleaActiva.fecha} · ${state.asambleaActiva.hora}`"
                type="text"
                class="form-control"
                readonly
              />
            </div>
            <div>
              <label class="form-label">Lugar</label>
              <input v-model="state.asambleaActiva.lugar" type="text" class="form-control" />
            </div>
            <div>
              <label class="form-label">Tipo</label>
              <select v-model="state.asambleaActiva.modalidad" class="form-control">
                <option>Ordinaria</option>
                <option>Extraordinaria</option>
              </select>
            </div>
          </div>
        </section>

        <section class="card mt-16">
          <div class="card-head">
            <h2 class="card-title">Orden del día y acuerdos</h2>
            <button type="button" class="btn btn-soft" @click="showNewForm = !showNewForm">
              <Plus :size="15" />
              Agregar acuerdo
            </button>
          </div>

          <div v-if="showNewForm" class="new-acuerdo-box">
            <input
              v-model="nuevoTitulo"
              type="text"
              class="form-control"
              placeholder="Título del punto o acuerdo..."
            />
            <textarea
              v-model="nuevoDetalle"
              rows="2"
              class="form-control mt-8"
              placeholder="Redacción breve del acuerdo tomado..."
            />
            <div class="new-actions">
              <button type="button" class="btn btn-secondary" @click="showNewForm = false">Cancelar</button>
              <button type="button" class="btn btn-primary" @click="guardarNuevoAcuerdo">Añadir al acta</button>
            </div>
          </div>

          <div class="acuerdos-list">
            <div v-for="(ac, idx) in state.acuerdos" :key="ac.id" class="acuerdo-item">
              <div class="acuerdo-num">{{ idx + 1 }}</div>
              <div class="acuerdo-fields">
                <input v-model="ac.titulo" type="text" class="form-control title-input" />
                <textarea v-model="ac.detalle" rows="2" class="form-control mt-6" />
              </div>
              <button
                type="button"
                class="icon-btn"
                title="Quitar acuerdo"
                @click="eliminarAcuerdo(idx)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
        </section>

        <section class="card mt-16">
          <div class="card-head">
            <div>
              <h2 class="card-title">Asistentes jalados automáticamente</h2>
              <p class="card-hint">
                {{ presentesAsamblea }} ciudadanos presentes · {{ faltantesAsamblea }} faltantes
              </p>
            </div>
            <button
              type="button"
              class="btn btn-secondary"
              @click="avisar('Lista sincronizada con Pase de lista en vivo.')"
            >
              <RefreshCw :size="14" />
              Sincronizar
            </button>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Ciudadano</th>
                  <th>Clave</th>
                  <th>Estatus</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in asistentesVista" :key="c.id">
                  <td>{{ fullName(c) }}</td>
                  <td><strong>{{ c.id }}</strong></td>
                  <td>
                    <span class="badge" :class="c.asistenciaActual ? 'badge-success' : 'badge-danger'">
                      {{ c.asistenciaActual ? 'Presente' : 'Faltante' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mt-10">
            <button type="button" class="link-btn" @click="mostrarTodos = !mostrarTodos">
              {{ mostrarTodos ? 'Ver vista compacta (5)' : `Ver lista completa de muestra (${state.citizens.length} / ${totalPadronActivo} padrón)` }}
            </button>
          </div>
        </section>

        <section class="card mt-16">
          <h2 class="card-title" style="margin-bottom: 12px;">Cierre y validación</h2>
          <div class="form-grid-2">
            <div>
              <label class="form-label">Estatus del acta</label>
              <select v-model="state.asambleaActiva.estatusActa" class="form-control">
                <option value="En redacción">En redacción</option>
                <option value="Lista para firmas">Lista para firmas</option>
                <option value="Firmada y cerrada">Firmada y cerrada</option>
              </select>
            </div>
            <div>
              <label class="form-label">Hora de cierre</label>
              <input v-model="state.asambleaActiva.horaCierre" type="text" class="form-control" />
            </div>
          </div>
        </section>
      </div>

      <!-- Columna derecha: Vista previa imprimible -->
      <div class="sheet-wrap">
        <div class="sheet-toolbar no-print">
          <span>Vista previa imprimible</span>
          <span class="badge badge-neutral">Tamaño Carta Oficial</span>
        </div>

        <article class="print-sheet">
          <header class="sheet-header">
            <div class="sheet-crest">
              <Landmark :size="22" />
            </div>
            <div class="sheet-muni">H. AYUNTAMIENTO DE SAN BALTAZAR CHICHICÁPAM, OAXACA</div>
            <div class="sheet-doc-title">
              ACTA DE ASAMBLEA GENERAL {{ state.asambleaActiva.modalidad.toUpperCase() }} · FOLIO {{ state.asambleaActiva.actaFolio }}
            </div>
          </header>

          <p class="sheet-body">
            En San Baltazar Chichicápam, Oaxaca, siendo las <strong>{{ state.asambleaActiva.hora }}</strong> del
            <strong>{{ state.asambleaActiva.fecha }}</strong>, reunidos en <strong>{{ state.asambleaActiva.lugar }}</strong>
            los ciudadanos convocados y las autoridades del H. Ayuntamiento, se declara instalada la Asamblea General
            {{ state.asambleaActiva.modalidad }} con un quórum de <strong>{{ presentesAsamblea }} ciudadanos presentes
            ({{ quorumPorcentaje }}%)</strong>, desahogándose los siguientes acuerdos:
          </p>

          <h3 class="sheet-section">Acuerdos de la asamblea</h3>
          <ol class="sheet-agreements">
            <li v-for="ac in state.acuerdos" :key="ac.id">
              <strong>{{ ac.titulo }}:</strong> {{ ac.detalle }}
            </li>
          </ol>

          <h3 class="sheet-section">Lista de asistencia anexa ({{ presentesAsamblea }} presentes)</h3>
          <div class="sheet-table-wrap">
            <table class="sheet-table">
              <thead>
                <tr>
                  <th class="col-id">ID</th>
                  <th>Nombre completo</th>
                  <th class="col-sig">Firma / Sello</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in presentesAnexo.slice(0, 6)" :key="c.id">
                  <td>{{ c.id }}</td>
                  <td>{{ fullName(c) }}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>

          <p class="sheet-closure">
            No habiendo más asuntos que tratar, se da por concluida la presente asamblea siendo las
            <strong>{{ state.asambleaActiva.horaCierre }}</strong>, firmando al calce quienes intervienen.
          </p>

          <div class="sheet-signatures">
            <div class="sig-box">
              <div class="sig-line" />
              <div>Presidente Municipal</div>
            </div>
            <div class="sig-box">
              <div class="sig-line" />
              <div>Síndica Municipal</div>
            </div>
            <div class="sig-box">
              <div class="sig-line" />
              <div>Secretario Municipal / Testigo</div>
            </div>
          </div>
        </article>

        <p class="sheet-caption no-print">
          Documento listo para imprimir y recabar firmas al cierre de la asamblea.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.badge-wrap {
  white-space: normal;
  line-height: 1.35;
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

.toast-ok :deep(svg) {
  flex-shrink: 0;
}

.acta-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(320px, 1fr);
  gap: 18px;
  align-items: start;
}

.left-col,
.sheet-wrap {
  min-width: 0;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.card-head > * {
  min-width: 0;
}

.card-title { margin: 0; font-size: 16px; font-weight: 700; }
.card-hint { margin: 2px 0 0; font-size: 12px; color: var(--text-muted); }

.form-grid-4 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.mt-6 { margin-top: 6px; }
.mt-8 { margin-top: 8px; }
.mt-10 { margin-top: 10px; }
.mt-16 { margin-top: 16px; }

.table-wrap {
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.new-acuerdo-box {
  background: var(--bg-app);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 12px;
  margin-bottom: 14px;
}

.new-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.acuerdos-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.acuerdo-item {
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr) auto;
  grid-template-areas: 'num fields del';
  align-items: start;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: #FAFBFB;
}

.acuerdo-num {
  grid-area: num;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--primary);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
  display: grid;
  place-items: center;
  margin-top: 4px;
}

.acuerdo-fields {
  grid-area: fields;
  min-width: 0;
}

.title-input {
  font-weight: 600;
}

.icon-btn {
  grid-area: del;
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  padding: 6px;
  min-width: 34px;
  min-height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
}

.icon-btn:hover {
  background: var(--danger-bg);
  color: var(--danger-text);
}

.link-btn {
  border: none;
  background: transparent;
  color: var(--primary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  text-align: left;
}

/* Hoja imprimible */
.sheet-wrap {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px;
}

.sheet-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.print-sheet {
  background: #FFFFFF;
  border-radius: 6px;
  padding: 28px 26px;
  box-shadow: var(--shadow-sheet);
  color: #111827;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: break-word;
}

.sheet-header {
  text-align: center;
  border-bottom: 2px solid var(--primary);
  padding-bottom: 12px;
  margin-bottom: 14px;
}

.sheet-crest {
  width: 40px;
  height: 40px;
  margin: 0 auto 6px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
}

.sheet-muni {
  font-weight: 800;
  font-size: 12px;
  letter-spacing: 0.03em;
}

.sheet-doc-title {
  font-weight: 700;
  font-size: 11px;
  color: var(--primary);
  margin-top: 3px;
}

.sheet-body {
  margin: 0 0 12px;
  text-align: justify;
}

.sheet-section {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--primary);
  margin: 14px 0 6px;
}

.sheet-agreements {
  margin: 0;
  padding-left: 18px;
}

.sheet-agreements li {
  margin-bottom: 6px;
}

.sheet-table-wrap {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.sheet-table {
  width: 100%;
  min-width: 320px;
  border-collapse: collapse;
  font-size: 11px;
}

.col-id {
  width: 22%;
}

.col-sig {
  width: 32%;
}

.sheet-table th,
.sheet-table td {
  border: 1px solid #CBD5D0;
  padding: 5px 7px;
  text-align: left;
}

.sheet-table th {
  background: #F4F6F5;
  font-weight: 700;
}

.sheet-closure {
  margin: 14px 0 26px;
  font-size: 11.5px;
}

.sheet-signatures {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  text-align: center;
  font-size: 10.5px;
  font-weight: 600;
}

.sig-line {
  border-top: 1px solid #1F2933;
  margin-bottom: 5px;
}

.sheet-caption {
  text-align: center;
  font-size: 11.5px;
  color: var(--text-muted);
  margin: 10px 0 0;
}

@media (max-width: 1120px) {
  .acta-grid {
    grid-template-columns: 1fr;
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
  .sheet-wrap {
    padding: 10px;
  }
  .print-sheet {
    padding: 18px 14px;
  }
}

@media (max-width: 600px) {
  .form-grid-4,
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
  .new-actions .btn {
    flex: 1 1 100%;
    justify-content: center;
    min-height: 42px;
  }
}

@media (max-width: 480px) {
  .acuerdo-item {
    grid-template-columns: 26px 1fr auto;
    grid-template-areas:
      'num . del'
      'fields fields fields';
    gap: 8px;
    padding: 10px;
  }
  .acuerdo-num {
    margin-top: 0;
  }
  .sheet-signatures {
    grid-template-columns: 1fr;
    gap: 20px;
    max-width: 240px;
    margin: 0 auto;
  }
  .sig-line {
    margin-top: 12px;
  }
}

@media print {
  .acta-grid {
    display: block;
  }
  .sheet-wrap {
    border: none;
    background: transparent;
    padding: 0;
  }
  .print-sheet {
    box-shadow: none;
    padding: 0;
  }
  .sheet-table-wrap {
    overflow: visible;
  }
  .sheet-table {
    min-width: 0;
  }
  .sheet-signatures {
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    max-width: none;
  }
}
</style>
