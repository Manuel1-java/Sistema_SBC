import { reactive, computed, watch } from 'vue'

const STORAGE_KEY = 'sigc_sbc_demo_v1'
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function createDefaultState() {
  return {
    nextFolioNumber: 144,
    nextAsambleaNumber: 13,
    nextCitatorioNumber: 49,
    nextTequioNumber: 15,
    // Complemento del padrón simulado en 0 para reflejar únicamente los 7 ciudadanos registrados
    extraPadronTotal: 0,
    extraPresentesAsamblea: 0,
    extraCitatorios: {
      entregados: 0,
      pendientes: 0,
      noEncontrados: 0,
    },
    incluirTalonTopiles: true,
    configMuni: {
      municipio: 'H. Ayuntamiento de San Baltazar Chichicápam',
      dependencia: 'Sindicatura Municipal',
      enlace: 'C. Elizabeth Judid Vásquez Pérez',
      periodo: '2026–2029',
    },
    usuarios: [
      { id: 1, nombre: 'C. Elizabeth Judid Vásquez Pérez', usuario: 'sindica.sbc', rol: 'Administrador / Síndica', estado: 'Activo' },
      { id: 2, nombre: 'Secretaría Municipal (muestra)', usuario: 'secretaria.sbc', rol: 'Operador de actas', estado: 'Activo' },
      { id: 3, nombre: 'Auxiliar de captura (muestra)', usuario: 'auxiliar.sbc', rol: 'Solo padrón y pase de lista', estado: 'Activo' },
    ],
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
    historialAsambleas: [
      {
        id: 'ASM-2026-011',
        actaFolio: 'ACTA-2026-011',
        citatorioFolio: 'CIT-2026-047',
        tipo: 'Asamblea Extraordinaria',
        modalidad: 'Extraordinaria',
        fecha: '15 oct 2026',
        fechaEmisionCitatorio: '10 oct 2026',
        hora: '10:00 h',
        horaCierre: '12:45 h',
        lugar: 'Explanada Municipal',
        estatusActa: 'Archivada',
        presentesFinal: 5,
        totalPadronFinal: 7,
        asistentesIds: ['SBC-0140', 'SBC-0141', 'SBC-0142', 'SBC-0127', 'SBC-0125'],
        faltantesIds: ['SBC-0139', 'SBC-0143'],
        acuerdos: [
          {
            id: 1,
            titulo: 'Instalación de quórum legal',
            detalle: 'Se instala la asamblea extraordinaria con 5 de 7 ciudadanos presentes (71.4% del padrón registrado).',
          },
          {
            id: 2,
            titulo: 'Planeación de festividades de Día de Muertos',
            detalle: 'Se define la cooperación voluntaria y la coordinación de la Comisión de Festejos.',
          },
          {
            id: 3,
            titulo: 'Revisión de mantenimiento de agua potable',
            detalle: 'Se aprueba programar el tequio de desazolve y limpieza del camino al panteón para noviembre.',
          },
        ],
      },
      {
        id: 'ASM-2026-010',
        actaFolio: 'ACTA-2026-010',
        citatorioFolio: 'CIT-2026-046',
        tipo: 'Asamblea General Ordinaria',
        modalidad: 'Ordinaria',
        fecha: '20 sep 2026',
        fechaEmisionCitatorio: '15 sep 2026',
        hora: '10:00 h',
        horaCierre: '13:15 h',
        lugar: 'Explanada Municipal',
        estatusActa: 'Archivada',
        presentesFinal: 6,
        totalPadronFinal: 7,
        asistentesIds: ['SBC-0139', 'SBC-0140', 'SBC-0141', 'SBC-0142', 'SBC-0127', 'SBC-0125'],
        faltantesIds: ['SBC-0143'],
        acuerdos: [
          {
            id: 1,
            titulo: 'Corte de caja de la Fiesta Patronal',
            detalle: 'La Tesorería de la Comisión presenta el informe de ingresos en efectivo y apoyos en especie.',
          },
          {
            id: 2,
            titulo: 'Evaluación de asistencia a tequios de septiembre',
            detalle: 'Se revisa el reporte de cumplimiento de las cuadrillas de Plaza y Agua potable.',
          },
        ],
      },
      {
        id: 'ASM-2026-009',
        actaFolio: 'ACTA-2026-009',
        citatorioFolio: 'CIT-2026-045',
        tipo: 'Asamblea General Ordinaria',
        modalidad: 'Ordinaria',
        fecha: '02 ago 2026',
        fechaEmisionCitatorio: '28 jul 2026',
        hora: '10:00 h',
        horaCierre: '13:00 h',
        lugar: 'Explanada Municipal',
        estatusActa: 'Archivada',
        presentesFinal: 4,
        totalPadronFinal: 7,
        asistentesIds: ['SBC-0139', 'SBC-0141', 'SBC-0127', 'SBC-0125'],
        faltantesIds: ['SBC-0140', 'SBC-0142', 'SBC-0143'],
        acuerdos: [
          {
            id: 1,
            titulo: 'Organización general de la Fiesta Patronal 2026',
            detalle: 'Se acuerda la meta de recaudación de $35,000 y las comisiones de cocina, flores y seguridad.',
          },
          {
            id: 2,
            titulo: 'Designación de apoyo a topiles',
            detalle: 'Se asignan rutas por barrio y sección para la entrega oportuna de citatorios.',
          },
        ],
      },
    ],
    acuerdos: [
      {
        id: 1,
        titulo: 'Pase de lista e instalación de quórum legal',
        detalle: 'Se declara quórum legal con 6 de 7 ciudadanos presentes.',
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
    catalogoCargos: [
      { id: 1, area: 'Ayuntamiento', nombre: 'Topil', descripcion: 'Apoyo operativo, vigilancia y entrega de citatorios.' },
      { id: 2, area: 'Ayuntamiento', nombre: 'Suplente de Policía', descripcion: 'Auxilio en seguridad comunitaria.' },
      { id: 3, area: 'Ayuntamiento', nombre: 'Tesorera de Comité', descripcion: 'Recepción y resguardo de cooperaciones.' },
      { id: 4, area: 'Iglesia', nombre: 'Tequitlato', descripcion: 'Organización de actividades y celebraciones religiosas.' },
      { id: 5, area: 'Iglesia', nombre: 'Fiscal', descripcion: 'Resguardo y coordinación del templo.' },
      { id: 6, area: 'Escuela (por confirmar)', nombre: 'Vocal de Padres de Familia', descripcion: 'Sujeto a validación en la visita municipal.' },
    ],
    tequios: [
      { id: 'TEQ-014', nombre: 'Limpieza de camino principal', area: 'Caminos y accesos', fecha: '26 dic 2026', hora: '07:00 h', lugar: 'Acceso norte', asistentes: 0, total: 7, estado: 'Programado' },
      { id: 'TEQ-013', nombre: 'Limpieza de camino al panteón', area: 'Caminos y accesos', fecha: '28 nov 2026', hora: '07:00 h', lugar: 'Barrio Centro', asistentes: 6, total: 7, estado: 'Realizado' },
      { id: 'TEQ-012', nombre: 'Mantenimiento de plaza y quiosco', area: 'Plaza y centro', fecha: '12 sep 2026', hora: '08:00 h', lugar: 'Explanada Municipal', asistentes: 5, total: 7, estado: 'Realizado' },
      { id: 'TEQ-011', nombre: 'Desazolve de red de agua', area: 'Agua potable', fecha: '05 sep 2026', hora: '07:30 h', lugar: 'Segunda Sección', asistentes: 5, total: 7, estado: 'Realizado' },
    ],
    festividades: [
      { id: 1, nombre: 'Fiesta Patronal', anio: 2026, fecha: 'Agosto 2026', meta: 35000 },
      { id: 2, nombre: 'Día de Muertos', anio: 2026, fecha: 'Octubre–Noviembre 2026', meta: 12000 },
      { id: 3, nombre: 'Posadas', anio: 2026, fecha: 'Diciembre 2026', meta: 8000 },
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
          asambleasAsistidas: 3,
          asambleasTotal: 4,
          tequiosAsistidos: 3,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '28 nov 2026', evento: 'Tequio — Limpieza de camino', tipo: 'Tequio', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Faltante' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '12 sep 2026', evento: 'Tequio — Mantenimiento plaza', tipo: 'Tequio', estado: 'Presente' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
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
          asambleasAsistidas: 3,
          asambleasTotal: 4,
          tequiosAsistidos: 2,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Faltante' },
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
          asambleasAsistidas: 4,
          asambleasTotal: 4,
          tequiosAsistidos: 3,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
        ],
        cooperaciones: [
          { modalidad: 'Efectivo', festividad: 'Fiesta Patronal', monto: 900, fecha: '10 ago 2026', recibio: 'Tesorero Comisión' },
        ],
        apoyos: [
          { modalidad: 'Trabajo', festividad: 'Fiesta Patronal', descripcion: 'Desazolve de canaleta', fecha: '05 sep 2026' },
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
          asambleasAsistidas: 3,
          asambleasTotal: 4,
          tequiosAsistidos: 2,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Faltante' },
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
          asambleasAsistidas: 0,
          asambleasTotal: 4,
          tequiosAsistidos: 1,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Faltante' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Faltante' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Faltante' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Faltante' },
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
          asambleasAsistidas: 4,
          asambleasTotal: 4,
          tequiosAsistidos: 3,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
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
          asambleasAsistidas: 4,
          asambleasTotal: 4,
          tequiosAsistidos: 2,
          tequiosTotal: 3,
        },
        asistenciasRecientes: [
          { fecha: '20 dic 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '15 oct 2026', evento: 'Asamblea Extraordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '20 sep 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
          { fecha: '02 ago 2026', evento: 'Asamblea General Ordinaria', tipo: 'Asamblea', estado: 'Presente' },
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
      { mes: 'Jul', asambleas: 71, tequios: 57 },
      { mes: 'Ago', asambleas: 57, tequios: 71 },
      { mes: 'Sep', asambleas: 86, tequios: 71 },
      { mes: 'Oct', asambleas: 71, tequios: 71 },
      { mes: 'Nov', asambleas: 71, tequios: 86 },
      { mes: 'Dic', asambleas: 86, tequios: 86 },
    ],
    // Totales acumulados globales de muestra para tarjetas KPI de Reportes
    reportesKpiBase: {
      asistenciaAsambleasPct: 75,
      asistenciaTequiosPct: 76,
      efectivoTotal: 7600,
      efectivoRegistros: 8,
      apoyosRegistros: 8,
    },
  }
}

function loadState() {
  const defaults = createDefaultState()
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (!Array.isArray(parsed.festividades)) {
        parsed.festividades = defaults.festividades
      }
      if (!Array.isArray(parsed.historialAsambleas)) {
        parsed.historialAsambleas = defaults.historialAsambleas
      }
      if (!Array.isArray(parsed.catalogoCargos)) {
        parsed.catalogoCargos = defaults.catalogoCargos
      }
      if (!Array.isArray(parsed.tequios)) {
        parsed.tequios = defaults.tequios
      }
      if (!Array.isArray(parsed.usuarios)) {
        parsed.usuarios = defaults.usuarios
      }
      parsed.configMuni = {
        ...defaults.configMuni,
        ...(parsed.configMuni && typeof parsed.configMuni === 'object' ? parsed.configMuni : {}),
      }
      if (typeof parsed.nextAsambleaNumber !== 'number') {
        parsed.nextAsambleaNumber = defaults.nextAsambleaNumber
      }
      if (typeof parsed.nextCitatorioNumber !== 'number') {
        parsed.nextCitatorioNumber = defaults.nextCitatorioNumber
      }
      if (typeof parsed.nextTequioNumber !== 'number') {
        const maxNum = parsed.tequios.reduce((max, t) => {
          const match = String(t.id || '').match(/(\d+)$/)
          return Math.max(max, match ? Number(match[1]) : 0)
        }, 14)
        parsed.nextTequioNumber = maxNum + 1
      }
      // Alinea el apoyo previo de SBC-0141 si ya estaba guardado en localStorage
      if (Array.isArray(parsed.citizens)) {
        const c0141 = parsed.citizens.find((c) => c.id === 'SBC-0141')
        if (c0141 && Array.isArray(c0141.apoyos)) {
          c0141.apoyos.forEach((a) => {
            if (a.festividad === 'Tequio anual') {
              a.festividad = 'Fiesta Patronal'
            }
          })
        }
      }
      return { ...defaults, ...parsed }
    }
  } catch {
    // Si falla la lectura local, se restaura el estado base
  }
  return defaults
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

function formatFechaHoyCorta() {
  const hoy = new Date()
  return `${String(hoy.getDate()).padStart(2, '0')} ${MESES_CORTOS[hoy.getMonth()]} ${hoy.getFullYear()}`
}

function formatFechaDesdeIso(fechaStr) {
  const raw = String(fechaStr || '').trim()
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return raw || formatFechaHoyCorta()
  const [, y, m, d] = match
  const mes = MESES_CORTOS[Number(m) - 1]
  return mes ? `${d} ${mes} ${y}` : raw
}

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

  function addFestividad(payload) {
    const nombre = String(payload.nombre || '').trim()
    if (!nombre) {
      return { ok: false, message: 'El nombre de la festividad es obligatorio.' }
    }

    const existe = state.festividades.some(
      (f) => f.nombre.toLowerCase() === nombre.toLowerCase()
    )
    if (existe) {
      return { ok: false, message: `Ya existe una festividad llamada "${nombre}".` }
    }

    const nextId = state.festividades.length
      ? Math.max(...state.festividades.map((f) => Number(f.id) || 0)) + 1
      : 1

    const nueva = {
      id: nextId,
      nombre,
      anio: Number(payload.anio) || new Date().getFullYear(),
      fecha: String(payload.fecha || '').trim() || 'Por definir',
      meta: Math.max(0, Number(payload.meta) || 0),
    }

    state.festividades.push(nueva)
    return { ok: true, festividad: nueva }
  }

  function addCatalogoCargo(payload) {
    const nombre = String(payload.nombre || '').trim()
    const area = String(payload.area || 'Ayuntamiento').trim()
    if (!nombre) {
      return { ok: false, message: 'El nombre del cargo es obligatorio.' }
    }

    const existe = state.catalogoCargos.some(
      (c) => c.area === area && c.nombre.toLowerCase() === nombre.toLowerCase()
    )
    if (existe) {
      return { ok: false, message: `El cargo "${nombre}" ya existe en ${area}.` }
    }

    const nextId = state.catalogoCargos.length
      ? Math.max(...state.catalogoCargos.map((c) => Number(c.id) || 0)) + 1
      : 1

    const nuevo = {
      id: nextId,
      area,
      nombre,
      descripcion: String(payload.descripcion || '').trim() || 'Sin descripción.',
    }

    state.catalogoCargos.push(nuevo)
    return { ok: true, cargo: nuevo }
  }

  function addTequio(payload) {
    const nombre = String(payload.nombre || '').trim()
    if (!nombre) {
      return { ok: false, message: 'El nombre o actividad del tequio es obligatorio.' }
    }

    const id = `TEQ-${String(state.nextTequioNumber).padStart(3, '0')}`
    state.nextTequioNumber += 1

    const nuevo = {
      id,
      nombre,
      area: String(payload.area || 'Caminos y accesos').trim(),
      fecha: formatFechaDesdeIso(payload.fecha),
      hora: String(payload.hora || '').trim() || '07:00 h',
      lugar: String(payload.lugar || '').trim() || 'Por definir',
      asistentes: 0,
      total: totalPadronActivo.value,
      estado: 'Programado',
    }

    state.tequios.unshift(nuevo)
    return { ok: true, tequio: nuevo }
  }

  function finalizarTequio(tequioId, asistentesIds) {
    const tequio = state.tequios.find((t) => t.id === tequioId)
    if (!tequio) return { ok: false, message: 'No se encontró el tequio.' }

    const presentes = Array.isArray(asistentesIds) ? asistentesIds : []
    tequio.asistentes = presentes.length
    tequio.total = totalPadronActivo.value
    tequio.estado = 'Realizado'

    // Actualiza el historial individual de cada ciudadano
    state.citizens.forEach((c) => {
      const fue = presentes.includes(c.id)
      c.asistenciaResumen2026.tequiosTotal += 1
      if (fue) {
        c.asistenciaResumen2026.tequiosAsistidos += 1
      }
      c.asistenciasRecientes.unshift({
        fecha: tequio.fecha,
        evento: `Tequio — ${tequio.nombre}`,
        tipo: 'Tequio',
        estado: fue ? 'Presente' : 'Faltante',
      })
    })

    return { ok: true, tequio }
  }

  function addUsuario(payload) {
    const nombre = String(payload.nombre || '').trim()
    const usuario = String(payload.usuario || '').trim()
    if (!nombre || !usuario) {
      return { ok: false, message: 'Captura nombre y usuario para agregar la cuenta.' }
    }

    const existe = state.usuarios.some(
      (u) => u.usuario.toLowerCase() === usuario.toLowerCase()
    )
    if (existe) {
      return { ok: false, message: `El usuario "${usuario}" ya está registrado.` }
    }

    const nextId = state.usuarios.length
      ? Math.max(...state.usuarios.map((u) => Number(u.id) || 0)) + 1
      : 1

    const nuevo = {
      id: nextId,
      nombre,
      usuario,
      rol: payload.rol || 'Solo padrón y pase de lista',
      estado: 'Activo',
    }

    state.usuarios.push(nuevo)
    return { ok: true, usuario: nuevo }
  }

  function updateConfigMuni(payload) {
    state.configMuni.municipio = String(payload.municipio || '').trim() || state.configMuni.municipio
    state.configMuni.dependencia = String(payload.dependencia || '').trim() || state.configMuni.dependencia
    state.configMuni.enlace = String(payload.enlace || '').trim() || state.configMuni.enlace
    state.configMuni.periodo = String(payload.periodo || '').trim() || state.configMuni.periodo
    return { ok: true, configMuni: state.configMuni }
  }

  function iniciarNuevaAsamblea(payload) {
    const tipo = String(payload.tipo || '').trim() || 'Asamblea General Ordinaria'
    const lugar = String(payload.lugar || '').trim() || 'Explanada Municipal'
    const fecha = String(payload.fecha || '').trim() || formatFechaHoyCorta()
    const hora = String(payload.hora || '').trim() || '10:00 h'
    const modalidad =
      payload.modalidad ||
      (tipo.toLowerCase().includes('extraordinaria') ? 'Extraordinaria' : 'Ordinaria')
    const mensajeCitatorio =
      String(payload.mensajeCitatorio || '').trim() ||
      'Se convoca con carácter obligatorio para pase de lista y asuntos generales de la comunidad.'

    // Archiva la asamblea actual antes de crear la nueva
    state.historialAsambleas.unshift({
      ...state.asambleaActiva,
      acuerdos: state.acuerdos.map((a) => ({ ...a })),
      presentesFinal: presentesAsamblea.value,
      totalPadronFinal: totalPadronActivo.value,
    })

    const anio = new Date().getFullYear()
    const numAsm = String(state.nextAsambleaNumber).padStart(3, '0')
    const numCit = String(state.nextCitatorioNumber).padStart(3, '0')
    state.nextAsambleaNumber += 1
    state.nextCitatorioNumber += 1

    state.asambleaActiva = {
      id: `ASM-${anio}-${numAsm}`,
      actaFolio: `ACTA-${anio}-${numAsm}`,
      citatorioFolio: `CIT-${anio}-${numCit}`,
      tipo,
      modalidad,
      fecha,
      fechaEmisionCitatorio: formatFechaHoyCorta(),
      hora,
      horaCierre: '',
      lugar,
      estatusActa: 'En redacción',
      mensajeCitatorio,
    }

    if (payload.reiniciarLista !== false) {
      state.acuerdos = []
      state.extraPresentesAsamblea = 0
      state.extraCitatorios = {
        entregados: 0,
        pendientes: state.extraPadronTotal,
        noEncontrados: 0,
      }
      state.citizens.forEach((c) => {
        c.asistenciaActual = false
        c.horaRegistro = null
        c.citatorio = {
          estatus: 'Pendiente',
          topil:
            c.residencia === 'Vive fuera de la comunidad'
              ? 'Sin asignar (fuera)'
              : 'Por asignar',
        }
      })
    }

    return { ok: true, asamblea: state.asambleaActiva }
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
    addFestividad,
    addCatalogoCargo,
    addTequio,
    addUsuario,
    updateConfigMuni,
    iniciarNuevaAsamblea,
    resetDemo,
    fullName,
    formatCurrency,
    finalizarTequio,
  }
}