import referenciasJson from '../data/vdr-referencias-oficiales.json';

export type GrupoEtarioId =
  | '0-6m'
  | '7-12m'
  | '1-3y'
  | '4-8y'
  | '9-13y'
  | '14-18y'
  | '19-30y'
  | '31-50y'
  | '51-70y'
  | '70+y';

export type SexoBiologico = 'masculino' | 'femenino';

export type NivelActividadPal = 'inactivo' | 'poco_activo' | 'activo' | 'muy_activo';

export interface FuenteOficialInfo {
  id: string;
  etiqueta: string;
  descripcion: string;
  url: string;
}

export interface NivelPalOption {
  id: NivelActividadPal;
  etiqueta: string;
  descripcion: string;
}

export interface GrupoEtarioOption {
  id: GrupoEtarioId;
  etiqueta: string;
  edadMin: number;
  edadMax: number | null;
  edadTipicaAnios: number;
  usaPal: boolean;
}

interface EcuacionLineal {
  intercepto: number;
  coefEdad: number;
  coefTallaCm: number;
  coefPesoKg: number;
}

interface BloqueMenores3Anios extends EcuacionLineal {
  crecimiento: Record<'0-6m' | '7-12m' | '1-3y', number>;
}

interface BloquePediatrico extends Record<NivelActividadPal, EcuacionLineal> {
  crecimientoPorEdad: Record<'3' | '4-8' | '9-13' | '14-18', number>;
}

interface GrupoSexoData {
  pesoReferenciaKg: number;
  tallaReferenciaCm: number;
  proteinaGPorKg: number;
  carbohidratosBase:
    | { modo: 'fijo'; gramos: number }
    | { modo: 'amdr'; porcentajeEnergia: number; minimoG: number };
  grasasBase:
    | { modo: 'fijo'; gramos: number }
    | { modo: 'amdr'; porcentajeEnergia: number };
  aminoacidosMgPorKg: Record<string, number>;
  valoresFijos: Record<string, number>;
  sodioCdrrMaxMg: number | null;
  noEsencialesReglas: {
    grasasSaturadasPctE: number | null;
    grasasTransPctE: number | null;
    azucaresAnadidos: 'cero' | 'oms_menor_2y_cero' | 'oms_10';
    alcohol: number;
    cafeinaModo: 'cero' | 'efsa_3mg_kg' | 'adulto_400';
  };
  ulConservadores: Record<string, number>;
}

interface GrupoEtarioJsonEntry extends GrupoEtarioOption {
  porSexo: Record<SexoBiologico, GrupoSexoData>;
}

interface ReferenciasOficialesSchema {
  metadata: {
    version: string;
    esquemaNutrientes: number;
    nota: string;
    fuentesOficiales: FuenteOficialInfo[];
  };
  nivelesPal: NivelPalOption[];
  ecuacionesEerNasem2023: {
    menores3Anios: Record<SexoBiologico, BloqueMenores3Anios>;
    pediatrico3a18: Record<SexoBiologico, BloquePediatrico>;
    adultos19Mas: Record<SexoBiologico, Record<NivelActividadPal, EcuacionLineal>>;
  };
  gruposEtarios: GrupoEtarioJsonEntry[];
}

const DATA = referenciasJson as ReferenciasOficialesSchema;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const GRUPOS_MAP: Record<string, GrupoEtarioJsonEntry> = Object.create(null);
for (const grupo of DATA.gruposEtarios) {
  if (grupo && typeof grupo.id === 'string' && !FORBIDDEN_KEYS.has(grupo.id)) {
    GRUPOS_MAP[grupo.id] = grupo;
  }
}

export const VDR_OFFICIAL_ALLOWED_DOMAINS: readonly string[] = [
  'www.canada.ca',
  'www.nal.usda.gov',
  'www.nationalacademies.org',
  'multimedia.efsa.europa.eu',
  'www.efsa.europa.eu',
  'www.who.int',
  'ods.od.nih.gov',
];

export function esUrlFuenteVdrSegura(url: string | undefined): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    return VDR_OFFICIAL_ALLOWED_DOMAINS.some((allowed) => host === allowed);
  } catch {
    return false;
  }
}

export const FUENTES_OFICIALES_VDR: readonly FuenteOficialInfo[] =
  DATA.metadata.fuentesOficiales.filter((fuente) => esUrlFuenteVdrSegura(fuente?.url));
