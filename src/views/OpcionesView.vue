<script setup>
import { ref, reactive } from 'vue'
import { ShieldCheck, RotateCcw, Plus, Download, CheckCircle2 } from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const { state, resetDemo } = useSbcStore()

const toast = ref('')

const usuarios = ref([
  { id: 1, nombre: 'C. Elizabeth Judid Vásquez Pérez', usuario: 'sindica.sbc', rol: 'Administrador / Síndica', estado: 'Activo' },
  { id: 2, nombre: 'Secretaría Municipal (muestra)', usuario: 'secretaria.sbc', rol: 'Operador de actas', estado: 'Activo' },
  { id: 3, nombre: 'Auxiliar de captura (muestra)', usuario: 'auxiliar.sbc', rol: 'Solo padrón y pase de lista', estado: 'Activo' },
])

const configMuni = reactive({
  municipio: 'H. Ayuntamiento de San Baltazar Chichicápam',
  dependencia: 'Sindicatura Municipal',
  enlace: 'C. Elizabeth Judid Vásquez Pérez',
  periodo: '2026–2029',
})

const newUser = reactive({
  nombre: '',
  usuario: '',
  rol: 'Solo padrón y pase de lista',
})

function avisar(msg) {
  toast.value = msg
  setTimeout(() => (toast.value = ''), 2400)
}

function agregarUsuario() {
  if (!newUser.nombre.trim() || !newUser.usuario.trim()) return
  usuarios.value.push({
    id: Date.now(),
    nombre: newUser.nombre.trim(),
    usuario: newUser.usuario.trim(),
    rol: newUser.rol,
    estado: 'Activo',
  })
  newUser.nombre = ''
  newUser.usuario = ''
  avisar('Usuario de demostración agregado.')
}

function exportarJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'respaldo_demo_sigc_sbc.json'
  a.click()
  URL.revokeObjectURL(url)
  avisar('Respaldo JSON descargado.')
}

function handleReset() {
  resetDemo()
  avisar('Datos de demostración restablecidos al estado inicial.')
}
</script>

<template>
  <div>
    <div class="page-header">
      <div class="header-copy">
        <h1 class="page-title">Opciones y Usuarios</h1>
        <p class="page-subtitle">
          Configuración institucional, cuentas operativas y respaldo de datos de prueba
        </p>
      </div>
      <span class="badge badge-neutral badge-wrap header-badge">
        <ShieldCheck :size="13" /> Acceso interno (no cuenta en las 9 entidades fuertes)
      </span>
    </div>

    <div v-if="toast" class="toast-ok">
      <CheckCircle2 :size="16" /> {{ toast }}
    </div>

    <div class="opt-grid">
      <section class="card">
        <h2 class="card-title">Usuarios operativos del sistema</h2>
        <div class="table-wrap mt-12">
          <table class="data-table users-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in usuarios" :key="u.id">
                <td><strong>{{ u.nombre }}</strong></td>
                <td class="nowrap-cell">{{ u.usuario }}</td>
                <td><span class="badge badge-primary badge-wrap">{{ u.rol }}</span></td>
                <td><span class="badge badge-success">{{ u.estado }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="add-user-row mt-14">
          <input v-model="newUser.nombre" type="text" class="form-control" placeholder="Nombre del operador" />
          <input v-model="newUser.usuario" type="text" class="form-control" placeholder="Usuario" />
          <select v-model="newUser.rol" class="form-control">
            <option>Solo padrón y pase de lista</option>
            <option>Operador de actas</option>
            <option>Administrador / Síndica</option>
          </select>
          <button type="button" class="btn btn-soft add-btn" @click="agregarUsuario">
            <Plus :size="15" /> Agregar
          </button>
        </div>
      </section>

      <div class="col-stack">
        <section class="card">
          <h2 class="card-title">Datos para encabezados e impresión</h2>
          <div class="mt-12">
            <label class="form-label">Municipio</label>
            <input v-model="configMuni.municipio" type="text" class="form-control" />
          </div>
          <div class="mt-12">
            <label class="form-label">Dependencia</label>
            <input v-model="configMuni.dependencia" type="text" class="form-control" />
          </div>
          <div class="mt-12">
            <label class="form-label">Enlace municipal</label>
            <input v-model="configMuni.enlace" type="text" class="form-control" />
          </div>
          <div class="mt-12">
            <label class="form-label">Periodo</label>
            <input v-model="configMuni.periodo" type="text" class="form-control" />
          </div>
          <button type="button" class="btn btn-primary mt-14 save-btn" @click="avisar('Configuración guardada para la sesión.')">
            Guardar encabezado
          </button>
        </section>

        <section class="card">
          <h2 class="card-title">Respaldo y demo local</h2>
          <p class="hint">
            Todos los cambios se guardan únicamente en el navegador (`localStorage`). No hay backend ni datos reales conectados.
          </p>
          <div class="btn-stack">
            <button type="button" class="btn btn-secondary" @click="exportarJson">
              <Download :size="15" /> Descargar respaldo JSON
            </button>
            <button type="button" class="btn btn-soft" @click="handleReset">
              <RotateCcw :size="15" /> Restablecer datos demo
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-copy {
  min-width: 0;
}

.badge-wrap {
  white-space: normal;
  line-height: 1.35;
  text-align: left;
  max-width: 100%;
}

.header-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
}
.header-badge :deep(svg) { flex-shrink: 0; }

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

.opt-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(280px, 1fr);
  gap: 18px;
  align-items: start;
}
.opt-grid > *,
.col-stack,
.col-stack > * {
  min-width: 0;
}
.col-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.form-control {
  max-width: 100%;
  min-width: 0;
}

.card-title { margin: 0; font-size: 15.5px; font-weight: 700; }

.table-wrap {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.nowrap-cell { white-space: nowrap; }

.add-user-row {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.9fr) minmax(0, 1.1fr) auto;
  gap: 8px;
}
.add-btn {
  justify-content: center;
}

.hint {
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.45;
  overflow-wrap: break-word;
  margin: 8px 0 12px;
}
.btn-stack { display: flex; flex-direction: column; gap: 8px; }
.mt-12 { margin-top: 12px; }
.mt-14 { margin-top: 14px; }

@media (max-width: 1400px) {
  .add-user-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .add-btn {
    width: 100%;
  }
}

@media (max-width: 1080px) {
  .opt-grid { grid-template-columns: 1fr; }
  .col-stack {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    align-items: start;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
}

@media (max-width: 720px) {
  .col-stack {
    display: flex;
    flex-direction: column;
  }
}

@media (max-width: 640px) {
  .users-table { min-width: 520px; }
  .save-btn,
  .btn-stack .btn,
  .add-btn {
    width: 100%;
    justify-content: center;
    min-height: 42px;
  }
}

@media (max-width: 560px) {
  .add-user-row { grid-template-columns: 1fr; }
}
</style>
