export type NutriwikiDomainId =
  | 'fundamentos'
  | 'macronutrientes'
  | 'micronutrientes'
  | 'bioactivos'
  | 'sistemas'
  | 'ciclos-vida'
  | 'patologias';

export type NutriwikiLevel =
  | 'Estudiante'
  | 'Básico'
  | 'Intermedio'
  | 'Profesional'
  | 'Clínico';

export type NutriwikiLevelFilter =
  | 'all'
  | 'estudiante-basico'
  | 'intermedio'
  | 'profesional'
  | 'clinico';

export type NutriwikiNodeType =
  | 'Currículum'
  | 'Tabla Oficial'
  | 'Nutriente'
  | 'Bioactivo'
  | 'Sistema'
  | 'Ciclo de Vida'
  | 'Patología';

export interface NutriwikiClinicalSummary {
  poblacionSana: string;
  limiteSuperior: string;
  senalesAlerta: string;
  ajusteCalculadora: string;
}

export interface NutriwikiSourceRecord {
  id: string;
  organism: string;
  category: string;
  title: string;
  year: number;
  url: string;
}

export interface NutriwikiTarget {
  nodeId: string;
  anchor?: string;
}

export interface NutriwikiLevelFilterOption {
  id: NutriwikiLevelFilter;
  label: string;
}

export const NUTRIWIKI_ROOT_NODE_ID = 'fundamentos/guia-curricular-maestra';

export const NUTRIWIKI_DOMAIN_LABELS: Record<string, string> = {
  all: 'Todos',
  fundamentos: 'Fundamentos VDR',
  macronutrientes: 'Macronutrientes',
  micronutrientes: 'Micronutrientes',
  bioactivos: 'Bioactivos y Límites',
  sistemas: 'Sistemas Anatómicos',
  'ciclos-vida': 'Ciclos de Vida',
  patologias: 'Patologías y Clínica',
};

export const NUTRIWIKI_TYPE_COLOR_CLASS: Record<string, string> = {
  Currículum: 'nw-type-curriculum',
  'Tabla Oficial': 'nw-type-tabla',
  Nutriente: 'nw-type-nutriente',
  Bioactivo: 'nw-type-bioactivo',
  Sistema: 'nw-type-sistema',
  'Ciclo de Vida': 'nw-type-ciclo',
  Patología: 'nw-type-patologia',
};

export const NUTRIWIKI_DOMAIN_SECTOR_ANGLES: Record<string, number> = {
  fundamentos: -Math.PI * 0.85,
  macronutrientes: -Math.PI * 0.45,
  micronutrientes: -Math.PI * 0.08,
  bioactivos: Math.PI * 0.28,
  sistemas: Math.PI * 0.62,
  'ciclos-vida': Math.PI * 0.94,
  patologias: Math.PI * 1.24,
};

export const NUTRIWIKI_LEGEND_ITEMS = [
  { type: 'Currículum', label: 'Currículum', colorClass: 'nw-type-curriculum' },
  { type: 'Tabla Oficial', label: 'Tabla Oficial', colorClass: 'nw-type-tabla' },
  { type: 'Nutriente', label: 'Nutriente', colorClass: 'nw-type-nutriente' },
  { type: 'Bioactivo', label: 'Bioactivo / Límite', colorClass: 'nw-type-bioactivo' },
  { type: 'Sistema', label: 'Sistema', colorClass: 'nw-type-sistema' },
  { type: 'Ciclo de Vida', label: 'Ciclo de Vida', colorClass: 'nw-type-ciclo' },
  { type: 'Patología', label: 'Patología', colorClass: 'nw-type-patologia' },
] as const;

export const NUTRIWIKI_LEVEL_FILTER_OPTIONS: readonly NutriwikiLevelFilterOption[] = [
  { id: 'all', label: 'Todos' },
  { id: 'estudiante-basico', label: 'Estudiante / Básico' },
  { id: 'intermedio', label: 'Intermedio' },
  { id: 'profesional', label: 'Profesional' },
  { id: 'clinico', label: 'Clínico' },
];

export const OFFICIAL_NUTRITION_ALLOWED_DOMAINS: readonly string[] = [
  'www.who.int',
  'iris.who.int',
  'www.fao.org',
  'openknowledge.fao.org',
  'www.wcrf.org',
  'www.aicr.org',
  'nap.nationalacademies.org',
  'www.nationalacademies.org',
  'ods.od.nih.gov',
  'fdc.nal.usda.gov',
  'www.dietaryguidelines.gov',
  'multimedia.efsa.europa.eu',
  'www.efsa.europa.eu',
  'efsa.onlinelibrary.wiley.com',
  'www.nhs.uk',
  'www.gov.uk',
  'www.aesan.gob.es',
  'nutritionsource.hsph.harvard.edu',
  'lpi.oregonstate.edu',
  'diabetesjournals.org',
  'diabetes.org',
  'www.heart.org',
  'www.ahajournals.org',
  'www.espen.org',
  'kdigo.org',
  'www.thyroid.org',
];

