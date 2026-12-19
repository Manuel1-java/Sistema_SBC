<script setup>
import { ref, computed } from 'vue'
import {
  Landmark,
  Printer,
  LayoutGrid,
  User,
  ShieldCheck,
  X,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const { state, getCitizenById, fullName } = useSbcStore()

const showBatch = ref(false)

const cfg = state.credencialConfig

const citizen = computed(
  () => getCitizenById(cfg.selectedCitizenId) || state.citizens[0]
)

const domicilioPrincipal = computed(() => {
  const d = citizen.value?.domicilios?.[0]
  if (!d) return 'Sin domicilio registrado'
  return `${d.calle}, ${d.barrio}`
})

const ocultosResumen = computed(() => {
  const ocultos = []
  if (!cfg.mostrarFoto) ocultos.push('la fotografía')
  if (!cfg.mostrarCurp) ocultos.push('la CURP')
  if (!cfg.mostrarDomicilio) ocultos.push('el domicilio')
  if (!ocultos.length) return 'Todos los campos personales están visibles en la vista previa.'
  if (ocultos.length === 1) return `${ocultos[0]} no se imprimirá.`
  const last = ocultos.pop()
  return `${ocultos.join(', ')} y ${last} no se imprimirán.`
})

function buildQrCells(seedText) {
  const size = 21
  const grid = Array.from({ length: size }, () => Array(size).fill(false))

  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4
        grid[r0 + r][c0 + c] = border || center
      }
    }
  }
  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  let hash = 2166136261
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTL = r < 8 && c < 8
      const inTR = r < 8 && c >= size - 8
      const inBL = r >= size - 8 && c < 8
      if (inTL || inTR || inBL) continue
      hash ^= r * 31 + c * 17
      hash = Math.imul(hash, 16777619)
      grid[r][c] = (hash >>> 0) % 2 === 0
    }
  }

  const cells = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c]) cells.push({ x: c, y: r })
    }
  }
  return cells
}

function buildBarcodeBars(seedText) {
  const bars = []
  let x = 2
  const addBar = (w, draw) => {
    if (draw) bars.push({ x, w })
    x += w
  }
  addBar(2, true); addBar(1, false); addBar(2, true); addBar(2, false)
  for (let i = 0; i < seedText.length; i++) {
    const code = seedText.charCodeAt(i)
    for (let bit = 0; bit < 5; bit++) {
      const on = ((code >> bit) & 1) === 1
      addBar(on ? 2.5 : 1.3, bit % 2 === 0)
      addBar(1.1, bit % 2 === 1)
    }
  }
  addBar(2, true); addBar(1, false); addBar(2, true)
  return { bars, width: x + 2 }
}

const qrCells = computed(() => buildQrCells(citizen.value?.id || 'SBC-0139'))
const barcodeData = computed(() => buildBarcodeBars(citizen.value?.id || 'SBC-0139'))

function imprimir() {
  window.print()
}
</script>

