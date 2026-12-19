<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Home,
  Users,
  CreditCard,
  Briefcase,
  CalendarCheck,
  Wrench,
  Sparkles,
  FileText,
  BarChart2,
  Settings,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Landmark,
  ChevronDown,
  RotateCcw,
  Menu,
  X,
} from 'lucide-vue-next'
import { useSbcStore } from '../../stores/sbcStore'

const route = useRoute()
const router = useRouter()
const { resetDemo } = useSbcStore()

const menuSearch = ref('')
const isCollapsed = ref(false)
const mobileOpen = ref(false)
const userMenuOpen = ref(false)

const navItems = [
  { label: 'Inicio', to: '/', match: ['/'], icon: Home },
  { label: 'Ciudadanos', to: '/ciudadanos', match: ['/ciudadanos'], icon: Users },
  { label: 'Credenciales', to: '/credenciales', match: ['/credenciales'], icon: CreditCard },
  { label: 'Cargos', to: '/cargos', match: ['/cargos'], icon: Briefcase },
  { label: 'Asambleas', to: '/asambleas/pase-de-lista', match: ['/asambleas'], icon: CalendarCheck },
  { label: 'Tequios', to: '/tequios', match: ['/tequios'], icon: Wrench },
  { label: 'Festividades', to: '/festividades', match: ['/festividades'], icon: Sparkles },
  { label: 'Documentos', to: '/documentos', match: ['/documentos'], icon: FileText },
  { label: 'Reportes', to: '/reportes', match: ['/reportes'], icon: BarChart2 },
  { label: 'Opciones', to: '/opciones', match: ['/opciones'], icon: Settings },
]

const filteredNav = computed(() => {
  const q = menuSearch.value.trim().toLowerCase()
  if (!q) return navItems
  return navItems.filter((item) => item.label.toLowerCase().includes(q))
})

function isActive(item) {
  if (item.to === '/') return route.path === '/'
  return item.match.some((prefix) => route.path.startsWith(prefix))
}

function go(path) {
  router.push(path)
  mobileOpen.value = false
}

function handleReset() {
  resetDemo()
  userMenuOpen.value = false
}
</script>

<template>
  <div class="app-shell">
    <!-- Overlay móvil -->
    <div
      v-if="mobileOpen"
      class="sidebar-backdrop no-print"
      @click="mobileOpen = false"
    />

    <!-- Menú lateral -->
    <aside
      class="sidebar no-print"
      :class="{ collapsed: isCollapsed, 'mobile-open': mobileOpen }"
    >
      <div class="sidebar-brand">
        <div class="brand-logo">
          <Landmark :size="18" />
        </div>
        <div v-show="!isCollapsed" class="brand-text">
          <span class="brand-name">SIGC Chichicápam</span>
          <span class="brand-sub">SISTEMA MUNICIPAL</span>
        </div>
        <button
          class="mobile-close"
          type="button"
          aria-label="Cerrar menú"
          @click="mobileOpen = false"
        >
          <X :size="18" />
        </button>
      </div>

      <div v-show="!isCollapsed" class="sidebar-search">
        <Search :size="15" class="search-icon" />
        <input
          v-model="menuSearch"
          type="text"
          placeholder="Buscar en el menú..."
        />
      </div>

      <div v-show="!isCollapsed" class="nav-section-label">MENÚ PRINCIPAL</div>

      <nav class="sidebar-nav">
        <button
          v-for="item in filteredNav"
          :key="item.label"
          type="button"
          class="nav-item"
          :class="{ active: isActive(item) }"
          :title="isCollapsed ? item.label : undefined"
          @click="go(item.to)"
        >
          <component :is="item.icon" :size="18" class="nav-icon" />
          <span v-show="!isCollapsed">{{ item.label }}</span>
        </button>
        <p v-if="!filteredNav.length && !isCollapsed" class="nav-empty">
          Sin resultados
        </p>
      </nav>

      <div class="sidebar-footer">
        <button
          type="button"
          class="collapse-btn"
          @click="isCollapsed = !isCollapsed"
        >
          <PanelLeftOpen v-if="isCollapsed" :size="18" />
          <PanelLeftClose v-else :size="18" />
          <span v-show="!isCollapsed">Ocultar menú</span>
        </button>
        <div v-show="!isCollapsed" class="sidebar-version">
          Sistema Municipal · 2026
        </div>
      </div>
    </aside>

    <!-- Área derecha -->
    <div class="main-area">
      <header class="topbar no-print">
        <div class="topbar-left">
          <button
            type="button"
            class="mobile-menu-btn"
            aria-label="Abrir menú"
            @click="mobileOpen = true"
          >
            <Menu :size="20" />
          </button>
          <div class="shield-placeholder" title="Espacio para escudo oficial">
            <Landmark :size="18" />
          </div>
          <span class="municipality-name">
            H. Ayuntamiento de San Baltazar Chichicápam
          </span>
        </div>

        <div class="topbar-right">
          <button
            type="button"
            class="user-pill"
            @click="userMenuOpen = !userMenuOpen"
          >
            <span class="user-avatar">SM</span>
            <span class="user-label">Sindicatura Municipal</span>
            <ChevronDown :size="15" />
          </button>

          <div v-if="userMenuOpen" class="user-dropdown">
            <div class="dropdown-note">Prototipo frontend · Datos ficticios</div>
            <button type="button" class="dropdown-action" @click="handleReset">
              <RotateCcw :size="14" />
              Restablecer datos demo
            </button>
          </div>
        </div>
      </header>

      <main class="page-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  flex-shrink: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 16px 12px;
  transition: width 0.2s ease, transform 0.2s ease;
  position: sticky;
  top: 0;
  height: 100vh;
  z-index: 30;
}

