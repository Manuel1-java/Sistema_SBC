<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  UserPlus,
  QrCode,
  CalendarPlus,
  Wallet,
  ArrowRight,
  CalendarClock,
  ScanLine,
  CalendarDays,
  ChevronRight,
  Calendar,
} from 'lucide-vue-next'
import { useSbcStore } from '../stores/sbcStore'

const router = useRouter()
const {
  state,
  totalPadronActivo,
  presentesAsamblea,
  quorumPorcentaje,
  citatorioTotales,
} = useSbcStore()

const fechaHoy = computed(() => {
  const raw = new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
  return raw.charAt(0).toUpperCase() + raw.slice(1)
})

const accesosRapidos = [
  {
    label: 'Registrar ciudadano',
    to: '/ciudadanos?tab=nuevo',
    icon: UserPlus,
  },
  {
    label: 'Pase de lista QR',
    to: '/asambleas/pase-de-lista',
    icon: QrCode,
  },
  {
    label: 'Nueva asamblea',
    to: '/asambleas/pase-de-lista',
    icon: CalendarPlus,
  },
  {
    label: 'Cooperaciones',
    to: '/festividades',
    icon: Wallet,
  },
]

const MESES_MAP = {
  ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5,
  jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11,
}
const DIAS_SEMANA = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']

function parsearFechaCorta(fechaStr) {
  const match = String(fechaStr || '').trim().toLowerCase().match(/^(\d{1,2})\s+([a-z]{3})\s+(\d{4})$/)
  if (!match) return { diaSemana: '---', dia: '--', mes: '---', ts: Infinity }
  const diaNum = Number(match[1])
  const mesIdx = MESES_MAP[match[2]] ?? 0
  const anio = Number(match[3])
  const dateObj = new Date(anio, mesIdx, diaNum)
  return {
    diaSemana: DIAS_SEMANA[dateObj.getDay()],
    dia: String(diaNum).padStart(2, '0'),
    mes: match[2].toUpperCase(),
    ts: dateObj.getTime(),
  }
}

const proximosEventos = computed(() => {
  const eventos = []

  // 1. Asamblea activa desde el store
  if (state.asambleaActiva) {
    const f = parsearFechaCorta(state.asambleaActiva.fecha)
    eventos.push({
      id: state.asambleaActiva.id,
      diaSemana: f.diaSemana,
      dia: f.dia,
      mes: f.mes,
      ts: f.ts,
      hora: state.asambleaActiva.hora,
      tipo: 'Asamblea',
      titulo: state.asambleaActiva.tipo,
      detalle: `${state.asambleaActiva.lugar} · Pase de lista QR`,
      estado: 'Pendiente',
      badgeClass: 'badge-warning',
      color: 'var(--primary)',
      to: '/asambleas/pase-de-lista',
    })
  }

  // 2. Tequios con estado "Programado" desde el store
  const tequiosProgramados = state.tequios.filter((t) => t.estado === 'Programado')
  for (const t of tequiosProgramados) {
    const f = parsearFechaCorta(t.fecha)
    eventos.push({
      id: t.id,
      diaSemana: f.diaSemana,
      dia: f.dia,
      mes: f.mes,
      ts: f.ts,
      hora: t.hora,
      tipo: 'Tequio',
      titulo: t.nombre,
      detalle: `${t.area} · ${t.lugar}`,
      estado: t.estado,
      badgeClass: 'badge-info',
      color: '#2A9D8F',
      to: '/tequios',
    })
  }

  // Ordena cronológicamente (los más próximos primero)
  return eventos.sort((a, b) => a.ts - b.ts)
})

function ir(ruta) {
  router.push(ruta)
}
</script>

