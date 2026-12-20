<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import {
  FileText,
  FileCheck,
  Printer,
  History,
  Layers,
  Landmark,
  X,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const route = useRoute()
const {
  state,
  totalPadronActivo,
  citatorioTotales,
  getCitizenById,
  fullName,
  formatCurrency,
} = useSbcStore()

const activeDoc = ref('citatorio')
const destinatarioModo = ref('todos')
const barrioSeleccionado = ref('Barrio Centro')
const ciudadanoCitId = ref('SBC-0139')

const cartaCiudadanoId = ref('SBC-0140')
const cartaFolio = ref('CAP-2026-019')
const cartaMotivo = ref('Acreditar su origen, buena conducta y cumplimiento comunitario para trámites escolares o laborales.')
const incluirCargos = ref(true)
const incluirCooperaciones = ref(true)

const showHistory = ref(false)
const imprimiendoLote = ref(false)

onMounted(() => {
  if (route.query.tab === 'carta') activeDoc.value = 'carta'
  if (route.query.ciudadano && getCitizenById(route.query.ciudadano)) {
    cartaCiudadanoId.value = String(route.query.ciudadano)
  }
})

const citizenCitatorio = computed(
  () => getCitizenById(ciudadanoCitId.value) || state.citizens[0]
)

const citizenCarta = computed(
  () => getCitizenById(cartaCiudadanoId.value) || state.citizens[0]
)

const ciudadanosLote = computed(() => {
  if (destinatarioModo.value === 'individual') {
    return [citizenCitatorio.value]
  }
  if (destinatarioModo.value === 'barrio') {
    return state.citizens.filter((c) =>
      c.domicilios?.some((d) => d.barrio === barrioSeleccionado.value)
    )
  }
  return state.citizens
})

const totalCoopCarta = computed(() =>
  (citizenCarta.value?.cooperaciones || []).reduce((acc, c) => acc + (Number(c.monto) || 0), 0)
)

const historialEmitidos = [
  { folio: 'CIT-2026-048', tipo: 'Citatorio', fecha: '15 dic 2026', detalle: 'Asamblea General Ordinaria (170)' },
  { folio: 'CAP-2026-018', tipo: 'Carta de apoyo', fecha: '03 dic 2026', detalle: 'María Cruz Ramírez · SBC-0140' },
  { folio: 'CIT-2026-047', tipo: 'Citatorio', fecha: '10 oct 2026', detalle: 'Asamblea Extraordinaria (168)' },
]

function imprimir() {
  imprimiendoLote.value = false
  window.print()
}

async function imprimirLote() {
  if (activeDoc.value !== 'citatorio') {
    imprimir()
    return
  }
  imprimiendoLote.value = true
  await nextTick()
  window.print()
  imprimiendoLote.value = false
}
</script>

<template>
  <div>
    <div class="page-header no-print">
      <div>
        <h1 class="page-title">Documentos Oficiales</h1>
        <p class="page-subtitle">Emisión e impresión de citatorios y cartas de apoyo</p>
      </div>

      <div class="header-actions">
        <button type="button" class="btn btn-secondary" @click="showHistory = true">
          <History :size="15" />
          Historial emitidos
        </button>
        <button type="button" class="btn btn-secondary" @click="imprimirLote">
          <Layers :size="15" />
          Generar lote ({{ ciudadanosLote.length }})
        </button>
        <button type="button" class="btn btn-primary" @click="imprimir">
          <Printer :size="15" />
          Descargar / Imprimir PDF
        </button>
      </div>
    </div>

    <!-- Selector de documento -->
    <div class="doc-tabs no-print">
      <button
        type="button"
        class="doc-tab-card"
        :class="{ active: activeDoc === 'citatorio' }"
        @click="activeDoc = 'citatorio'"
      >
        <FileText :size="20" class="doc-tab-icon" />
        <div>
          <div class="doc-tab-title">Citatorio de asamblea</div>
          <div class="doc-tab-sub">Vinculado a asamblea programada</div>
        </div>
      </button>

      <button
        type="button"
        class="doc-tab-card"
        :class="{ active: activeDoc === 'carta' }"
        @click="activeDoc = 'carta'"
      >
        <FileCheck :size="20" class="doc-tab-icon" />
        <div>
          <div class="doc-tab-title">Carta de apoyo</div>
          <div class="doc-tab-sub">Para ciudadanos residentes fuera o trámites</div>
        </div>
      </button>
    </div>

    <div class="docs-grid" :class="{ 'hide-on-batch-print': imprimiendoLote }">
      <!-- Columna izquierda -->
      <div class="left-col no-print">
        <!-- Configuración Citatorio -->
        <template v-if="activeDoc === 'citatorio'">
          <section class="card">
            <h2 class="card-title">Configuración del citatorio</h2>

            <div class="mt-12">
              <label class="form-label">Asamblea vinculada</label>
              <input
                :value="`${state.asambleaActiva.tipo} · ${state.asambleaActiva.fecha}, ${state.asambleaActiva.hora}`"
                type="text"
                class="form-control"
                readonly
              />
            </div>

            <div class="form-grid-2 mt-12">
              <div>
                <label class="form-label">Folio automático</label>
                <input v-model="state.asambleaActiva.citatorioFolio" type="text" class="form-control" />
              </div>
              <div>
                <label class="form-label">Fecha de emisión</label>
                <input v-model="state.asambleaActiva.fechaEmisionCitatorio" type="text" class="form-control" />
              </div>
            </div>

            <div class="mt-12">
              <label class="form-label">Lugar</label>
              <input v-model="state.asambleaActiva.lugar" type="text" class="form-control" />
            </div>

            <div class="mt-12">
              <label class="form-label">Destinatarios</label>
              <div class="dest-radios">
                <label class="radio-chip" :class="{ checked: destinatarioModo === 'todos' }">
                  <input v-model="destinatarioModo" type="radio" value="todos" />
                  <span>Todo el padrón activo ({{ totalPadronActivo }})</span>
                </label>
                <label class="radio-chip" :class="{ checked: destinatarioModo === 'barrio' }">
                  <input v-model="destinatarioModo" type="radio" value="barrio" />
                  <span>Por barrio / sección</span>
                </label>
                <label class="radio-chip" :class="{ checked: destinatarioModo === 'individual' }">
                  <input v-model="destinatarioModo" type="radio" value="individual" />
                  <span>Ciudadano individual</span>
                </label>
              </div>
            </div>

            <div v-if="destinatarioModo === 'barrio'" class="mt-10">
              <select v-model="barrioSeleccionado" class="form-control">
                <option>Barrio Centro</option>
                <option>Primera Sección</option>
                <option>Segunda Sección</option>
              </select>
            </div>

            <div v-if="destinatarioModo === 'individual'" class="mt-10">
              <select v-model="ciudadanoCitId" class="form-control">
                <option v-for="c in state.citizens" :key="c.id" :value="c.id">
                  {{ fullName(c) }} · {{ c.id }}
                </option>
              </select>
            </div>

            <div class="mt-12">
              <label class="form-label">Mensaje / Orden del día</label>
              <textarea v-model="state.asambleaActiva.mensajeCitatorio" rows="3" class="form-control" />
            </div>

            <label class="toggle-row mt-12">
              <span>Incluir talón de acuse y control de entrega por topiles</span>
              <input v-model="state.incluirTalonTopiles" type="checkbox" class="switch-input" />
            </label>
          </section>

          <section v-if="state.incluirTalonTopiles" class="card mt-16">
            <div class="card-head">
              <h2 class="card-title">Seguimiento de entrega por topiles</h2>
              <span class="badge badge-neutral">Opcional · por validar</span>
            </div>

            <div class="mini-kpi-row">
              <div class="mini-kpi ok">
                <span>Entregados</span>
                <strong>{{ citatorioTotales.entregados }}</strong>
              </div>
              <div class="mini-kpi warn">
                <span>Pendientes</span>
                <strong>{{ citatorioTotales.pendientes }}</strong>
              </div>
              <div class="mini-kpi err">
                <span>No encontrados</span>
                <strong>{{ citatorioTotales.noEncontrados }}</strong>
              </div>
            </div>

            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Ciudadano</th>
                    <th>Topil asignado</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in state.citizens.slice(0, 5)" :key="c.id">
                    <td>
                      <div style="font-weight: 600;">{{ fullName(c) }}</div>
                      <div style="font-size: 11px; color: var(--text-muted);">{{ c.id }}</div>
                    </td>
                    <td>{{ c.citatorio.topil }}</td>
                    <td>
                      <select v-model="c.citatorio.estatus" class="form-control status-select">
                        <option>Entregado</option>
                        <option>Pendiente</option>
                        <option>No encontrado</option>
                      </select>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </template>

        <!-- Configuración Carta de apoyo -->
        <section v-else class="card">
          <h2 class="card-title">Configuración de la carta de apoyo</h2>

          <div class="mt-12">
            <label class="form-label">Ciudadano</label>
            <select v-model="cartaCiudadanoId" class="form-control">
              <option v-for="c in state.citizens" :key="c.id" :value="c.id">
                {{ fullName(c) }} · {{ c.id }} ({{ c.residencia === 'Vive en la comunidad' ? 'En comunidad' : 'Vive fuera' }})
              </option>
            </select>
          </div>

          <div class="form-grid-2 mt-12">
            <div>
              <label class="form-label">Folio</label>
              <input v-model="cartaFolio" type="text" class="form-control" />
            </div>
            <div>
              <label class="form-label">Fecha de emisión</label>
              <input v-model="state.asambleaActiva.fechaEmisionCitatorio" type="text" class="form-control" />
            </div>
          </div>

          <div class="mt-12">
            <label class="form-label">Motivo de la carta</label>
            <textarea v-model="cartaMotivo" rows="3" class="form-control" />
          </div>

          <label class="toggle-row mt-12">
            <span>Incluir historial de cargos escalafonarios</span>
            <input v-model="incluirCargos" type="checkbox" class="switch-input" />
          </label>
          <label class="toggle-row">
            <span>Incluir resumen de cooperaciones 2026</span>
            <input v-model="incluirCooperaciones" type="checkbox" class="switch-input" />
          </label>
        </section>
      </div>

      <!-- Columna derecha: Vista previa imprimible -->
      <div class="sheet-wrap">
        <div class="sheet-toolbar no-print">
          <span>Vista previa imprimible</span>
          <span class="badge badge-neutral">Tamaño Carta Oficial</span>
        </div>

        <!-- Hoja Citatorio (vista previa) -->
        <article v-if="activeDoc === 'citatorio'" class="print-sheet">
          <div class="folio-top">Folio: {{ state.asambleaActiva.citatorioFolio }}</div>
          <header class="sheet-header">
            <div class="sheet-crest"><Landmark :size="22" /></div>
            <div class="sheet-muni">H. AYUNTAMIENTO DE SAN BALTAZAR CHICHICÁPAM, OAXACA</div>
            <div class="sheet-sub">SINDICATURA MUNICIPAL</div>
          </header>

          <h2 class="doc-title">CITATORIO DE ASAMBLEA</h2>

          <p class="sheet-dest">
            <template v-if="destinatarioModo === 'todos'">
              A LA CIUDADANÍA EN GENERAL · PRESENTE.
            </template>
            <template v-else>
              C. {{ fullName(citizenCitatorio).toUpperCase() }} (ID: {{ citizenCitatorio.id }}) · PRESENTE.
            </template>
          </p>

          <p class="sheet-body">
            Por medio del presente se le cita a la <strong>{{ state.asambleaActiva.tipo }}</strong> que se celebrará
            el <strong>{{ state.asambleaActiva.fecha }}</strong> a las <strong>{{ state.asambleaActiva.hora }}</strong>
            en <strong>{{ state.asambleaActiva.lugar }}</strong>.
            <span v-if="destinatarioModo === 'barrio'"> (Convocatoria filtrada: {{ barrioSeleccionado }}.)</span>
          </p>

          <p class="sheet-body">{{ state.asambleaActiva.mensajeCitatorio }}</p>

          <ol class="sheet-bullets">
            <li>Pase de lista e instalación de quórum.</li>
            <li>Organización de tequio comunitario del 26 de diciembre.</li>
            <li>Corte anual de cooperaciones de festividades.</li>
          </ol>

          <div class="sig-seal-row">
            <div class="sig-col">
              <div class="sig-line" />
              <strong>Síndica Municipal</strong>
              <span>San Baltazar Chichicápam, Oax.</span>
            </div>
            <div class="seal-circle">Sello oficial</div>
          </div>

          <div v-if="state.incluirTalonTopiles" class="talon-box">
            <div class="talon-head">
              <strong>TALÓN DE ACUSE DE RECIBO</strong>
              <span>
                {{ state.asambleaActiva.citatorioFolio }}
                <template v-if="destinatarioModo !== 'todos'"> · {{ citizenCitatorio.id }}</template>
              </span>
            </div>
            <div class="talon-fields">
              <div><span>Fecha de entrega:</span><div class="blank-line" /></div>
              <div><span>Nombre de topil:</span><div class="blank-line" /></div>
              <div><span>Firma de recibido:</span><div class="blank-line" /></div>
            </div>
          </div>
        </article>

        <!-- Hoja Carta de apoyo -->
        <article v-else class="print-sheet">
          <div class="folio-top">Folio: {{ cartaFolio }}</div>
          <header class="sheet-header">
            <div class="sheet-crest"><Landmark :size="22" /></div>
            <div class="sheet-muni">H. AYUNTAMIENTO DE SAN BALTAZAR CHICHICÁPAM, OAXACA</div>
            <div class="sheet-sub">SINDICATURA MUNICIPAL</div>
          </header>

          <h2 class="doc-title">CARTA DE APOYO COMUNITARIO</h2>

          <p class="sheet-dest">A QUIEN CORRESPONDA:</p>

          <p class="sheet-body">
            La que suscribe, Síndica Municipal de San Baltazar Chichicápam, Oaxaca, hace constar que el/la ciudadano(a)
            <strong>{{ fullName(citizenCarta).toUpperCase() }}</strong>, con registro interno
            <strong>{{ citizenCarta.id }}</strong> ({{ citizenCarta.residencia }}), forma parte activa del padrón comunitario
            de esta población.
          </p>

          <p class="sheet-body">
            Se extiende la presente a petición del interesado(a) para: {{ cartaMotivo }}
          </p>

          <div v-if="incluirCargos" class="carta-block">
            <strong>Cargos escalafonarios registrados ({{ citizenCarta.cargos.length }}):</strong>
            <ul v-if="citizenCarta.cargos.length" class="sheet-bullets">
              <li v-for="(cg, i) in citizenCarta.cargos" :key="i">
                {{ cg.nombre }} — {{ cg.area }} ({{ cg.periodo }})
              </li>
            </ul>
            <p v-else style="margin: 4px 0 0;">Sin cargos desempeñados hasta la fecha.</p>
          </div>

          <div v-if="incluirCooperaciones" class="carta-block">
            <strong>Cumplimiento comunitario 2026:</strong>
            <p style="margin: 4px 0 0;">
              Aportaciones en efectivo: <strong>{{ formatCurrency(totalCoopCarta) }}</strong> ·
              Apoyos en especie/trabajo: <strong>{{ citizenCarta.apoyos.length }}</strong>.
            </p>
          </div>

          <div class="sig-seal-row" style="margin-top: 34px;">
            <div class="sig-col">
              <div class="sig-line" />
              <strong>Síndica Municipal</strong>
              <span>Emitida el {{ state.asambleaActiva.fechaEmisionCitatorio }}</span>
            </div>
            <div class="seal-circle">Sello oficial</div>
          </div>
        </article>
      </div>
    </div>

    <!-- Contenedor oculto para impresión por lote (1 hoja por ciudadano) -->
    <div v-if="imprimiendoLote && activeDoc === 'citatorio'" class="batch-print-only">
      <article
        v-for="c in ciudadanosLote"
        :key="c.id"
        class="print-sheet batch-page"
      >
        <div class="folio-top">Folio: {{ state.asambleaActiva.citatorioFolio }}</div>
        <header class="sheet-header">
          <div class="sheet-crest"><Landmark :size="22" /></div>
          <div class="sheet-muni">H. AYUNTAMIENTO DE SAN BALTAZAR CHICHICÁPAM, OAXACA</div>
          <div class="sheet-sub">SINDICATURA MUNICIPAL</div>
        </header>

        <h2 class="doc-title">CITATORIO DE ASAMBLEA</h2>

        <p class="sheet-dest">
          <template v-if="destinatarioModo === 'todos'">
            A LA CIUDADANÍA EN GENERAL · PRESENTE.
          </template>
          <template v-else>
            C. {{ fullName(c).toUpperCase() }} (ID: {{ c.id }}) · PRESENTE.
          </template>
        </p>

        <p class="sheet-body">
          Por medio del presente se le cita a la <strong>{{ state.asambleaActiva.tipo }}</strong> que se celebrará
          el <strong>{{ state.asambleaActiva.fecha }}</strong> a las <strong>{{ state.asambleaActiva.hora }}</strong>
          en <strong>{{ state.asambleaActiva.lugar }}</strong>.
          <span v-if="destinatarioModo === 'barrio'"> (Convocatoria filtrada: {{ barrioSeleccionado }}.)</span>
        </p>

        <p class="sheet-body">{{ state.asambleaActiva.mensajeCitatorio }}</p>

        <ol class="sheet-bullets">
          <li>Pase de lista e instalación de quórum.</li>
          <li>Organización de tequio comunitario del 26 de diciembre.</li>
          <li>Corte anual de cooperaciones de festividades.</li>
        </ol>

        <div class="sig-seal-row">
          <div class="sig-col">
            <div class="sig-line" />
            <strong>Síndica Municipal</strong>
            <span>San Baltazar Chichicápam, Oax.</span>
          </div>
          <div class="seal-circle">Sello oficial</div>
        </div>

        <div v-if="state.incluirTalonTopiles" class="talon-box">
          <div class="talon-head">
            <strong>TALÓN DE ACUSE DE RECIBO</strong>
            <span>
              {{ state.asambleaActiva.citatorioFolio }}
              <template v-if="destinatarioModo !== 'todos'"> · {{ c.id }}</template>
            </span>
          </div>
          <div class="talon-fields">
            <div><span>Fecha de entrega:</span><div class="blank-line" /></div>
            <div><span>Nombre de topil:</span><div class="blank-line" /></div>
            <div><span>Firma de recibido:</span><div class="blank-line" /></div>
          </div>
        </div>
      </article>
    </div>

    <!-- Modal historial -->
    <div v-if="showHistory" class="modal-overlay no-print" @click.self="showHistory = false">
      <div class="modal-box">
        <div class="modal-head">
          <h3 class="card-title">Historial de documentos emitidos (muestra)</h3>
          <button type="button" class="icon-btn" @click="showHistory = false"><X :size="18" /></button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Tipo</th>
                <th>Fecha</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="doc in historialEmitidos" :key="doc.folio">
                <td><strong>{{ doc.folio }}</strong></td>
                <td><span class="badge badge-primary">{{ doc.tipo }}</span></td>
                <td>{{ doc.fecha }}</td>
                <td>{{ doc.detalle }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.doc-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.doc-tab-card {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  padding: 14px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
}

.doc-tab-card.active {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.doc-tab-icon { color: var(--primary); flex-shrink: 0; }
.doc-tab-title { font-weight: 700; font-size: 14px; color: var(--text-main); }
.doc-tab-sub { font-size: 12px; color: var(--text-secondary); }

.docs-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(320px, 1fr);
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
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }
.form-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.mt-10 { margin-top: 10px; }
.mt-12 { margin-top: 12px; }
.mt-16 { margin-top: 16px; }

.table-wrap {
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.dest-radios {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.radio-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 12.5px;
}

.radio-chip.checked {
  border-color: var(--primary);
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 600;
}

.radio-chip input { accent-color: var(--primary); flex-shrink: 0; }

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid #EDF1EF;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.toggle-row span {
  min-width: 0;
  overflow-wrap: break-word;
}

.switch-input {
  appearance: none;
  width: 38px;
  height: 21px;
  border-radius: var(--radius-pill);
  background: #CBD5D0;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}
.switch-input::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: #FFFFFF;
  transition: transform 0.15s ease;
}
.switch-input:checked { background: var(--primary); }
.switch-input:checked::after { transform: translateX(17px); }

.mini-kpi-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.mini-kpi {
  padding: 10px 8px;
  border-radius: var(--radius-sm);
  text-align: center;
  font-size: 11.5px;
  display: flex;
  flex-direction: column;
  overflow-wrap: break-word;
}
.mini-kpi strong { font-size: 20px; margin-top: 2px; }
.mini-kpi.ok { background: var(--success-bg); color: var(--success-text); }
.mini-kpi.warn { background: var(--warning-bg); color: var(--warning-text); }
.mini-kpi.err { background: var(--danger-bg); color: var(--danger-text); }

.status-select {
  padding: 5px 8px;
  font-size: 12px;
  min-width: 125px;
}

/* Hoja */
.sheet-wrap {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px;
}

.sheet-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.print-sheet {
  background: #FFFFFF;
  border-radius: 6px;
  padding: 26px 28px;
  box-shadow: var(--shadow-sheet);
  color: #111827;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: break-word;
}

.folio-top {
  text-align: right;
  font-size: 11px;
  font-weight: 700;
  color: var(--primary);
}

.sheet-header {
  text-align: center;
  border-bottom: 2px solid var(--primary);
  padding-bottom: 10px;
  margin-bottom: 14px;
}

.sheet-crest {
  width: 38px;
  height: 38px;
  margin: 0 auto 6px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
}

.sheet-muni { font-weight: 800; font-size: 12px; }
.sheet-sub { font-size: 10.5px; font-weight: 700; color: var(--text-secondary); }
.doc-title { text-align: center; font-size: 14px; font-weight: 800; margin: 14px 0 12px; color: var(--primary); }
.sheet-dest { font-weight: 700; font-size: 11.5px; margin: 0 0 10px; }
.sheet-body { margin: 0 0 10px; text-align: justify; }
.sheet-bullets { margin: 6px 0 12px; padding-left: 18px; }
.carta-block {
  background: #F8FAF9;
  border: 1px solid #DCE3DF;
  border-radius: 6px;
  padding: 10px 12px;
  margin-top: 10px;
  font-size: 11.5px;
}

.sig-seal-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-around;
  gap: 20px;
  margin: 26px 0 16px;
}

.sig-col {
  width: 100%;
  max-width: 190px;
  flex: 1 1 150px;
  text-align: center;
  display: flex;
  flex-direction: column;
  font-size: 11px;
}
.sig-col span { color: var(--text-muted); font-size: 10px; }
.sig-line { border-top: 1px solid #1F2933; margin-bottom: 4px; }

.seal-circle {
  width: 70px;
  height: 70px;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1.5px dashed #9AA5A0;
  display: grid;
  place-items: center;
  font-size: 9.5px;
  color: var(--text-muted);
  text-align: center;
}

.talon-box {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 2px dashed #9AA5A0;
}

.talon-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 10px;
  font-size: 10.5px;
  margin-bottom: 12px;
}

.talon-fields {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  font-size: 10px;
  color: var(--text-secondary);
}

.blank-line {
  border-bottom: 1px solid #1F2933;
  height: 22px;
}

.batch-print-only {
  display: none;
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
  max-width: 600px;
  max-height: 85vh;
  max-height: 90dvh;
  overflow-y: auto;
  padding: 20px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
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

@media (max-width: 1120px) {
  .docs-grid { grid-template-columns: 1fr; }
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
  .doc-tabs { grid-template-columns: 1fr; }
  .sheet-wrap { padding: 10px; }
  .print-sheet { padding: 18px 14px; }
  .modal-box { padding: 16px; }
}

@media (max-width: 520px) {
  .form-grid-2 { grid-template-columns: 1fr; }
  .talon-fields { grid-template-columns: 1fr; gap: 10px; }
  .sig-seal-row { flex-direction: column; align-items: center; }
}

@media (max-width: 420px) {
  .mini-kpi-row { gap: 6px; }
  .mini-kpi { padding: 8px 5px; font-size: 10.5px; }
  .mini-kpi strong { font-size: 18px; }
}

@media print {
  .docs-grid { display: block; }
  .docs-grid.hide-on-batch-print { display: none !important; }
  .sheet-wrap { border: none; background: transparent; padding: 0; }
  .print-sheet { box-shadow: none; padding: 0; }
  .sig-seal-row { flex-direction: row; flex-wrap: nowrap; }
  .talon-fields { grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .batch-print-only { display: block !important; }
  .batch-page { page-break-after: always; break-after: page; }
  .batch-page:last-child { page-break-after: auto; break-after: auto; }
}
</style>
