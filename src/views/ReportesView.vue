<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { FileSpreadsheet, Printer, ArrowRight } from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const { state, fullName, formatCurrency } = useSbcStore()

const MESES_MAP = {
  ene: '01',
  feb: '02',
  mar: '03',
  abr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  ago: '08',
  sep: '09',
  sept: '09',
  oct: '10',
  nov: '11',
  dic: '12',
}

const filtroCiudadano = ref('Todos')
const filtroArea = ref('Todas')
const filtroTipo = ref('Todos')
const filtroFechaDesde = ref('')
const filtroFechaHasta = ref('')

function parseFechaToISO(fechaStr) {
  const raw = String(fechaStr || '').trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const match = raw.match(/^(\d{1,2})\s+([a-záéíóú]+)\.?\s+(\d{4})$/i)
  if (!match) return ''
  const [, d, mesRaw, y] = match
  const m = MESES_MAP[mesRaw.toLowerCase()]
  if (!m) return ''
  return `${y}-${m}-${String(d).padStart(2, '0')}`
}

function enRangoFecha(fechaStr) {
  if (!filtroFechaDesde.value && !filtroFechaHasta.value) return true
  const iso = parseFechaToISO(fechaStr)
  if (!iso) return false
  if (filtroFechaDesde.value && iso < filtroFechaDesde.value) return false
  if (filtroFechaHasta.value && iso > filtroFechaHasta.value) return false
  return true
}

const hasDateFilter = computed(
  () => Boolean(filtroFechaDesde.value || filtroFechaHasta.value)
)

const rangoInvalido = computed(
  () =>
    Boolean(filtroFechaDesde.value && filtroFechaHasta.value) &&
    filtroFechaDesde.value > filtroFechaHasta.value
)

const isFiltered = computed(
  () =>
    filtroCiudadano.value !== 'Todos' ||
    filtroArea.value !== 'Todas' ||
    filtroTipo.value !== 'Todos' ||
    hasDateFilter.value
)

const filasFiltradas = computed(() => {
  const tipo = filtroTipo.value
  const usaFechas = hasDateFilter.value

  return state.citizens
    .filter((c) => {
      if (filtroCiudadano.value !== 'Todos' && c.id !== filtroCiudadano.value) return false
      if (filtroArea.value !== 'Todas') {
        const areas = c.cargos.map((cg) => cg.area)
        if (filtroArea.value === 'Escuela (por confirmar)') {
          if (!areas.some((a) => a.startsWith('Escuela'))) return false
        } else if (!areas.includes(filtroArea.value)) {
          return false
        }
      }
      return true
    })
    .map((c) => {
      const asambleasEnRango = (c.asistenciasRecientes || []).filter(
        (a) => a.tipo === 'Asamblea' && enRangoFecha(a.fecha)
      )
      const tequiosEnRango = (c.asistenciasRecientes || []).filter(
        (a) => a.tipo === 'Tequio' && enRangoFecha(a.fecha)
      )
      const coopsEnRango = (c.cooperaciones || []).filter((x) => enRangoFecha(x.fecha))
      const apoyosEnRango = (c.apoyos || []).filter((a) => enRangoFecha(a.fecha))

      const incluirAsambleas = tipo === 'Todos' || tipo === 'Asambleas'
      const incluirTequios = tipo === 'Todos' || tipo === 'Tequios'
      const incluirFestividades = tipo === 'Todos' || tipo === 'Festividades'

      let asPct = null
      if (incluirAsambleas) {
        if (usaFechas) {
          if (asambleasEnRango.length) {
            const presentes = asambleasEnRango.filter((a) => a.estado === 'Presente').length
            asPct = Math.round((presentes / asambleasEnRango.length) * 100)
          }
        } else if (c.asistenciaResumen2026.asambleasTotal) {
          asPct = Math.round(
            (c.asistenciaResumen2026.asambleasAsistidas / c.asistenciaResumen2026.asambleasTotal) * 100
          )
        }
      }

      let teqPct = null
      if (incluirTequios) {
        if (usaFechas) {
          if (tequiosEnRango.length) {
            const presentes = tequiosEnRango.filter((a) => a.estado === 'Presente').length
            teqPct = Math.round((presentes / tequiosEnRango.length) * 100)
          }
        } else if (c.asistenciaResumen2026.tequiosTotal) {
          teqPct = Math.round(
            (c.asistenciaResumen2026.tequiosAsistidos / c.asistenciaResumen2026.tequiosTotal) * 100
          )
        }
      }

      const efectivo = incluirFestividades
        ? coopsEnRango.reduce((acc, x) => acc + (Number(x.monto) || 0), 0)
        : 0
      const efectivoCount = incluirFestividades ? coopsEnRango.length : 0
      const apoyosCount = incluirFestividades ? apoyosEnRango.length : 0

      const tieneActividad =
        (incluirAsambleas && (usaFechas ? asambleasEnRango.length > 0 : asPct !== null)) ||
        (incluirTequios && (usaFechas ? tequiosEnRango.length > 0 : teqPct !== null)) ||
        (incluirFestividades && (coopsEnRango.length > 0 || apoyosEnRango.length > 0))

      const cargosTexto = c.cargos.length
        ? c.cargos.map((cg) => cg.nombre).join(', ')
        : 'Sin cargos'

      return {
        ...c,
        fullName: fullName(c),
        asPct,
        teqPct,
        efectivo,
        efectivoCount,
        apoyosCount,
        cargosTexto,
        tieneActividad,
      }
    })
    .filter((row) => {
      if (usaFechas || tipo !== 'Todos') return row.tieneActividad
      return true
    })
})