export const NUTRIENTE_A_FICHA: Readonly<Record<string, NutriwikiTarget>> = {
  // Peso total
  Agua: { nodeId: 'macronutrientes/agua-e-hidratacion' },
  agua: { nodeId: 'macronutrientes/agua-e-hidratacion' },
  'Sólidos totales': { nodeId: 'macronutrientes/agua-e-hidratacion', anchor: 'sólidos-totales' },
  solidos_totales: { nodeId: 'macronutrientes/agua-e-hidratacion', anchor: 'sólidos-totales' },

  // Macronutrientes principales
  Energía: { nodeId: 'macronutrientes/bioenergetica-y-atwater' },
  energia: { nodeId: 'macronutrientes/bioenergetica-y-atwater' },
  Proteínas: { nodeId: 'macronutrientes/proteinas-y-calidad-proteica' },
  proteinas: { nodeId: 'macronutrientes/proteinas-y-calidad-proteica' },
  Carbohidratos: { nodeId: 'macronutrientes/carbohidratos-y-fibra-dietetica' },
  carbohidratos: { nodeId: 'macronutrientes/carbohidratos-y-fibra-dietetica' },
  'Grasas totales': { nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales' },
  grasas_totales: { nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales' },

  // Aminoácidos esenciales y pares oficiales DRI
  Histidina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  histidina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  Isoleucina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  isoleucina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  Leucina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  leucina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  Lisina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  lisina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  'Metionina + Cisteína': {
    nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri',
    anchor: 'pares-azufrados-y-aromáticos-en-las-tablas-dri',
  },
  metionina_cisteina: {
    nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri',
    anchor: 'pares-azufrados-y-aromáticos-en-las-tablas-dri',
  },
  'Fenilalanina + Tirosina': {
    nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri',
    anchor: 'pares-azufrados-y-aromáticos-en-las-tablas-dri',
  },
  fenilalanina_tirosina: {
    nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri',
    anchor: 'pares-azufrados-y-aromáticos-en-las-tablas-dri',
  },
  Treonina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  treonina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  Triptófano: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  triptofano: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  Valina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },
  valina: { nodeId: 'macronutrientes/aminoacidos-esenciales-y-pares-dri' },

  // Ácidos grasos esenciales y fibra
  'Omega 3 (ácido alfa-linolénico)': {
    nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales',
  },
  omega_3_ala: { nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales' },
  'Omega 6 (ácido linoleico)': {
    nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales',
  },
  omega_6_la: { nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales' },
  'EPA + DHA': {
    nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales',
    anchor: 'epa-y-dha-de-cadena-larga',
  },
  epa_dha: {
    nodeId: 'macronutrientes/lipidos-y-acidos-grasos-esenciales',
    anchor: 'epa-y-dha-de-cadena-larga',
  },
  'Fibra total': {
    nodeId: 'macronutrientes/carbohidratos-y-fibra-dietetica',
    anchor: 'fibra-dietética-soluble-e-insoluble',
  },
  fibra_total: {
    nodeId: 'macronutrientes/carbohidratos-y-fibra-dietetica',
    anchor: 'fibra-dietética-soluble-e-insoluble',
  },

  // Vitaminas liposolubles
  'Vitamina A': { nodeId: 'micronutrientes/vitaminas-a-y-d' },
  vitamina_a: { nodeId: 'micronutrientes/vitaminas-a-y-d' },
  'Vitamina D': {
    nodeId: 'micronutrientes/vitaminas-a-y-d',
    anchor: 'vitamina-d-colecalciferol-y-homeostasis-mineral',
  },
  vitamina_d: {
    nodeId: 'micronutrientes/vitaminas-a-y-d',
    anchor: 'vitamina-d-colecalciferol-y-homeostasis-mineral',
  },
  'Vitamina E': { nodeId: 'micronutrientes/vitaminas-e-y-k' },
  vitamina_e: { nodeId: 'micronutrientes/vitaminas-e-y-k' },
  'Vitamina K': {
    nodeId: 'micronutrientes/vitaminas-e-y-k',
    anchor: 'vitamina-k-coagulación-y-salud-ósea',
  },
  vitamina_k: {
    nodeId: 'micronutrientes/vitaminas-e-y-k',
    anchor: 'vitamina-k-coagulación-y-salud-ósea',
  },

  // Vitaminas hidrosolubles y colina
  'Vitamina C': { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  vitamina_c: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B1 (tiamina)': { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  vitamina_b1: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B2 (riboflavina)': { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  vitamina_b2: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B3 (niacina)': { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  vitamina_b3: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B5 (ácido pantoténico)': {
    nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico',
  },
  vitamina_b5: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B6 (piridoxina)': { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  vitamina_b6: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B7 (biotina)': { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  vitamina_b7: { nodeId: 'micronutrientes/vitamina-c-y-complejo-b-energetico' },
  'Vitamina B9 (folato)': { nodeId: 'micronutrientes/eje-metilacion-folato-b12-colina' },
  vitamina_b9: { nodeId: 'micronutrientes/eje-metilacion-folato-b12-colina' },
  'Vitamina B12 (cobalamina)': {
    nodeId: 'micronutrientes/eje-metilacion-folato-b12-colina',
    anchor: 'vitamina-b12-cobalamina-y-absorción-gástrica',
  },
  vitamina_b12: {
    nodeId: 'micronutrientes/eje-metilacion-folato-b12-colina',
    anchor: 'vitamina-b12-cobalamina-y-absorción-gástrica',
  },
  Colina: {
    nodeId: 'micronutrientes/eje-metilacion-folato-b12-colina',
    anchor: 'colina-y-metabolismo-de-un-carbono',
  },
  colina: {
    nodeId: 'micronutrientes/eje-metilacion-folato-b12-colina',
    anchor: 'colina-y-metabolismo-de-un-carbono',
  },

  // Minerales
  'Calcio (Ca)': { nodeId: 'micronutrientes/macrominerales-oseos-ca-p-mg' },
  calcio: { nodeId: 'micronutrientes/macrominerales-oseos-ca-p-mg' },
  'Fósforo (P)': {
    nodeId: 'micronutrientes/macrominerales-oseos-ca-p-mg',
    anchor: 'fósforo-p-y-carga-de-aditivos',
  },
  fosforo: {
    nodeId: 'micronutrientes/macrominerales-oseos-ca-p-mg',
    anchor: 'fósforo-p-y-carga-de-aditivos',
  },
  'Magnesio (Mg)': {
    nodeId: 'micronutrientes/macrominerales-oseos-ca-p-mg',
    anchor: 'magnesio-mg-y-cofactores-atp',
  },
  magnesio: {
    nodeId: 'micronutrientes/macrominerales-oseos-ca-p-mg',
    anchor: 'magnesio-mg-y-cofactores-atp',
  },
  'Sodio (Na)': { nodeId: 'micronutrientes/electrolitos-na-k-cl' },
  sodio: { nodeId: 'micronutrientes/electrolitos-na-k-cl' },
  'Potasio (K)': {
    nodeId: 'micronutrientes/electrolitos-na-k-cl',
    anchor: 'potasio-k-y-cociente-sodio-potasio',
  },
  potasio: {
    nodeId: 'micronutrientes/electrolitos-na-k-cl',
    anchor: 'potasio-k-y-cociente-sodio-potasio',
  },
  'Cloruro (Cl)': {
    nodeId: 'micronutrientes/electrolitos-na-k-cl',
    anchor: 'cloruro-cl-y-equilibrio-ácido-base',
  },
  cloruro: {
    nodeId: 'micronutrientes/electrolitos-na-k-cl',
    anchor: 'cloruro-cl-y-equilibrio-ácido-base',
  },
  'Hierro (Fe)': { nodeId: 'micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu' },
  hierro: { nodeId: 'micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu' },
  'Zinc (Zn)': {
    nodeId: 'micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu',
    anchor: 'zinc-zn-e-inmunidad',
  },
  zinc: {
    nodeId: 'micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu',
    anchor: 'zinc-zn-e-inmunidad',
  },
  'Cobre (Cu)': {
    nodeId: 'micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu',
    anchor: 'cobre-cu-y-antagonismo-con-zinc',
  },
  cobre: {
    nodeId: 'micronutrientes/oligoelementos-hematopoyeticos-fe-zn-cu',
    anchor: 'cobre-cu-y-antagonismo-con-zinc',
  },
  'Selenio (Se)': {
    nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo',
    anchor: 'selenio-se-y-selenoproteínas',
  },
  selenio: {
    nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo',
    anchor: 'selenio-se-y-selenoproteínas',
  },
  'Yodo (I)': { nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo' },
  yodo: { nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo' },
  'Manganeso (Mn)': {
    nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo',
    anchor: 'manganeso-mn-y-molibdeno-mo',
  },
  manganeso: {
    nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo',
    anchor: 'manganeso-mn-y-molibdeno-mo',
  },
  'Molibdeno (Mo)': {
    nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo',
    anchor: 'manganeso-mn-y-molibdeno-mo',
  },
  molibdeno: {
    nodeId: 'micronutrientes/oligoelementos-tiroideos-y-cofactores-i-se-mn-mo',
    anchor: 'manganeso-mn-y-molibdeno-mo',
  },

  // Nutrientes no esenciales / Límites OMS-EFSA
  'Grasas saturadas': { nodeId: 'bioactivos/grasas-saturadas-y-trans' },
  grasas_saturadas: { nodeId: 'bioactivos/grasas-saturadas-y-trans' },
  'Grasas trans': {
    nodeId: 'bioactivos/grasas-saturadas-y-trans',
    anchor: 'grasas-trans-industriales-y-rumiantes',
  },
  grasas_trans: {
    nodeId: 'bioactivos/grasas-saturadas-y-trans',
    anchor: 'grasas-trans-industriales-y-rumiantes',
  },
  'Azúcares añadidos': { nodeId: 'bioactivos/azucares-anadidos-alcohol-y-cafeina' },
  azucares_anadidos: { nodeId: 'bioactivos/azucares-anadidos-alcohol-y-cafeina' },
  'Alcohol (etanol)': {
    nodeId: 'bioactivos/azucares-anadidos-alcohol-y-cafeina',
    anchor: 'alcohol-etanol-y-posición-oms',
  },
  alcohol: {
    nodeId: 'bioactivos/azucares-anadidos-alcohol-y-cafeina',
    anchor: 'alcohol-etanol-y-posición-oms',
  },
  Cafeína: {
    nodeId: 'bioactivos/azucares-anadidos-alcohol-y-cafeina',
    anchor: 'cafeína-y-límites-efsa',
  },
  cafeina: {
    nodeId: 'bioactivos/azucares-anadidos-alcohol-y-cafeina',
    anchor: 'cafeína-y-límites-efsa',
  },
};

export function resolverFichaNutriente(nombreOId: string): NutriwikiTarget | null {
  const key = nombreOId.trim();
  if (!key) return null;
  if (Object.hasOwn(NUTRIENTE_A_FICHA, key)) {
    return NUTRIENTE_A_FICHA[key];
  }
  const lower = key.toLowerCase();
  if (Object.hasOwn(NUTRIENTE_A_FICHA, lower)) {
    return NUTRIENTE_A_FICHA[lower];
  }
  for (const [k, target] of Object.entries(NUTRIENTE_A_FICHA)) {
    if (k.toLowerCase() === lower) return target;
  }
  return null;
}

export function isOfficialNutritionUrl(
  rawUrl: string,
  allowedDomains: readonly string[] = OFFICIAL_NUTRITION_ALLOWED_DOMAINS,
): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (!host) return false;
    return allowedDomains.some((allowed) => host === allowed.toLowerCase());
  } catch {
    return false;
  }
}

export function matchesNutriwikiLevelFilter(
  levels: readonly string[] | undefined,
  filter: NutriwikiLevelFilter,
): boolean {
  if (filter === 'all') return true;
  if (!levels || levels.length === 0) return false;
  switch (filter) {
    case 'estudiante-basico':
      return levels.includes('Estudiante') || levels.includes('Básico');
    case 'intermedio':
      return levels.includes('Intermedio');
    case 'profesional':
      return levels.includes('Profesional');
    case 'clinico':
      return levels.includes('Clínico');
    default:
      return true;
  }
}

export function ordenarNodosCurriculo<T extends { id: string; order?: number }>(
  nodes: readonly T[],
): T[] {
  return [...nodes].sort((a, b) => {
    const oa = typeof a.order === 'number' && Number.isFinite(a.order) ? a.order : 9999;
    const ob = typeof b.order === 'number' && Number.isFinite(b.order) ? b.order : 9999;
    if (oa !== ob) return oa - ob;
    return a.id.localeCompare(b.id, 'es');
  });
}

export function obtenerVecinosSecuenciales<T extends { id: string; title: string; order?: number }>(
  nodes: readonly T[],
  currentId: string,
): { prev: T | null; next: T | null; position: number; total: number } {
  const ordered = ordenarNodosCurriculo(nodes);
  const idx = ordered.findIndex((n) => n.id === currentId);
  if (idx === -1) {
    return { prev: null, next: null, position: 0, total: ordered.length };
  }
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null,
    position: idx + 1,
    total: ordered.length,
  };
}
