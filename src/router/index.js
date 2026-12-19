import { createRouter, createWebHistory } from 'vue-router'
import PlaceholderView from '../views/PlaceholderView.vue'

const routes = [
  { path: '/', name: 'inicio', component: PlaceholderView, props: { title: 'Inicio' } },
  { path: '/ciudadanos', name: 'ciudadanos', component: PlaceholderView, props: { title: 'Padrón de Ciudadanos' } },
  { path: '/ciudadanos/:id', name: 'expediente', component: PlaceholderView, props: { title: 'Expediente del Ciudadano' } },
  { path: '/credenciales', name: 'credenciales', component: PlaceholderView, props: { title: 'Propuesta y Emisión de Credencial' } },
  { path: '/cargos', name: 'cargos', component: PlaceholderView, props: { title: 'Cargos Escalafonarios' } },
  { path: '/asambleas/pase-de-lista', name: 'pase-lista', component: PlaceholderView, props: { title: 'Pase de lista en vivo' } },
  { path: '/asambleas/acta', name: 'acta', component: PlaceholderView, props: { title: 'Acta de Asamblea' } },
  { path: '/tequios', name: 'tequios', component: PlaceholderView, props: { title: 'Gestión de Tequios' } },
  { path: '/festividades', name: 'festividades', component: PlaceholderView, props: { title: 'Festividades, Cooperaciones y Apoyos' } },
  { path: '/documentos', name: 'documentos', component: PlaceholderView, props: { title: 'Documentos Oficiales' } },
  { path: '/reportes', name: 'reportes', component: PlaceholderView, props: { title: 'Reportes y Estadísticas' } },
  { path: '/opciones', name: 'opciones', component: PlaceholderView, props: { title: 'Opciones y Usuarios' } },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})