const kpiAsambleas = computed(() => {
  if (!isFiltered.value) return state.reportesKpiBase.asistenciaAsambleasPct
  const validos = filasFiltradas.value.filter((r) => r.asPct !== null)
  if (!validos.length) return null
  return Math.round(validos.reduce((a, b) => a + b.asPct, 0) / validos.length)
})

const kpiTequios = computed(() => {
  if (!isFiltered.value) return state.reportesKpiBase.asistenciaTequiosPct
  const validos = filasFiltradas.value.filter((r) => r.teqPct !== null)
  if (!validos.length) return null
  return Math.round(validos.reduce((a, b) => a + b.teqPct, 0) / validos.length)
})

const kpiEfectivo = computed(() => {
  if (!isFiltered.value) return state.reportesKpiBase.efectivoTotal
  return filasFiltradas.value.reduce((a, b) => a + b.efectivo, 0)
})

const kpiApoyos = computed(() => {
  if (!isFiltered.value) return state.reportesKpiBase.apoyosRegistros
  return filasFiltradas.value.reduce((a, b) => a + b.apoyosCount, 0)
})

const donutEfectivoCount = computed(() => {
  if (!isFiltered.value) return state.reportesKpiBase.efectivoRegistros
  return filasFiltradas.value.reduce((a, b) => a + b.efectivoCount, 0)
})

const donutApoyosCount = computed(() => {
  if (!isFiltered.value) return state.reportesKpiBase.apoyosRegistros
  return filasFiltradas.value.reduce((a, b) => a + b.apoyosCount, 0)
})

const donutTotal = computed(() => donutEfectivoCount.value + donutApoyosCount.value)

const efectivoPct = computed(() => {
  if (!donutTotal.value) return 0
  return Math.round((donutEfectivoCount.value / donutTotal.value) * 100)
})

const donaStyle = computed(() => {
  if (!donutTotal.value) {
    return { background: '#EDF0F2' }
  }
  return {
    background: `conic-gradient(#1B4D3E 0% ${efectivoPct.value}%, #8FB3A7 ${efectivoPct.value}% 100%)`,
  }
})

