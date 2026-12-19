import { createRouter, createWebHistory } from 'vue-router'
import InicioView from '../views/InicioView.vue'
import CiudadanosView from '../views/CiudadanosView.vue'
import ExpedienteView from '../views/ExpedienteView.vue'
import CredencialesView from '../views/CredencialesView.vue'
import CargosView from '../views/CargosView.vue'
import PaseListaView from '../views/PaseListaView.vue'
import ActaView from '../views/ActaView.vue'
import TequiosView from '../views/TequiosView.vue'
import FestividadesView from '../views/FestividadesView.vue'
import DocumentosView from '../views/DocumentosView.vue'
import ReportesView from '../views/ReportesView.vue'
import OpcionesView from '../views/OpcionesView.vue'

const routes = [
  { path: '/', name: 'inicio', component: InicioView },
  { path: '/ciudadanos', name: 'ciudadanos', component: CiudadanosView },
  { path: '/ciudadanos/:id', name: 'expediente', component: ExpedienteView },
  { path: '/credenciales', name: 'credenciales', component: CredencialesView },
  { path: '/cargos', name: 'cargos', component: CargosView },
  { path: '/asambleas/pase-de-lista', name: 'pase-lista', component: PaseListaView },
  { path: '/asambleas/acta', name: 'acta', component: ActaView },
  { path: '/tequios', name: 'tequios', component: TequiosView },
  { path: '/festividades', name: 'festividades', component: FestividadesView },
  { path: '/documentos', name: 'documentos', component: DocumentosView },
  { path: '/reportes', name: 'reportes', component: ReportesView },
  { path: '/opciones', name: 'opciones', component: OpcionesView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})