<template>
  <div class="inicio-view">
    <!-- Cabecera y saludo -->
    <section class="welcome-header">
      <div>
        <div class="location-tag">SAN BALTAZAR CHICHICÁPAM, OAXACA</div>
        <p class="welcome-pre">¡Bienvenido</p>
        <h1 class="welcome-title">SINDICATURA MUNICIPAL!</h1>
      </div>

      <div class="date-pill">
        <Calendar :size="15" />
        <span>{{ fechaHoy }}</span>
      </div>
    </section>

    <!-- Accesos rápidos 2x2 -->
    <section class="home-section">
      <div class="section-eyebrow">ACCESOS RÁPIDOS</div>
      <div class="quick-grid">
        <button
          v-for="item in accesosRapidos"
          :key="item.label"
          type="button"
          class="quick-pill"
          @click="ir(item.to)"
        >
          <span class="quick-left">
            <component :is="item.icon" :size="18" class="quick-icon" />
            <span>{{ item.label }}</span>
          </span>
          <span class="quick-arrow">
            <ArrowRight :size="15" />
          </span>
        </button>
      </div>
    </section>

    <!-- Próximas asambleas y pendientes -->
    <section class="home-section">
      <h2 class="section-heading">Próximas asambleas y pendientes</h2>
      <p class="section-desc">Seguimiento rápido de actividades programadas.</p>

      <div class="card pending-card">
        <div class="pending-main">
          <div class="pending-icon-box">
            <CalendarClock :size="20" />
          </div>
          <div class="pending-copy">
            <div class="pending-title">
              {{ state.asambleaActiva.tipo }} · {{ state.asambleaActiva.fecha }}, {{ state.asambleaActiva.hora }}
            </div>
            <p class="pending-text">
              Pendiente emisión de citatorios y pase de lista en {{ state.asambleaActiva.lugar }}.
            </p>
            <div class="pending-meta">
              <span><strong>{{ presentesAsamblea }} / {{ totalPadronActivo }}</strong> presentes ({{ quorumPorcentaje }}%)</span>
              <span class="meta-dot">·</span>
              <span><strong>{{ citatorioTotales.entregados }}</strong> citatorios entregados</span>
              <span class="meta-dot">·</span>
              <span><strong>{{ citatorioTotales.pendientes }}</strong> pendientes</span>
            </div>
          </div>
        </div>

        <span class="badge badge-warning">
          <span class="status-dot" />
          Pendiente
        </span>
      </div>

      <button
        type="button"
        class="btn btn-primary cta-wide"
        @click="ir('/asambleas/pase-de-lista')"
      >
        <ScanLine :size="18" />
        Iniciar pase de lista
      </button>
    </section>

    <!-- Calendario de asambleas y tequios próximos -->
    <section class="home-section">
      <div class="avisos-header">
        <CalendarDays :size="17" class="avisos-icon" />
        <h2 class="section-heading">Calendario de asambleas y tequios próximos</h2>
      </div>

      <div class="card calendar-card">
        <ul class="calendar-list">
          <li
            v-for="evento in proximosEventos"
            :key="evento.id"
            class="calendar-item"
            @click="ir(evento.to)"
          >
            <div class="calendar-date-badge" :style="{ backgroundColor: evento.color }">
              <span class="cal-day-name">{{ evento.diaSemana }}</span>
              <span class="cal-day-num">{{ evento.dia }}</span>
              <span class="cal-month">{{ evento.mes }}</span>
            </div>

            <div class="calendar-info">
              <div class="calendar-meta">{{ evento.tipo }} · {{ evento.hora }}</div>
              <div class="calendar-title">{{ evento.titulo }}</div>
              <div class="calendar-detail">{{ evento.detalle }}</div>
            </div>

            <div class="calendar-right">
              <span class="badge" :class="evento.badgeClass">
                <span class="status-dot" />
                {{ evento.estado }}
              </span>
              <button
                type="button"
                class="aviso-link"
                @click.stop="ir(evento.to)"
              >
                <span>Ver</span>
                <ChevronRight :size="14" />
              </button>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.inicio-view {
  max-width: 980px;
}

.welcome-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 28px;
}

.location-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--primary);
  margin-bottom: 8px;
}

.welcome-pre {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: var(--text-secondary);
  line-height: 1.2;
}

.welcome-title {
  margin: 2px 0 0;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-main);
  line-height: 1.15;
}

.date-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 7px 14px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-secondary);
  box-shadow: var(--shadow-card);
}

.home-section {
  margin-bottom: 28px;
}

.section-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.07em;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.quick-pill {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px 13px 18px;
  border-radius: var(--radius-pill);
  border: 1px solid #D3E4DD;
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.12s ease, border-color 0.15s ease;
}

.quick-pill:hover {
  background: var(--primary-soft-hover);
  border-color: #B7D4C8;
  transform: translateY(-1px);
}

.quick-left {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.quick-icon {
  flex-shrink: 0;
}

.quick-arrow {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1.5px solid var(--primary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.section-heading {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-main);
}

.section-desc {
  margin: 4px 0 14px;
  font-size: 13px;
  color: var(--text-secondary);
}

.pending-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.pending-main {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  min-width: 0;
}

.pending-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.pending-copy {
  min-width: 0;
}

.pending-title {
  font-weight: 700;
  font-size: 14.5px;
  color: var(--text-main);
}

.pending-text {
  margin: 3px 0 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.pending-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
}

.pending-meta strong {
  color: var(--text-main);
  font-weight: 600;
}

.meta-dot {
  color: var(--border);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.cta-wide {
  width: 100%;
  padding: 13px 18px;
  font-size: 14.5px;
  border-radius: 10px;
}

.avisos-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.avisos-icon {
  color: var(--primary);
}

.calendar-card {
  padding: 6px 18px;
}

.calendar-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.calendar-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 4px;
  border-bottom: 1px solid #EDF1EF;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.15s ease;
}

.calendar-item:hover {
  background: #F6F9F8;
}

.calendar-item:last-child {
  border-bottom: none;
}

.calendar-date-badge {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 1.05;
}

.cal-day-name {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  opacity: 0.9;
}

.cal-day-num {
  font-size: 19px;
  font-weight: 800;
  margin: 1px 0;
}

.cal-month {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  opacity: 0.9;
}

.calendar-info {
  flex: 1;
  min-width: 0;
}

.calendar-meta {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--primary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.calendar-title {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text-main);
  margin-top: 2px;
}

.calendar-detail {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.calendar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.aviso-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: none;
  background: transparent;
  color: var(--primary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  padding: 4px 6px;
  border-radius: var(--radius-sm);
}

.aviso-link:hover {
  background: var(--primary-soft);
}

@media (max-width: 640px) {
  .welcome-title {
    font-size: 25px;
  }
  .quick-grid {
    grid-template-columns: 1fr;
  }
  .pending-card {
    flex-direction: column;
  }
  .calendar-item {
    flex-wrap: wrap;
    gap: 10px;
  }
  .calendar-right {
    width: 100%;
    justify-content: space-between;
    padding-left: 70px;
  }
}
</style>