function limpiarFiltros() {
  filtroCiudadano.value = 'Todos'
  filtroArea.value = 'Todas'
  filtroTipo.value = 'Todos'
  filtroFechaDesde.value = ''
  filtroFechaHasta.value = ''
}

function exportarCsv() {
  const headers = ['ID', 'Nombre', 'Cargos previos', 'Asist. Asambleas (%)', 'Asist. Tequios (%)', 'Cooperaciones efectivo (MXN)', 'Apoyos especie/trabajo']
  const rows = filasFiltradas.value.map((r) => [
    r.id,
    `"${r.fullName}"`,
    `"${r.cargosTexto}"`,
    r.asPct === null ? '' : r.asPct,
    r.teqPct === null ? '' : r.teqPct,
    r.efectivo,
    r.apoyosCount,
  ])
  const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'reporte_sigc_chichicapam.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function imprimir() {
  window.print()
}
</script>

<template>
  <div>
    <div class="page-header no-print">
      <div>
        <h1 class="page-title">Reportes y Estadísticas</h1>
        <p class="page-subtitle">
          Consulta la asistencia y las aportaciones de la comunidad.
        </p>
      </div>
      <div class="header-actions">
        <button type="button" class="btn btn-secondary" @click="exportarCsv">
          <FileSpreadsheet :size="15" />
          Exportar Excel (CSV)
        </button>
        <button type="button" class="btn btn-primary" @click="imprimir">
          <Printer :size="15" />
          Exportar PDF
        </button>
      </div>
    </div>

    <!-- Filtros -->
    <section class="card filter-card no-print">
      <div class="filters-grid">
        <div>
          <label class="form-label">Ciudadano</label>
          <select v-model="filtroCiudadano" class="form-control">
            <option value="Todos">Todos</option>
            <option v-for="c in state.citizens" :key="c.id" :value="c.id">
              {{ fullName(c) }} ({{ c.id }})
            </option>
          </select>
        </div>
        <div>
          <label class="form-label">Área u origen</label>
          <select v-model="filtroArea" class="form-control">
            <option value="Todas">Todas</option>
            <option value="Ayuntamiento">Ayuntamiento</option>
            <option value="Iglesia">Iglesia</option>
            <option value="Escuela (por confirmar)">Escuela (por confirmar)</option>
          </select>
        </div>
        <div>
          <label class="form-label">Tipo de evento</label>
          <select v-model="filtroTipo" class="form-control">
            <option value="Todos">Todos</option>
            <option value="Asambleas">Asambleas</option>
            <option value="Tequios">Tequios</option>
            <option value="Festividades">Festividades</option>
          </select>
        </div>
        <div>
          <label class="form-label">Desde</label>
          <input v-model="filtroFechaDesde" type="date" class="form-control" />
        </div>
        <div>
          <label class="form-label">Hasta</label>
          <input v-model="filtroFechaHasta" type="date" class="form-control" />
        </div>
        <div class="filter-btns">
          <button type="button" class="btn btn-secondary" @click="limpiarFiltros">Limpiar</button>
        </div>
      </div>
      <p v-if="rangoInvalido" class="range-warning">
        La fecha "Desde" es posterior a "Hasta". Ajusta el rango para mostrar registros.
      </p>
    </section>

    <!-- KPIs -->
    <div class="kpi-grid-4">
      <div class="card kpi-card">
        <div class="kpi-label">Asistencia a asambleas</div>
        <div class="kpi-val">{{ kpiAsambleas === null ? '—' : `${kpiAsambleas}%` }}</div>
        <div class="kpi-note">{{ isFiltered ? 'Promedio filtrado 2026' : 'Acumulado global (muestra)' }}</div>
      </div>
      <div class="card kpi-card">
        <div class="kpi-label">Asistencia a tequios</div>
        <div class="kpi-val">{{ kpiTequios === null ? '—' : `${kpiTequios}%` }}</div>
        <div class="kpi-note">{{ isFiltered ? 'Promedio filtrado 2026' : 'Acumulado global (muestra)' }}</div>
      </div>
      <div class="card kpi-card">
        <div class="kpi-label">Cooperaciones en efectivo</div>
        <div class="kpi-val">{{ formatCurrency(kpiEfectivo) }}</div>
        <div class="kpi-note">{{ isFiltered ? 'Suma filtrada 2026' : 'Acumulado global (muestra)' }}</div>
      </div>
      <div class="card kpi-card">
        <div class="kpi-label">Apoyos en especie/trabajo</div>
        <div class="kpi-val">{{ kpiApoyos }}</div>
        <div class="kpi-note">{{ isFiltered ? 'Registros filtrados 2026' : 'Acumulado global (muestra)' }}</div>
      </div>
    </div>

    <!-- Gráficas -->
    <div class="charts-grid">
      <section class="card">
        <div class="chart-head">
          <h2 class="card-title">Asistencia por mes (Jul–Dic)</h2>
          <div class="legend">
            <span v-if="filtroTipo === 'Todos' || filtroTipo === 'Asambleas'"><i class="dot dark" /> Asambleas</span>
            <span v-if="filtroTipo === 'Todos' || filtroTipo === 'Tequios'"><i class="dot light" /> Tequios</span>
          </div>
        </div>

        <div v-if="filtroTipo === 'Festividades'" class="chart-empty">
          La gráfica mensual aplica a asambleas y tequios. Para cooperaciones y apoyos revisa la dona o la tabla inferior.
        </div>
        <div v-else class="bar-chart">
          <div class="y-axis">
            <span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span>
          </div>
          <div class="bars-area">
            <div v-for="item in state.asistenciaMensual" :key="item.mes" class="month-group">
              <div class="bars-pair">
                <div
                  v-if="filtroTipo === 'Todos' || filtroTipo === 'Asambleas'"
                  class="bar dark"
                  :style="{ height: `${item.asambleas}%` }"
                  :title="`Asambleas ${item.mes}: ${item.asambleas}%`"
                />
                <div
                  v-if="filtroTipo === 'Todos' || filtroTipo === 'Tequios'"
                  class="bar light"
                  :style="{ height: `${item.tequios}%` }"
                  :title="`Tequios ${item.mes}: ${item.tequios}%`"
                />
              </div>
              <span class="month-label">{{ item.mes }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <h2 class="card-title" style="margin-bottom: 16px;">Aportaciones: Efectivo vs. Especie y trabajo</h2>
        <div class="donut-wrap">
          <div class="donut" :style="donaStyle">
            <div class="donut-hole">
              <strong>{{ donutTotal }}</strong>
              <span>aportaciones</span>
            </div>
          </div>
          <div class="donut-legend">
            <div class="dl-item">
              <i class="dot dark" />
              <div>
                <strong>Efectivo ({{ efectivoPct }}%)</strong>
                <span>{{ donutEfectivoCount }} registros · {{ formatCurrency(kpiEfectivo) }}</span>
              </div>
            </div>
            <div class="dl-item">
              <i class="dot light" />
              <div>
                <strong>Especie y trabajo ({{ donutTotal ? 100 - efectivoPct : 0 }}%)</strong>
                <span>{{ donutApoyosCount }} registros</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Tabla -->
    <section class="card mt-18">
      <div class="chart-head">
        <h2 class="card-title">Resumen filtrado por ciudadano (2026)</h2>
        <span class="badge" :class="isFiltered ? 'badge-primary' : 'badge-neutral'">
          {{ isFiltered ? 'Vista filtrada · ' : '' }}{{ filasFiltradas.length }} ciudadano{{ filasFiltradas.length === 1 ? '' : 's' }}
        </span>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Cargos previos</th>
              <th>Asist. Asambleas</th>
              <th>Asist. Tequios</th>
              <th>Cooperaciones efectivo</th>
              <th>Apoyos especie/trabajo</th>
              <th class="no-print">Acción</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in filasFiltradas" :key="r.id">
              <td><strong>{{ r.id }}</strong></td>
              <td>{{ r.fullName }}</td>
              <td class="muted">{{ r.cargosTexto }}</td>
              <td>
                <span class="badge" :class="r.asPct === null ? 'badge-neutral' : 'badge-success'">
                  {{ r.asPct === null ? '—' : `${r.asPct}%` }}
                </span>
              </td>
              <td>
                <span class="badge" :class="r.teqPct === null ? 'badge-neutral' : 'badge-primary'">
                  {{ r.teqPct === null ? '—' : `${r.teqPct}%` }}
                </span>
              </td>
              <td><strong>{{ formatCurrency(r.efectivo) }}</strong></td>
              <td>{{ r.apoyosCount }}</td>
              <td class="no-print">
                <button type="button" class="link-btn" @click="router.push(`/ciudadanos/${r.id}`)">
                  Ver expediente
                  <ArrowRight :size="14" />
                </button>
              </td>
            </tr>
            <tr v-if="!filasFiltradas.length">
              <td colspan="8" class="empty-cell">No hay registros para los filtros seleccionados.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.filter-card { margin-bottom: 16px; }
.filters-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr)) auto;
  gap: 10px;
  align-items: end;
}
.filter-btns { display: flex; gap: 8px; }
.range-warning {
  margin: 10px 0 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--danger-text);
}