<template>
  <div>
    <div class="page-header no-print">
      <div>
        <h1 class="page-title">Propuesta y Emisión de Credencial</h1>
        <p class="page-subtitle">
          Vista previa lista para validar datos visibles y privacidad con la autoridad
        </p>
      </div>
    </div>

    <div class="cred-grid">
      <!-- Vista previa -->
      <section class="preview-stage">
        <div class="stage-meta no-print">
          <span>Vista previa de diseño</span>
          <span class="badge badge-neutral badge-wrap">Referencia estándar ID-1 · 85.60 × 53.98 mm</span>
        </div>

        <div class="cards-stack">
          <!-- Frente -->
          <div class="card-slot">
            <div class="face-label no-print">01 · Frente</div>
            <div class="id-card">
              <div class="id-front-header">
                <div class="id-crest"><Landmark :size="18" /></div>
                <div>
                  <div class="id-muni">H. AYUNTAMIENTO DE SAN BALTAZAR CHICHICÁPAM</div>
                  <div class="id-sub">CREDENCIAL CIUDADANA</div>
                </div>
              </div>

              <div class="id-front-body">
                <div v-if="cfg.mostrarFoto" class="id-photo">
                  <User :size="30" />
                  <span>Foto</span>
                </div>

                <div class="id-fields">
                  <div class="id-field-label">NOMBRE DEL CIUDADANO</div>
                  <div class="id-citizen-name">{{ fullName(citizen).toUpperCase() }}</div>
                  <div class="id-status-line">
                    Ciudadano {{ citizen.estado }} · Mayor de 18 años
                  </div>

                  <div v-if="cfg.mostrarCurp" class="id-extra">
                    <span>CURP (muestra):</span> {{ citizen.curpDemo }}
                  </div>
                  <div v-if="cfg.mostrarDomicilio" class="id-extra">
                    <span>Domicilio:</span> {{ domicilioPrincipal }}
                  </div>

                  <div class="id-bottom-meta">
                    <div>
                      <div class="id-field-label">ID / NO. DE RESPALDO</div>
                      <div class="id-mono">{{ citizen.id }}</div>
                    </div>
                    <div>
                      <div class="id-field-label">VIGENCIA</div>
                      <div class="id-mono">{{ citizen.vigencia }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Reverso -->
          <div class="card-slot">
            <div class="face-label no-print">02 · Reverso</div>
            <div class="id-card">
              <div class="id-back-header">
                <span>CREDENCIAL CIUDADANA</span>
                <span>CONTROL INTERNO</span>
              </div>

              <div class="id-back-body">
                <div v-if="cfg.mostrarQr" class="qr-wrap" title="QR visual de demostración">
                  <svg viewBox="0 0 21 21" class="qr-svg" shape-rendering="crispEdges">
                    <rect width="21" height="21" fill="#FFFFFF" />
                    <rect
                      v-for="(cell, idx) in qrCells"
                      :key="idx"
                      :x="cell.x"
                      :y="cell.y"
                      width="1"
                      height="1"
                      fill="#1F2933"
                    />
                  </svg>
                </div>

                <div v-if="cfg.mostrarBarras" class="barcode-wrap">
                  <svg
                    :viewBox="`0 0 ${barcodeData.width} 36`"
                    class="barcode-svg"
                    preserveAspectRatio="none"
                  >
                    <rect
                      v-for="(b, idx) in barcodeData.bars"
                      :key="idx"
                      :x="b.x"
                      y="2"
                      :width="b.w"
                      height="32"
                      fill="#1F2933"
                    />
                  </svg>
                  <div class="barcode-text">{{ citizen.id }}</div>
                </div>

                <div class="id-back-footer">
                  <div class="sig-area">
                    <div class="sig-line" />
                    <span>Síndica Municipal</span>
                  </div>
                  <p class="id-disclaimer">
                    Documento de control interno para asambleas y tequios. En caso de extravío reportar al municipio.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p class="qr-note no-print">
          * El QR y el código de barras mostrados son gráficos de demostración generados sin conexión.
        </p>
      </section>

      <!-- Panel de privacidad -->
      <aside class="card no-print">
        <div class="panel-head">
          <ShieldCheck :size="18" class="panel-icon" />
          <div>
            <h2 class="card-title">Configuración de privacidad</h2>
            <p class="card-hint">Define qué campos irán impresos</p>
          </div>
        </div>

        <div class="toggle-list">
          <label class="toggle-row">
            <span>Mostrar fotografía</span>
            <input v-model="cfg.mostrarFoto" type="checkbox" class="switch-input" />
          </label>
          <label class="toggle-row">
            <span>Mostrar CURP</span>
            <input v-model="cfg.mostrarCurp" type="checkbox" class="switch-input" />
          </label>
          <label class="toggle-row">
            <span>Mostrar domicilio</span>
            <input v-model="cfg.mostrarDomicilio" type="checkbox" class="switch-input" />
          </label>
          <label class="toggle-row">
            <span>Mostrar código QR</span>
            <input v-model="cfg.mostrarQr" type="checkbox" class="switch-input" />
          </label>
          <label class="toggle-row">
            <span>Mostrar código de barras y número de respaldo</span>
            <input v-model="cfg.mostrarBarras" type="checkbox" class="switch-input" />
          </label>
        </div>

        <div class="privacy-summary">
          {{ ocultosResumen }}
        </div>

        <div class="mt-16">
          <label class="form-label">Ciudadano para previsualizar</label>
          <select v-model="cfg.selectedCitizenId" class="form-control">
            <option v-for="c in state.citizens" :key="c.id" :value="c.id">
              {{ fullName(c) }} · {{ c.id }}
            </option>
          </select>
        </div>

        <div class="panel-actions">
          <button type="button" class="btn btn-primary full-btn" @click="imprimir">
            <Printer :size="15" />
            Generar PDF para impresión
          </button>
          <button type="button" class="btn btn-secondary full-btn" @click="showBatch = true">
            <LayoutGrid :size="15" />
            Vista de lote ({{ state.citizens.length }})
          </button>
        </div>
      </aside>
    </div>

    <!-- Modal Vista de lote -->
    <div v-if="showBatch" class="modal-overlay no-print" @click.self="showBatch = false">
      <div class="modal-box">
        <div class="modal-head">
          <h3 class="card-title">Vista previa de lote para impresión</h3>
          <button type="button" class="icon-btn" @click="showBatch = false"><X :size="18" /></button>
        </div>
        <div class="batch-grid">
          <div v-for="c in state.citizens" :key="c.id" class="mini-cred">
            <div class="mini-cred-top">SAN BALTAZAR CHICHICÁPAM</div>
            <div class="mini-cred-body">
              <strong>{{ fullName(c) }}</strong>
              <span>{{ c.id }} · Vig. {{ c.vigencia }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cred-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(300px, 1fr);
  gap: 18px;
  align-items: start;
}

.preview-stage,
aside.card {
  min-width: 0;
}

.preview-stage {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 20px;
}

.stage-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-secondary);
}