export const NIVELES_PAL_OFICIALES: readonly NivelPalOption[] = DATA.nivelesPal;
export const GRUPOS_ETARIOS_OFICIALES: readonly GrupoEtarioOption[] = DATA.gruposEtarios.map(
  ({ id, etiqueta, edadMin, edadMax, edadTipicaAnios, usaPal }) => ({
    id,
    etiqueta,
    edadMin,
    edadMax,
    edadTipicaAnios,
    usaPal,
  }),
);

export const PAL_POR_DEFECTO: NivelActividadPal = 'poco_activo';
export const SEXO_POR_DEFECTO: SexoBiologico = 'masculino';

function clampNumero(valor: number, min: number, max: number, fallback: number): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return fallback;
  return Math.min(max, Math.max(min, valor));
}

function redondearDos(valor: number): number {
  return Math.round(valor * 100) / 100;
}

function redondearTres(valor: number): number {
  return Math.round(valor * 1000) / 1000;
}

function obtenerGrupoEntry(grupoId: GrupoEtarioId): GrupoEtarioJsonEntry {
  return Object.hasOwn(GRUPOS_MAP, grupoId) ? GRUPOS_MAP[grupoId] : GRUPOS_MAP['19-30y'];
}

export function esGrupoEtarioValido(clave: string): clave is GrupoEtarioId {
  return typeof clave === 'string' && !FORBIDDEN_KEYS.has(clave) && Object.hasOwn(GRUPOS_MAP, clave);
}

export function esSexoValido(clave: string): clave is SexoBiologico {
  return clave === 'masculino' || clave === 'femenino';
}

export function esPalValido(clave: string): clave is NivelActividadPal {
  return (
    clave === 'inactivo' ||
    clave === 'poco_activo' ||
    clave === 'activo' ||
    clave === 'muy_activo'
  );
}

export function mapearEdadAGrupoEtario(edad: number | null | undefined): GrupoEtarioId {
  if (typeof edad !== 'number' || !Number.isFinite(edad) || edad < 0 || edad > 120) {
    return '19-30y';
  }
  if (edad < 1) return '0-6m';
  if (edad <= 3) return '1-3y';
  if (edad <= 8) return '4-8y';
  if (edad <= 13) return '9-13y';
  if (edad <= 18) return '14-18y';
  if (edad <= 30) return '19-30y';
  if (edad <= 50) return '31-50y';
  if (edad <= 70) return '51-70y';
  return '70+y';
}

export function resolverEdadParaCalculo(
  grupoId: GrupoEtarioId,
  edadPerfil?: number | null,
): number {
  const entry = obtenerGrupoEntry(grupoId);
  if (typeof edadPerfil === 'number' && Number.isFinite(edadPerfil) && edadPerfil >= 0) {
    if (grupoId === '0-6m' || grupoId === '7-12m') {
      return entry.edadTipicaAnios;
    }
    const maxEdad = entry.edadMax ?? 120;
    if (edadPerfil >= entry.edadMin && edadPerfil <= maxEdad) {
      return edadPerfil;
    }
  }
  return entry.edadTipicaAnios;
}

export function usaPalParaCalculo(
  grupoId: GrupoEtarioId,
  edadPerfil?: number | null,
): boolean {
  if (grupoId === '0-6m' || grupoId === '7-12m') return false;
  const edadEfectiva = resolverEdadParaCalculo(grupoId, edadPerfil);
  return edadEfectiva >= 3;
}

export function obtenerAntropometriaReferencia(
  grupoId: GrupoEtarioId,
  sexo: SexoBiologico,
): { pesoKg: number; tallaCm: number; usaPalPorDefecto: boolean } {
  const entry = obtenerGrupoEntry(grupoId);
  const sexoSafe = esSexoValido(sexo) ? sexo : SEXO_POR_DEFECTO;
  const datos = entry.porSexo[sexoSafe];
  return {
    pesoKg: datos.pesoReferenciaKg,
    tallaCm: datos.tallaReferenciaCm,
    usaPalPorDefecto: entry.usaPal,
  };
}

