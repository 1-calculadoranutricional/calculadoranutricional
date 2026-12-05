/**
 * Utilidades de fechas e historial para la Calculadora Nutricional.
 *
 * Todas las operaciones se realizan en la zona horaria LOCAL del dispositivo
 * (Argentina, España, México, etc.) para evitar el desplazamiento de 1 día provocado
 * por toISOString() en zonas horarias negativas o positivas respecto a UTC.
 *
 * Formato canónico: YYYY-MM-DD (idéntico al formato de Google Calendar y Firestore).
 */

const REGEX_FECHA_ISO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const MESES_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const DIAS_SEMANA_ES = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
];

/**
 * Devuelve la fecha local del dispositivo en formato 'YYYY-MM-DD'.
 */
export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Valida si una cadena tiene el formato 'YYYY-MM-DD' y representa una fecha del calendario válida.
 */
export function isValidDateString(str: string): boolean {
  if (typeof str !== 'string' || !REGEX_FECHA_ISO.test(str)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = str.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1900 || year > 2100) {
    return false;
  }

  const dateObj = new Date(year, month - 1, day);
  return (
    dateObj.getFullYear() === year &&
    dateObj.getMonth() === month - 1 &&
    dateObj.getDate() === day
  );
}

/**
 * Parsea una cadena 'YYYY-MM-DD' a un objeto Date local (a las 00:00:00 locales).
 * Evita 'new Date(str)' que el estándar JS interpreta como UTC a las 00:00:00.
 */
export function parseDateString(str: string): Date | null {
  if (!isValidDateString(str)) {
    return null;
  }
  const [year, month, day] = str.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Devuelve una descripción legible de la fecha en español:
 * Ej: "Viernes, 4 de diciembre de 2026" o si coincide con hoy: "Hoy, 4 de diciembre de 2026"
 */
export function formatDateReadable(fechaStr: string, fechaHoyStr?: string): string {
  const dateObj = parseDateString(fechaStr);
  if (!dateObj) {
    return fechaStr;
  }
  const hoyStr = fechaHoyStr || getLocalDateString();
  const esHoy = fechaStr === hoyStr;

  const diaSemana = DIAS_SEMANA_ES[dateObj.getDay()];
  const diaMes = dateObj.getDate();
  const mesNombre = MESES_ES[dateObj.getMonth()].toLowerCase();
  const anio = dateObj.getFullYear();

  if (esHoy) {
    return `Hoy, ${diaMes} de ${mesNombre}`;
  }
  return `${diaSemana}, ${diaMes} de ${mesNombre} de ${anio}`;
}

/**
 * Formato compacto para encabezados de mes: "Diciembre 2026"
 */
export function formatMonthYearHeader(year: number, monthIndex: number): string {
  const mes = MESES_ES[monthIndex] ?? '';
  return `${mes} ${year}`;
}

/**
 * Calcula los milisegundos restantes hasta la próxima medianoche local (con margen de seguridad).
 */
export function getMsUntilNextMidnight(now: Date = new Date()): number {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1, 0);
  const diff = tomorrow.getTime() - now.getTime();
  return Math.max(diff, 1000);
}

/**
 * Construye la clave unificada de almacenamiento para comida por fecha:
 * Formato: `${userKey}-${fecha}-${comida}`
 */
export function construirClaveComida(userKey: string, fecha: string, comida: string): string {
  return `${userKey}-${fecha}-${comida}`;
}

/**
 * Desglosa una clave de comida. Admite formato fechado `${userKey}-${YYYY-MM-DD}-${comida}`
 * y formato legado `${userKey}-${comida}` (donde fecha no viene incluida).
 */
export function desglosarClaveComida(
  clave: string
): { userKey: string; fecha?: string; comida: string; esFechada: boolean } | null {
  if (typeof clave !== 'string' || !clave) {
    return null;
  }

  // Comprobar formato fechado: userKey puede contener guiones o números
  // Estructura esperada: <userKey>-YYYY-MM-DD-<comida>
  const match = clave.match(/^(.+)-(\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))-([a-zA-Z0-9_]+)$/);
  if (match) {
    return {
      userKey: match[1],
      fecha: match[2],
      comida: match[3],
      esFechada: true
    };
  }

  // Formato legado: <userKey>-<comida>
  const lastDash = clave.lastIndexOf('-');
  if (lastDash > 0) {
    return {
      userKey: clave.slice(0, lastDash),
      comida: clave.slice(lastDash + 1),
      esFechada: false
    };
  }

  return null;
}