.sidebar.collapsed {
  width: 72px;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 6px 16px;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary);
  color: #FFFFFF;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-name {
  font-weight: 700;
  font-size: 14px;
  color: var(--primary);
  white-space: nowrap;
}

.brand-sub {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.mobile-close {
  display: none;
  margin-left: auto;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.sidebar-search {
  position: relative;
  margin-bottom: 16px;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.sidebar-search input {
  width: 100%;
  padding: 8px 10px 8px 32px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-app);
  font-size: 13px;
  color: var(--text-main);
  outline: none;
}

.sidebar-search input:focus {
  border-color: var(--primary);
  background: var(--surface);
}

.nav-section-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  padding: 0 10px 8px;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
}

.nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font-weight: 500;
  font-size: 13.5px;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 10px;
}

.nav-item:hover {
  background: var(--bg-app);
  color: var(--text-main);
}

.nav-item.active {
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 600;
}

.nav-icon {
  flex-shrink: 0;
}

.nav-empty {
  padding: 12px;
  font-size: 12px;
  color: var(--text-muted);
  margin: 0;
}

.sidebar-footer {
  border-top: 1px solid var(--border);
  padding-top: 12px;
  margin-top: 8px;
}

.collapse-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  padding: 8px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-weight: 500;
}

.collapse-btn:hover {
  background: var(--bg-app);
  color: var(--text-main);
}

.sidebar-version {
  margin-top: 6px;
  text-align: center;
  font-size: 11px;
  color: var(--text-muted);
}

.main-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.topbar {
  height: 64px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 20;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.mobile-menu-btn {
  display: none;
  border: none;
  background: transparent;
  color: var(--text-main);
  cursor: pointer;
  padding: 4px;
}

.shield-placeholder {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.municipality-name {
  font-weight: 600;
  font-size: 14px;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-right {
  position: relative;
}

.user-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-app);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 4px 12px 4px 5px;
  cursor: pointer;
  color: var(--text-main);
  font-weight: 500;
  font-size: 13px;
}

.user-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  color: #FFFFFF;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
}

.user-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 220px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sheet);
  padding: 8px;
  z-index: 40;
}

.dropdown-note {
  font-size: 11px;
  color: var(--text-muted);
  padding: 6px 8px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 4px;
}

.dropdown-action {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: transparent;
  padding: 8px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  color: var(--text-main);
  font-size: 12.5px;
  font-weight: 500;
}

.dropdown-action:hover {
  background: var(--bg-app);
}

.page-content {
  padding: 24px;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(16, 24, 40, 0.35);
  z-index: 25;
}

@media (max-width: 900px) {
  .sidebar {
    position: fixed;
    left: 0;
    transform: translateX(-100%);
  }
  .sidebar.mobile-open {
    transform: translateX(0);
    width: 250px;
  }
  .mobile-menu-btn,
  .mobile-close {
    display: inline-flex;
    align-items: center;
  }
  .user-label {
    display: none;
  }
  .topbar {
    padding: 0 14px;
  }
  .page-content {
    padding: 16px;
  }
}
</style>