export function calcularEerNasem2023(params: {
  grupoId: GrupoEtarioId;
  sexo: SexoBiologico;
  pal: NivelActividadPal;
  pesoKg: number;
  tallaCm: number;
  edadAnios?: number | null;
}): number {
  const sexoSafe = esSexoValido(params.sexo) ? params.sexo : SEXO_POR_DEFECTO;
  const palSafe = esPalValido(params.pal) ? params.pal : PAL_POR_DEFECTO;
  const ref = obtenerAntropometriaReferencia(params.grupoId, sexoSafe);
  const peso = clampNumero(params.pesoKg, 2, 300, ref.pesoKg);
  const talla = clampNumero(params.tallaCm, 40, 240, ref.tallaCm);
  const edad = resolverEdadParaCalculo(params.grupoId, params.edadAnios);

  if (edad < 3) {
    const eq = DATA.ecuacionesEerNasem2023.menores3Anios[sexoSafe];
    const tramoCrec: '0-6m' | '7-12m' | '1-3y' =
      params.grupoId === '0-6m' || params.grupoId === '7-12m' ? params.grupoId : '1-3y';
    const crecimiento = eq.crecimiento[tramoCrec] ?? 0;
    const raw =
      eq.intercepto + eq.coefEdad * edad + eq.coefTallaCm * talla + eq.coefPesoKg * peso + crecimiento;
    return Math.max(200, Math.round(raw));
  }

  if (edad < 19) {
    const bloque = DATA.ecuacionesEerNasem2023.pediatrico3a18[sexoSafe];
    const eq = bloque[palSafe];
    let tramoCrec: '3' | '4-8' | '9-13' | '14-18' = '14-18';
    if (edad < 4) tramoCrec = '3';
    else if (edad <= 8) tramoCrec = '4-8';
    else if (edad <= 13) tramoCrec = '9-13';
    const crecimiento = bloque.crecimientoPorEdad[tramoCrec] ?? 0;
    const raw =
      eq.intercepto + eq.coefEdad * edad + eq.coefTallaCm * talla + eq.coefPesoKg * peso + crecimiento;
    return Math.max(400, Math.round(raw));
  }

  const eqAdulto = DATA.ecuacionesEerNasem2023.adultos19Mas[sexoSafe][palSafe];
  const raw =
    eqAdulto.intercepto +
    eqAdulto.coefEdad * edad +
    eqAdulto.coefTallaCm * talla +
    eqAdulto.coefPesoKg * peso;
  return Math.max(600, Math.round(raw));
}

export function obtenerLimitesUlConservadores(
  grupoId: GrupoEtarioId,
  sexo: SexoBiologico,
): Record<string, number> {
  const entry = obtenerGrupoEntry(grupoId);
  const sexoSafe = esSexoValido(sexo) ? sexo : SEXO_POR_DEFECTO;
  const copia: Record<string, number> = {};
  for (const [clave, valor] of Object.entries(entry.porSexo[sexoSafe].ulConservadores)) {
    if (FORBIDDEN_KEYS.has(clave)) continue;
    if (typeof valor === 'number' && Number.isFinite(valor) && valor >= 0) {
      copia[clave] = valor;
    }
  }
  return copia;
}

export function obtenerCdrrSodioPorGrupo(
  grupoId: GrupoEtarioId,
  sexo: SexoBiologico = SEXO_POR_DEFECTO,
): number | null {
  const entry = obtenerGrupoEntry(grupoId);
  const sexoSafe = esSexoValido(sexo) ? sexo : SEXO_POR_DEFECTO;
  const maxMg = entry.porSexo[sexoSafe].sodioCdrrMaxMg;
  return typeof maxMg === 'number' && Number.isFinite(maxMg) ? maxMg : null;
}

export interface ResultadoVdrOficial {
  grupoId: GrupoEtarioId;
  grupoEtiqueta: string;
  sexo: SexoBiologico;
  pal: NivelActividadPal;
  usaPal: boolean;
  edadCalculo: number;
  pesoKg: number;
  tallaCm: number;
  eerKcal: number;
  cdrrSodioMaxMg: number | null;
  valores: Record<string, number>;
  ulConservadores: Record<string, number>;
}