export interface CeldaCalendario {
  fechaStr: string;
  diaNumero: number;
  esMesActual: boolean;
  esHoy: boolean;
  esSeleccionada: boolean;
}

/**
 * Genera la grilla de días para el calendario mensual.
 * La semana inicia el Lunes (estándar hispanohablante / ISO 8601).
 * Completa semanas completas (múltiplo de 7 celdas).
 */
export function generarGrillaMes(
  year: number,
  monthIndex: number,
  fechaActivaStr: string,
  fechaHoyStr: string = getLocalDateString()
): CeldaCalendario[] {
  const primerDiaMes = new Date(year, monthIndex, 1);
  const ultimoDiaMes = new Date(year, monthIndex + 1, 0);

  // En JS: 0=Domingo, 1=Lunes, ..., 6=Sábado.
  // En lunes-primero: Lunes=0, ..., Domingo=6
  const diaSemanaPrimerDia = (primerDiaMes.getDay() + 6) % 7;
  const diasEnMes = ultimoDiaMes.getDate();

  const diasEnMesAnterior = new Date(year, monthIndex, 0).getDate();

  const celdas: CeldaCalendario[] = [];

  // Días previos de relleno (del mes anterior)
  for (let i = diaSemanaPrimerDia - 1; i >= 0; i--) {
    const diaNum = diasEnMesAnterior - i;
    const prevDate = new Date(year, monthIndex - 1, diaNum);
    const fechaStr = getLocalDateString(prevDate);
    celdas.push({
      fechaStr,
      diaNumero: diaNum,
      esMesActual: false,
      esHoy: fechaStr === fechaHoyStr,
      esSeleccionada: fechaStr === fechaActivaStr
    });
  }

  // Días del mes actual
  for (let dia = 1; dia <= diasEnMes; dia++) {
    const currDate = new Date(year, monthIndex, dia);
    const fechaStr = getLocalDateString(currDate);
    celdas.push({
      fechaStr,
      diaNumero: dia,
      esMesActual: true,
      esHoy: fechaStr === fechaHoyStr,
      esSeleccionada: fechaStr === fechaActivaStr
    });
  }

  // Días posteriores de relleno (del mes siguiente) para completar múltiplos de 7
  const sobrantes = (7 - (celdas.length % 7)) % 7;
  for (let dia = 1; dia <= sobrantes; dia++) {
    const nextDate = new Date(year, monthIndex + 1, dia);
    const fechaStr = getLocalDateString(nextDate);
    celdas.push({
      fechaStr,
      diaNumero: dia,
      esMesActual: false,
      esHoy: fechaStr === fechaHoyStr,
      esSeleccionada: fechaStr === fechaActivaStr
    });
  }

  return celdas;
}

export type EstadoResumenCalendario = 'verde' | 'amarillo' | 'rojo';

/**
 * Evalúa el estado de cumplimiento diario del Resumen Total para marcar el día en el calendario.
 * Replica los umbrales de colorPorcentajeVDR(p, 100, false) de TotalSection:
 * - Requiere al menos 2 comidas registradas (visibilidad de Resumen Total), totalKcal > 0 y vdrEnergia > 0.
 * - 95% a 105% -> 'verde'
 * - 90% a <95% o >105% a 110% -> 'amarillo'
 * - <90% o >110% -> 'rojo'
 */
export function evaluarEstadoResumenCalendario(
  totalKcal: number,
  vdrEnergia: number,
  comidasCount: number,
): EstadoResumenCalendario | null {
  if (
    comidasCount < 2 ||
    !Number.isFinite(totalKcal) ||
    totalKcal <= 0 ||
    !Number.isFinite(vdrEnergia) ||
    vdrEnergia <= 0
  ) {
    return null;
  }

  const porcentajeDisplay = ((totalKcal / vdrEnergia) * 100).toFixed(1);
  const p = parseFloat(porcentajeDisplay) || 0;
  if (p <= 0) return null;
  if (p >= 95 && p <= 105) return 'verde';
  if ((p >= 90 && p < 95) || (p > 105 && p <= 110)) return 'amarillo';
  return 'rojo';
}