.badge-wrap {
  white-space: normal;
  line-height: 1.3;
  text-align: left;
  max-width: 100%;
}

.cards-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.card-slot {
  width: 100%;
  max-width: 428px;
  min-width: 0;
}

.face-label {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 6px;
}

.id-card {
  width: 100%;
  max-width: 428px;
  min-height: 270px;
  background: #FFFFFF;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid #CFD8D3;
  box-shadow: var(--shadow-sheet);
  display: flex;
  flex-direction: column;
}

.id-front-header {
  background: var(--primary);
  color: #FFFFFF;
  padding: 13px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.id-crest {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.id-muni {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  overflow-wrap: break-word;
}

.id-sub {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.06em;
  opacity: 0.92;
}

.id-front-body {
  flex: 1;
  padding: 18px 18px 16px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.id-photo {
  width: 82px;
  height: 102px;
  border-radius: 8px;
  border: 1px dashed #B9C7C0;
  background: #F4F6F5;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 11px;
  flex-shrink: 0;
}

.id-fields {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.id-field-label {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.id-citizen-name {
  font-size: 16.5px;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1.2;
  overflow-wrap: break-word;
}

.id-status-line {
  font-size: 12px;
  color: var(--primary);
  font-weight: 600;
  margin-bottom: 6px;
}

.id-extra {
  font-size: 11px;
  color: var(--text-secondary);
  overflow-wrap: anywhere;
}

.id-extra span {
  font-weight: 700;
  color: var(--text-main);
}

.id-bottom-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  margin-top: auto;
  padding-top: 16px;
}

.id-mono {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: 0.02em;
}

.id-back-header {
  background: var(--primary);
  color: #FFFFFF;
  padding: 9px 16px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  justify-content: space-between;
}

.id-back-body {
  flex: 1;
  padding: 16px 18px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.qr-wrap {
  padding: 6px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: #FFFFFF;
}

.qr-svg {
  width: 82px;
  height: 82px;
  display: block;
}

.barcode-wrap {
  width: 100%;
  max-width: 100%;
  text-align: center;
}

.barcode-svg {
  width: 100%;
  max-width: 190px;
  height: 30px;
  display: block;
  margin: 0 auto;
}

.barcode-text {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  margin-top: 2px;
}

.id-back-footer {
  width: 100%;
  margin-top: auto;
  text-align: center;
}

.sig-area {
  width: 100%;
  max-width: 170px;
  margin: 4px auto 6px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--text-main);
}

.sig-line {
  border-top: 1px solid var(--text-main);
  margin-bottom: 3px;
}

.id-disclaimer {
  margin: 0;
  font-size: 9.5px;
  color: var(--text-muted);
  line-height: 1.35;
}

.qr-note {
  margin: 14px 0 0;
  text-align: center;
  font-size: 11.5px;
  color: var(--text-muted);
}

.panel-head {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 14px;
}

.panel-icon { color: var(--primary); margin-top: 2px; flex-shrink: 0; }
.card-title { margin: 0; font-size: 16px; font-weight: 700; }
.card-hint { margin: 2px 0 0; font-size: 12px; color: var(--text-muted); }

.toggle-list {
  display: flex;
  flex-direction: column;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid #EDF1EF;
  font-size: 13px;
  cursor: pointer;
}

.toggle-row span {
  min-width: 0;
  overflow-wrap: break-word;
}

.toggle-row:last-child { border-bottom: none; }

.switch-input {
  appearance: none;
  width: 40px;
  height: 22px;
  border-radius: var(--radius-pill);
  background: #CBD5D0;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease;
}

.switch-input::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #FFFFFF;
  transition: transform 0.15s ease;
}

.switch-input:checked { background: var(--primary); }
.switch-input:checked::after { transform: translateX(18px); }

.privacy-summary {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 12px;
  font-weight: 600;
}

.mt-16 { margin-top: 16px; }
.panel-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
}

.full-btn { width: 100%; min-height: 42px; }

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
  max-width: 720px;
  padding: 20px;
  max-height: 85vh;
  max-height: 90dvh;
  overflow-y: auto;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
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

.batch-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.mini-cred {
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
}

.mini-cred-top {
  background: var(--primary);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 700;
  padding: 6px 10px;
}

.mini-cred-body {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.mini-cred-body span { color: var(--text-muted); font-size: 11px; }

@media (max-width: 1120px) {
  .cred-grid { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .preview-stage { padding: 14px 12px; }
  .modal-box { padding: 16px; }
}

@media (max-width: 600px) {
  .batch-grid { grid-template-columns: 1fr; }
}

@media (max-width: 520px) {
  .id-card {
    min-height: 0;
    border-radius: 12px;
  }
  .id-front-header {
    padding: 10px 12px;
    gap: 9px;
  }
  .id-crest {
    width: 30px;
    height: 30px;
  }
  .id-muni {
    font-size: 9.5px;
    line-height: 1.25;
  }
  .id-sub {
    font-size: 10.5px;
  }
  .id-front-body {
    padding: 14px 12px;
    gap: 11px;
  }
  .id-photo {
    width: 62px;
    height: 78px;
  }
  .id-citizen-name {
    font-size: 14px;
  }
  .id-status-line {
    font-size: 11px;
    margin-bottom: 4px;
  }
  .id-extra {
    font-size: 10.5px;
  }
  .id-bottom-meta {
    padding-top: 10px;
    gap: 10px 16px;
  }
  .id-mono {
    font-size: 12.5px;
  }
  .id-back-header {
    padding: 8px 12px;
    font-size: 9.5px;
  }
  .id-back-body {
    padding: 14px 12px;
  }
  .qr-svg {
    width: 74px;
    height: 74px;
  }
}

@media print {
  .cred-grid { display: block; }
  .preview-stage { border: none; background: transparent; padding: 0; }
  .card-slot { width: 428px; max-width: none; }
  .id-card { width: 428px; min-height: 270px; box-shadow: none; margin-bottom: 20px; break-inside: avoid; }
}
</style>