export function generarRecomendacionVdrOficial(params: {
  grupoId: GrupoEtarioId;
  sexo: SexoBiologico;
  pal: NivelActividadPal;
  pesoKg?: number;
  tallaCm?: number;
  edadAnios?: number | null;
}): ResultadoVdrOficial {
  const entry = obtenerGrupoEntry(params.grupoId);
  const sexoSafe = esSexoValido(params.sexo) ? params.sexo : SEXO_POR_DEFECTO;
  const palSafe = esPalValido(params.pal) ? params.pal : PAL_POR_DEFECTO;
  const datos = entry.porSexo[sexoSafe];

  const peso = clampNumero(params.pesoKg ?? datos.pesoReferenciaKg, 2, 300, datos.pesoReferenciaKg);
  const talla = clampNumero(params.tallaCm ?? datos.tallaReferenciaCm, 40, 240, datos.tallaReferenciaCm);
  const edadCalculo = resolverEdadParaCalculo(entry.id, params.edadAnios);
  const usaPal = usaPalParaCalculo(entry.id, params.edadAnios);

  const eerKcal = calcularEerNasem2023({
    grupoId: entry.id,
    sexo: sexoSafe,
    pal: palSafe,
    pesoKg: peso,
    tallaCm: talla,
    edadAnios: edadCalculo,
  });

  const valores: Record<string, number> = {};
  valores['Energía'] = eerKcal;
  valores['Proteínas'] = Math.max(1, Math.round(peso * datos.proteinaGPorKg));

  if (datos.carbohidratosBase.modo === 'fijo') {
    valores['Carbohidratos'] = datos.carbohidratosBase.gramos;
  } else {
    const porEer = Math.round((eerKcal * datos.carbohidratosBase.porcentajeEnergia) / 4);
    valores['Carbohidratos'] = Math.max(datos.carbohidratosBase.minimoG, porEer);
  }

  if (datos.grasasBase.modo === 'fijo') {
    valores['Grasas totales'] = datos.grasasBase.gramos;
  } else {
    valores['Grasas totales'] = Math.max(
      1,
      Math.round((eerKcal * datos.grasasBase.porcentajeEnergia) / 9),
    );
  }

  for (const [aaNombre, mgPorKg] of Object.entries(datos.aminoacidosMgPorKg)) {
    if (FORBIDDEN_KEYS.has(aaNombre)) continue;
    valores[aaNombre] = Math.max(1, Math.round(peso * mgPorKg));
  }

  for (const [nutNombre, valFijo] of Object.entries(datos.valoresFijos)) {
    if (FORBIDDEN_KEYS.has(nutNombre)) continue;
    if (typeof valFijo === 'number' && Number.isFinite(valFijo)) {
      valores[nutNombre] = redondearTres(valFijo);
    }
  }

  // Nutrientes no esenciales (OMS 2023 y EFSA 2015)
  const reglas = datos.noEsencialesReglas;
  if (reglas.grasasSaturadasPctE !== null && edadCalculo >= 2) {
    valores['Grasas saturadas'] = redondearDos((eerKcal * reglas.grasasSaturadasPctE) / 9);
  }
  if (reglas.grasasTransPctE !== null && edadCalculo >= 2) {
    valores['Grasas trans'] = redondearDos((eerKcal * reglas.grasasTransPctE) / 9);
  }
  if (reglas.azucaresAnadidos === 'cero') {
    valores['Azúcares añadidos'] = 0;
  } else if (reglas.azucaresAnadidos === 'oms_menor_2y_cero') {
    valores['Azúcares añadidos'] = edadCalculo < 2 ? 0 : redondearDos((eerKcal * 0.1) / 4);
  } else {
    valores['Azúcares añadidos'] = redondearDos((eerKcal * 0.1) / 4);
  }
  valores['Alcohol (etanol)'] = reglas.alcohol;
  if (reglas.cafeinaModo === 'cero') {
    valores['Cafeína'] = 0;
  } else if (reglas.cafeinaModo === 'efsa_3mg_kg') {
    valores['Cafeína'] = Math.max(1, Math.round(peso * 3));
  } else {
    valores['Cafeína'] = 400;
  }

  return {
    grupoId: entry.id,
    grupoEtiqueta: entry.etiqueta,
    sexo: sexoSafe,
    pal: palSafe,
    usaPal,
    edadCalculo,
    pesoKg: peso,
    tallaCm: talla,
    eerKcal,
    cdrrSodioMaxMg: datos.sodioCdrrMaxMg,
    valores,
    ulConservadores: obtenerLimitesUlConservadores(entry.id, sexoSafe),
  };
}

export function detectarExcesosUl(
  vdr: Record<string, number>,
  ulConservadores: Record<string, number>,
): Record<string, { valor: number; ul: number }> {
  const excesos: Record<string, { valor: number; ul: number }> = {};
  for (const [nutriente, ul] of Object.entries(ulConservadores)) {
    if (FORBIDDEN_KEYS.has(nutriente) || !Object.hasOwn(vdr, nutriente)) continue;
    const valor = vdr[nutriente];
    if (typeof valor === 'number' && Number.isFinite(valor) && valor > ul) {
      excesos[nutriente] = { valor, ul };
    }
  }
  return excesos;
}
