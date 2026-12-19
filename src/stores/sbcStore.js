import { reactive, computed, watch } from 'vue'

const STORAGE_KEY = 'sigc_sbc_demo_v1'

function createDefaultState() {
  return {
    nextFolioNumber: 144,
    // Complemento del padrón simulado para sumar 170 ciudadanos activos (7 detallados + 163 base)
    extraPadronTotal: 163,
    // Complemento de presentes en asamblea activa (6 presentes en base + 122 = 128)
    extraPresentesAsamblea: 122,
    // Complemento de entrega de citatorios (4/2/1 en base + 108/46/9 = 112/48/10)
    extraCitatorios: {
      entregados: 108,
      pendientes: 46,
      noEncontrados: 9,
    },
    incluirTalonTopiles: true,
    asambleaActiva: {
      id: 'ASM-2026-012',
      actaFolio: 'ACTA-2026-012',
      citatorioFolio: 'CIT-2026-048',
      tipo: 'Asamblea General Ordinaria',
      modalidad: 'Ordinaria',
      fecha: '20 dic 2026',
      fechaEmisionCitatorio: '15 dic 2026',
      hora: '10:00 h',
      horaCierre: '13:30 h',
      lugar: 'Explanada Municipal',
      estatusActa: 'En redacción',
      mensajeCitatorio:
        'Se convoca con carácter obligatorio para pase de lista, organización del tequio comunitario del 26 de diciembre y corte anual de cooperaciones.',
    },
    acuerdos: [
      {
        id: 1,
        titulo: 'Pase de lista e instalación de quórum legal',
        detalle: 'Se declara quórum legal con 128 ciudadanos presentes.',
      },
      {
        id: 2,
        titulo: 'Organización de tequio comunitario del 26 de diciembre',
        detalle: 'Se asignan cuadrillas por área/sección.',
      },
      {
        id: 3,
        titulo: 'Corte y reporte de cooperaciones de festividades',
        detalle: 'Se revisan aportaciones en efectivo y en especie...',
      },
    ],
    credencialConfig: {
      mostrarFoto: false,
      mostrarCurp: false,
      mostrarDomicilio: false,
      mostrarQr: true,
      mostrarBarras: true,
      selectedCitizenId: 'SBC-0139',
    },
    citizens: [
      {
        id: 'SBC-0139',
        nombre: 'Pedro',
        apellidoPaterno: 'Hernández',
        apellidoMaterno: 'López',
        fechaNacimiento: '1988-03-15',
        curpDemo: 'HELP880315HOCLR01',
        ocupacion: 'Comerciante',
        telefono: '951 000 0139',
        residencia: 'Vive en la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Calle Benito Juárez #14',
            barrio: 'Barrio Centro',
            referencia: 'Frente a la tienda',
          },
          {
            tipo: 'Secundario',
            calle: 'Av. Independencia #42',
            barrio: 'Sección Segunda',
            referencia: 'Cerca del tanque de agua',
          },
        ],
        cargos: [
          { periodo: '2024–2025', area: 'Ayuntamiento', nombre: 'Topil', estado: 'Concluido' },
          { periodo: '2021–2022', area: 'Iglesia', nombre: 'Tequitlato', estado: 'Concluido' },
          { periodo: '2018–2019', area: 'Ayuntamiento', nombre: 'Suplente de Policía', estado: 'Concluido' },
        ],
        asistenciaResumen2026: {
          asambleasAsistidas: 11,
          asambleasTotal: 12,
          tequiosAsistidos: 8,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '28 nov 2026', evento: 'Tequio — Limpieza de camino', tipo: 'Tequio', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Faltante' },
          { fecha: '12 sep 2026', evento: 'Tequio — Mantenimiento plaza', tipo: 'Tequio', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 1200, fecha: '12 ago 2026', recibio: 'Tesorero Comisión' },
          { modalidad: 'Efectivo', festividad: 'Día de Muertos', monto: 600, fecha: '25 oct 2026', recibio: 'Comisión Festejos' },
        ],
        apoyos: [
          { modalidad: 'Especie', festividad: 'Fiesta Patronal', descripcion: 'Velas y festones', fecha: '10 ago 2026' },
          { modalidad: 'Trabajo', festividad: 'Posadas', descripcion: 'Apoyo en cocina y limpieza', fecha: '16 dic 2026' },
        ],
        asistenciaActual: true,
        horaRegistro: '10:11 h',
        citatorio: { estatus: 'Entregado', topil: 'José López' },
      },
      {
        id: 'SBC-0140',
        nombre: 'María',
        apellidoPaterno: 'Cruz',
        apellidoMaterno: 'Ramírez',
        fechaNacimiento: '1999-07-22',
        curpDemo: 'CURM990722MOCRR02',
        ocupacion: 'Estudiante',
        telefono: '951 000 0140',
        residencia: 'Vive fuera de la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Calle Hidalgo #18',
            barrio: 'Barrio Centro',
            referencia: 'Casa de familiares',
          },
        ],
        cargos: [
          { periodo: '2023–2024', area: 'Ayuntamiento', nombre: 'Tesorera de Comité', estado: 'Concluido' },
        ],
        asistenciaResumen2026: {
          asambleasAsistidas: 10,
          asambleasTotal: 12,
          tequiosAsistidos: 7,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 1500, fecha: '11 ago 2026', recibio: 'Tesorero Comisión' },
        ],
        apoyos: [
          { modalidad: 'Especie', festividad: 'Fiesta Patronal', descripcion: 'Premio para rifa comunitaria', fecha: '12 ago 2026' },
        ],
        asistenciaActual: true,
        horaRegistro: '10:14 h',
        citatorio: { estatus: 'Pendiente', topil: 'Sin asignar (fuera)' },
      },
      {
        id: 'SBC-0141',
        nombre: 'José Luis',
        apellidoPaterno: 'García',
        apellidoMaterno: 'Morales',
        fechaNacimiento: '1982-11-04',
        curpDemo: 'GAMJ821104HOCLS03',
        ocupacion: 'Campesino',
        telefono: '951 000 0141',
        residencia: 'Vive en la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Calle Morelos #34',
            barrio: 'Segunda Sección',
            referencia: 'Junto a la capilla',
          },
        ],
        cargos: [
          { periodo: '2022–2023', area: 'Ayuntamiento', nombre: 'Vocal', estado: 'Concluido' },
        ],
        asistenciaResumen2026: {
          asambleasAsistidas: 10,
          asambleasTotal: 12,
          tequiosAsistidos: 8,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 900, fecha: '10 ago 2026', recibio: 'Tesorero Comisión' },
        ],
        apoyos: [
          { modalidad: 'Trabajo', festividad: 'Tequio anual', descripcion: 'Desazolve de canaleta', fecha: '05 sep 2026' },
        ],
        asistenciaActual: true,
        horaRegistro: '10:12 h',
        citatorio: { estatus: 'Entregado', topil: 'José López' },
      },
      {
        id: 'SBC-0142',
        nombre: 'Rosa',
        apellidoPaterno: 'Martínez',
        apellidoMaterno: 'Díaz',
        fechaNacimiento: '1990-05-19',
        curpDemo: 'MADR900519MOCRT04',
        ocupacion: 'Comerciante',
        telefono: '951 000 0142',
        residencia: 'Vive en la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Av. Reforma #07',
            barrio: 'Barrio Centro',
            referencia: 'A media cuadra del mercado',
          },
        ],
        cargos: [
          { periodo: '2023–2024', area: 'Iglesia', nombre: 'Secretaria de Comisión', estado: 'Concluido' },
        ],
        asistenciaResumen2026: {
          asambleasAsistidas: 9,
          asambleasTotal: 12,
          tequiosAsistidos: 7,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 1000, fecha: '14 ago 2026', recibio: 'Tesorero Comisión' },
        ],
        apoyos: [
          { modalidad: 'Especie', festividad: 'Posadas', descripcion: 'Alimentos para cuadrilla', fecha: '15 dic 2026' },
          { modalidad: 'Trabajo', festividad: 'Día de Muertos', descripcion: 'Arreglo del atrio', fecha: '29 oct 2026' },
        ],
        asistenciaActual: true,
        horaRegistro: '10:10 h',
        citatorio: { estatus: 'Entregado', topil: 'Luis Gómez' },
      },
      {
        id: 'SBC-0143',
        nombre: 'Carlos',
        apellidoPaterno: 'Velasco',
        apellidoMaterno: 'Ruiz',
        fechaNacimiento: '1994-01-30',
        curpDemo: 'VERC940130HOCLZ05',
        ocupacion: 'Albañil',
        telefono: '951 000 0143',
        residencia: 'Vive en la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Calle Zaragoza #22',
            barrio: 'Primera Sección',
            referencia: 'Portón azul',
          },
        ],
        cargos: [],
        asistenciaResumen2026: {
          asambleasAsistidas: 8,
          asambleasTotal: 12,
          tequiosAsistidos: 6,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Faltante' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Día de Muertos', monto: 500, fecha: '26 oct 2026', recibio: 'Comisión Festejos' },
        ],
        apoyos: [
          { modalidad: 'Trabajo', festividad: 'Fiesta Patronal', descripcion: 'Barrido de explanada', fecha: '13 ago 2026' },
        ],
        asistenciaActual: false,
        horaRegistro: null,
        citatorio: { estatus: 'No encontrado', topil: 'Luis Gómez' },
      },
      {
        id: 'SBC-0127',
        nombre: 'Ana',
        apellidoPaterno: 'Ruiz',
        apellidoMaterno: 'Mendoza',
        fechaNacimiento: '1985-09-12',
        curpDemo: 'RUMA850912MOCRN06',
        ocupacion: 'Maestra',
        telefono: '951 000 0127',
        residencia: 'Vive en la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Calle Niños Héroes #09',
            barrio: 'Barrio Centro',
            referencia: 'Cerca de la cancha',
          },
        ],
        cargos: [
          { periodo: '2020–2021', area: 'Ayuntamiento', nombre: 'Secretaria de Comité', estado: 'Concluido' },
        ],
        asistenciaResumen2026: {
          asambleasAsistidas: 11,
          asambleasTotal: 12,
          tequiosAsistidos: 9,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 1100, fecha: '12 ago 2026', recibio: 'Tesorero Comisión' },
        ],
        apoyos: [
          { modalidad: 'Especie', festividad: 'Día de Muertos', descripcion: 'Flores y veladoras', fecha: '30 oct 2026' },
        ],
        asistenciaActual: true,
        horaRegistro: '10:09 h',
        citatorio: { estatus: 'Entregado', topil: 'José López' },
      },
      {
        id: 'SBC-0125',
        nombre: 'Diego',
        apellidoPaterno: 'López',
        apellidoMaterno: 'Bautista',
        fechaNacimiento: '1979-02-08',
        curpDemo: 'LOBD790208HOCLP07',
        ocupacion: 'Campesino',
        telefono: '951 000 0125',
        residencia: 'Vive en la comunidad',
        estado: 'Activo',
        vigencia: '2026–2029',
        domicilios: [
          {
            tipo: 'Principal',
            calle: 'Camino Real #51',
            barrio: 'Segunda Sección',
            referencia: 'Esquina con callejón',
          },
        ],
        cargos: [
          { periodo: '2019–2020', area: 'Iglesia', nombre: 'Fiscal', estado: 'Concluido' },
        ],
        asistenciaResumen2026: {
          asambleasAsistidas: 10,
          asambleasTotal: 12,
          tequiosAsistidos: 8,
          tequiosTotal: 10,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 800, fecha: '11 ago 2026', recibio: 'Tesorero Comisión' },
        ],
        apoyos: [
          { modalidad: 'Trabajo', festividad: 'Fiesta Patronal', descripcion: 'Instalación de lona', fecha: '09 ago 2026' },
        ],
        asistenciaActual: true,
        horaRegistro: '10:08 h',
        citatorio: { estatus: 'Pendiente', topil: 'Luis Gómez' },
      },
    ],
    asistenciaMensual: [
      { mes: 'Jul', asambleas: 78, tequios: 66 },
      { mes: 'Ago', asambleas: 83, tequios: 72 },
      { mes: 'Sep', asambleas: 82, tequios: 77 },
      { mes: 'Oct', asambleas: 86, tequios: 78 },
      { mes: 'Nov', asambleas: 84, tequios: 80 },
      { mes: 'Dic', asambleas: 91, tequios: 82 },
    ],
    // Totales acumulados globales de muestra para tarjetas KPI de Reportes
    reportesKpiBase: {
      asistenciaAsambleasPct: 84,
      asistenciaTequiosPct: 76,
      efectivoTotal: 48500,
      efectivoRegistros: 61,
      apoyosRegistros: 39,
    },
  }
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // Si falla la lectura local, se restaura el estado base
  }
  return createDefaultState()
}