.kpi-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}
.kpi-card { padding: 16px 18px; }
.kpi-label { font-size: 12px; font-weight: 600; color: var(--text-secondary); }
.kpi-val { font-size: 28px; font-weight: 800; margin: 4px 0 2px; color: var(--primary); }
.kpi-note { font-size: 11.5px; color: var(--text-muted); }

.charts-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 1fr);
  gap: 16px;
}

.chart-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }

.chart-empty {
  height: 210px;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 20px;
  border-radius: var(--radius-sm);
  background: var(--bg-app);
  color: var(--text-muted);
  font-size: 13px;
}

.legend { display: flex; gap: 12px; font-size: 12px; color: var(--text-secondary); }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.dot { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
.dot.dark { background: #1B4D3E; }
.dot.light { background: #8FB3A7; }

.bar-chart {
  display: flex;
  gap: 10px;
  height: 210px;
  padding-top: 8px;
}
.y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-muted);
  padding-bottom: 22px;
}
.bars-area {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 10px;
  align-items: end;
  border-bottom: 1px solid var(--border);
  padding-bottom: 0;
  position: relative;
}
.month-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
}
.bars-pair {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 168px;
  width: 100%;
  justify-content: center;
}
.bar {
  width: 16px;
  border-radius: 5px 5px 0 0;
  transition: height 0.25s ease;
}
.bar.dark { background: #1B4D3E; }
.bar.light { background: #8FB3A7; }
.month-label {
  font-size: 11.5px;
  color: var(--text-secondary);
  padding-top: 6px;
}

.donut-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
  padding: 12px 0;
}
.donut {
  width: 158px;
  height: 158px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.donut-hole {
  width: 102px;
  height: 102px;
  border-radius: 50%;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.donut-hole strong { font-size: 26px; line-height: 1.1; }
.donut-hole span { font-size: 11px; color: var(--text-muted); }
.donut-legend { display: flex; flex-direction: column; gap: 14px; }
.dl-item { display: flex; align-items: flex-start; gap: 10px; }
.dl-item .dot { margin-top: 5px; flex-shrink: 0; }
.dl-item div { display: flex; flex-direction: column; font-size: 13px; }
.dl-item span { font-size: 12px; color: var(--text-muted); }

.mt-18 { margin-top: 18px; }
.muted { color: var(--text-secondary); }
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
.empty-cell { text-align: center; color: var(--text-muted); padding: 20px !important; }

@media (max-width: 1100px) {
  .filters-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kpi-grid-4, .charts-grid { grid-template-columns: 1fr; }
}
</style>