const state = reactive(loadState())

watch(
  state,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // Sin almacenamiento disponible
    }
  },
  { deep: true }
)

export function fullName(citizen) {
  if (!citizen) return ''
  return `${citizen.nombre} ${citizen.apellidoPaterno} ${citizen.apellidoMaterno}`.trim()
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

export function formatFolio(num) {
  return `SBC-${String(num).padStart(4, '0')}`
}

export function useSbcStore() {
  const totalPadronActivo = computed(() => state.extraPadronTotal + state.citizens.length)

  const presentesAsamblea = computed(() => {
    const enListaBase = state.citizens.filter((c) => c.asistenciaActual).length
    return state.extraPresentesAsamblea + enListaBase
  })

  const faltantesAsamblea = computed(() =>
    Math.max(0, totalPadronActivo.value - presentesAsamblea.value)
  )

  const quorumPorcentaje = computed(() => {
    if (!totalPadronActivo.value) return '0.0'
    return ((presentesAsamblea.value / totalPadronActivo.value) * 100).toFixed(1)
  })

  const citatorioTotales = computed(() => {
    const base = { entregados: 0, pendientes: 0, noEncontrados: 0 }
    for (const c of state.citizens) {
      if (c.citatorio?.estatus === 'Entregado') base.entregados++
      else if (c.citatorio?.estatus === 'No encontrado') base.noEncontrados++
      else base.pendientes++
    }
    return {
      entregados: state.extraCitatorios.entregados + base.entregados,
      pendientes: state.extraCitatorios.pendientes + base.pendientes,
      noEncontrados: state.extraCitatorios.noEncontrados + base.noEncontrados,
    }
  })

  const nextFolioPreview = computed(() => formatFolio(state.nextFolioNumber))

  function getCitizenById(id) {
    return state.citizens.find((c) => c.id.toLowerCase() === String(id).toLowerCase())
  }

  function addCitizen(payload) {
    const id = formatFolio(state.nextFolioNumber)
    state.nextFolioNumber += 1

    const nuevo = {
      id,
      nombre: payload.nombre.trim(),
      apellidoPaterno: payload.apellidoPaterno.trim(),
      apellidoMaterno: payload.apellidoMaterno.trim(),
      fechaNacimiento: payload.fechaNacimiento,
      curpDemo: 'POR-VALIDAR-000000',
      ocupacion: payload.ocupacion.trim() || 'Por especificar',
      telefono: payload.telefono.trim() || 'Sin teléfono',
      residencia: payload.residencia,
      estado: payload.estado || 'Activo',
      vigencia: '2026–2029',
      domicilios: payload.domicilios.length
        ? payload.domicilios
        : [{ tipo: 'Principal', calle: 'Sin registrar', barrio: 'Por asignar', referencia: '' }],
      cargos: [],
      asistenciaResumen2026: {
        asambleasAsistidas: 0,
        asambleasTotal: 1,
        tequiosAsistidos: 0,
        tequiosTotal: 0,
      },
      asistenciasRecientes: [],
      cooperaciones: [],
      apoyos: [],
      asistenciaActual: false,
      horaRegistro: null,
      citatorio: {
        estatus: 'Pendiente',
        topil: payload.residencia === 'Vive fuera de la comunidad' ? 'Sin asignar (fuera)' : 'Por asignar',
      },
    }

    state.citizens.unshift(nuevo)
    return nuevo
  }

  function markAttendance(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase()
    if (!q) return { ok: false, message: 'Escribe un ID o nombre para buscar.' }

    const citizen = state.citizens.find(
      (c) => c.id.toLowerCase() === q || fullName(c).toLowerCase().includes(q)
    )
    if (!citizen) {
      return { ok: false, message: `No se encontró ningún ciudadano con "${rawQuery}".` }
    }
    if (citizen.asistenciaActual) {
      return {
        ok: true,
        alreadyRegistered: true,
        citizen,
        message: `${fullName(citizen)} ya tiene asistencia registrada (${citizen.horaRegistro}).`,
      }
    }

    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    citizen.asistenciaActual = true
    citizen.horaRegistro = `${hh}:${mm} h`
    citizen.asistenciasRecientes.unshift({
      fecha: state.asambleaActiva.fecha,
      evento: state.asambleaActiva.tipo,
      tipo: 'Asamblea',
      estado: 'Presente',
    })
    citizen.asistenciaResumen2026.asambleasAsistidas += 1

    return {
      ok: true,
      alreadyRegistered: false,
      citizen,
      message: `Asistencia registrada · ${fullName(citizen)} · ${citizen.id} · ${citizen.horaRegistro}`,
    }
  }

  function addAcuerdo(titulo, detalle) {
    const nextId = state.acuerdos.length ? Math.max(...state.acuerdos.map((a) => a.id)) + 1 : 1
    state.acuerdos.push({ id: nextId, titulo: titulo.trim(), detalle: detalle.trim() })
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY)
    const fresh = createDefaultState()
    Object.keys(fresh).forEach((key) => {
      state[key] = fresh[key]
    })
  }

  return {
    state,
    totalPadronActivo,
    presentesAsamblea,
    faltantesAsamblea,
    quorumPorcentaje,
    citatorioTotales,
    nextFolioPreview,
    getCitizenById,
    addCitizen,
    markAttendance,
    addAcuerdo,
    resetDemo,
    fullName,
    formatCurrency,
  }
}