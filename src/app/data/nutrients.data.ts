import { CategoriaGrupo, NutrienteInfo, NutrientePlano } from '../models/nutrition.model';
import nutrientsJson from './nutrients.json';

export const COMIDAS: string[] = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];

export const CATEGORIAS: string[] = [
  'Alimentos infantiles y fórmulas',
  'Alternativas vegetales',
  'Azúcares y dulces',
  'Bebidas',
  'Carnes',
  'Cereales',
  'Condimentos y especias',
  'Frutas',
  'Frutos secos y semillas',
  'Grasas y aceites',
  'Hongos y algas',
  'Huevos',
  'Lácteos',
  'Legumbres',
  'Pescados y mariscos',
  'Platos preparados',
  'Salsas, caldos y aderezos',
  'Snacks y aperitivos',
  'Suplementos nutricionales',
  'Tubérculos y raíces',
  'Verduras',
];

export const CATEGORIAS_ESTRUCTURA: CategoriaGrupo[] = [
  {
    categoria: 'Alimentos infantiles y fórmulas',
    subcategorias: [
      'Cereales infantiles',
      'Fórmulas lácteas infantiles',
      'Papillas y purés infantiles',
    ],
  },
  {
    categoria: 'Alternativas vegetales',
    subcategorias: [
      'Análogos cárnicos vegetales',
      'Bebidas vegetales',
      'Quesos y yogures vegetales',
    ],
  },
  {
    categoria: 'Azúcares y dulces',
    subcategorias: [
      'Azúcares, miel y jarabes',
      'Chocolates y cacao',
      'Golosinas y confitería',
      'Helados y postres fríos',
      'Mermeladas y jaleas',
    ],
  },
  {
    categoria: 'Bebidas',
    subcategorias: [
      'Agua e infusiones',
      'Bebidas alcohólicas',
      'Bebidas deportivas y energizantes',
      'Jugos y néctares',
      'Refrescos y bebidas azucaradas',
    ],
  },
  {
    categoria: 'Carnes',
    subcategorias: [
      'Aves',
      'Caza y otras carnes',
      'Cerdo',
      'Embutidos y carnes procesadas',
      'Ovino y caprino',
      'Vacuno',
      'Vísceras y despojos',
    ],
  },
  {
    categoria: 'Cereales',
    subcategorias: [
      'Cereales de desayuno y copos',
      'Granos y arroces',
      'Harinas y sémolas',
      'Panes y panificados',
      'Pastas y fideos',
      'Pseudocereales',
      'Repostería y galletitas',
    ],
  },
  {
    categoria: 'Condimentos y especias',
    subcategorias: [
      'Especias y hierbas aromáticas',
      'Levaduras y polvo de hornear',
      'Sales y vinagres',
    ],
  },
  {
    categoria: 'Frutas',
    subcategorias: [
      'Cítricos',
      'Frutas de hueso y pepita',
      'Frutas desecadas',
      'Frutas tropicales',
      'Frutos rojos y bayas',
      'Melones y sandías',
    ],
  },
  {
    categoria: 'Frutos secos y semillas',
    subcategorias: [
      'Frutos secos',
      'Pastas y mantequillas de frutos secos',
      'Semillas oleaginosas',
    ],
  },
  {
    categoria: 'Grasas y aceites',
    subcategorias: [
      'Aceites vegetales',
      'Grasas animales',
      'Margarinas y grasas emulsionadas',
    ],
  },
  {
    categoria: 'Hongos y algas',
    subcategorias: [
      'Algas marinas',
      'Hongos y setas',
    ],
  },
  {
    categoria: 'Huevos',
    subcategorias: [
      'Clara de huevo',
      'Huevo entero',
      'Ovoproductos',
      'Yema de huevo',
    ],
  },
  {
    categoria: 'Lácteos',
    subcategorias: [
      'Cremas, natas y dulce de leche',
      'Leches',
      'Quesos',
      'Yogures y leches fermentadas',
    ],
  },
  {
    categoria: 'Legumbres',
    subcategorias: [
      'Legumbres frescas y brotes',
      'Legumbres secas y cocidas',
      'Soja y derivados',
    ],
  },
  {
    categoria: 'Pescados y mariscos',
    subcategorias: [
      'Conservas y procesados del mar',
      'Crustáceos',
      'Moluscos',
      'Pescados azules o grasos',
      'Pescados blancos o magros',
    ],
  },
  {
    categoria: 'Platos preparados',
    subcategorias: [
      'Comidas caseras y guisos',
      'Comidas rápidas y sándwiches',
      'Pizzas, tartas y empanadas',
      'Sopas y cremas',
    ],
  },
  {
    categoria: 'Salsas, caldos y aderezos',
    subcategorias: [
      'Aderezos y emulsiones',
      'Caldos y fondos',
      'Salsas cocidas y de mesa',
    ],
  },
  {
    categoria: 'Snacks y aperitivos',
    subcategorias: [
      'Barritas y mezclas energéticas',
      'Galletas saladas y crackers',
      'Snacks salados y extruidos',
    ],
  },
  {
    categoria: 'Suplementos nutricionales',
    subcategorias: [
      'Ácidos grasos y aceites funcionales',
      'Módulos y fórmulas enterales',
      'Proteínas y aminoácidos',
      'Vitaminas y minerales',
    ],
  },
  {
    categoria: 'Tubérculos y raíces',
    subcategorias: [
      'Féculas y almidones',
      'Raíces amiláceas',
      'Tubérculos',
    ],
  },
  {
    categoria: 'Verduras',
    subcategorias: [
      'Bulbos, raíces y tallos',
      'Crucíferas',
      'Hojas verdes',
      'Hortalizas de fruto',
      'Verduras en conserva y fermentadas',
    ],
  },
];

export const SUBCATEGORIAS_POR_CATEGORIA: Record<string, string[]> = Object.fromEntries(
  CATEGORIAS_ESTRUCTURA.map((g) => [g.categoria, g.subcategorias]),
);

export type ArbolNutrientes = Record<string, NutrienteInfo[] | Record<string, unknown>>;

export const NUTRIENTES: ArbolNutrientes = nutrientsJson as ArbolNutrientes;

export const VDR_BASE: Record<string, number> = {};

export const COLORES_VDR = {
  verde: 'var(--green)',
  amarillo: 'var(--yellow)',
  rojo: 'var(--red)',
  neutro: 'var(--text-secondary)',
};

export const DISTRIBUCION_VDR_BASE: Record<string, number> = {
  Desayuno: 25,
  Almuerzo: 25,
  Merienda: 25,
  Cena: 25,
  Total: 100,
};

export const NUTRIENTES_PLANOS: NutrientePlano[] = [];
export const NUTRIENTES_POR_ID: Record<string, NutrientePlano> = {};
export const NUTRIENTES_POR_NOMBRE: Record<string, NutrientePlano> = {};

function aplanar(obj: Record<string, unknown>, niveles: string[] = []): void {
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v)) {
      (v as NutrienteInfo[]).forEach((n) => {
        const plano: NutrientePlano = { ...n, niveles: [...niveles, k] };
        NUTRIENTES_PLANOS.push(plano);
        NUTRIENTES_POR_ID[plano.id] = plano;
        NUTRIENTES_POR_NOMBRE[plano.nombre] = plano;
      });
    } else if (typeof v === 'object' && v !== null) {
      aplanar(v as Record<string, unknown>, [...niveles, k]);
    }
  }
}

aplanar(NUTRIENTES);

const FORBIDDEN_NUTRIENT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const NOMBRE_SODIO = 'Sodio (Na)';

export const NUTRIENTES_LEGACY_ELIMINADOS: ReadonlySet<string> = new Set([
  'arginina',
  'Arginina',
  'glutamina',
  'Glutamina',
  'glicina',
  'Glicina',
  'prolina',
  'Prolina',
  'serina',
  'Serina',
  'taurina',
  'Taurina',
  'l_carnitina',
  'L-Carnitina',
  'mioinositol',
  'Mioinositol',
  'ara',
  'ARA (ácido araquidónico)',
  'colesterol',
  'Colesterol',
  'grasas_monoinsaturadas',
  'Grasas monoinsaturadas',
  'grasas_poliinsaturadas',
  'Grasas poliinsaturadas totales',
  'azucares_totales',
  'Azúcares totales',
  'fructosa',
  'Fructosa',
  'purinas',
  'Purinas',
  'oxalatos',
  'Oxalatos',
]);

const PARES_LEGACY_FUENTE: Readonly<Record<string, readonly [string, string]>> = {
  'Metionina + Cisteína': ['Metionina', 'Cisteína'],
  'Fenilalanina + Tirosina': ['Fenilalanina', 'Tirosina'],
  'EPA + DHA': ['EPA (ácido eicosapentaenoico)', 'DHA (ácido docosahexaenoico)'],
};

const CLAVE_LEGACY_A_PAR: Readonly<Record<string, string>> = {
  metionina: 'Metionina + Cisteína',
  Metionina: 'Metionina + Cisteína',
  cisteina: 'Metionina + Cisteína',
  Cisteína: 'Metionina + Cisteína',
  fenilalanina: 'Fenilalanina + Tirosina',
  Fenilalanina: 'Fenilalanina + Tirosina',
  tirosina: 'Fenilalanina + Tirosina',
  Tirosina: 'Fenilalanina + Tirosina',
  epa: 'EPA + DHA',
  'EPA (ácido eicosapentaenoico)': 'EPA + DHA',
  dha: 'EPA + DHA',
  'DHA (ácido docosahexaenoico)': 'EPA + DHA',
};

export function resolverNombreNutriente(clave: string): string {
  // Security: prevent Object.prototype keys (e.g. "constructor", "toString") from resolving as nutrients.
  return Object.hasOwn(NUTRIENTES_POR_ID, clave) ? NUTRIENTES_POR_ID[clave].nombre : clave;
}

export function esNutrienteSodio(clave: string): boolean {
  const resuelto = resolverNombreNutriente(clave);
  return resuelto === NOMBRE_SODIO || clave === 'sodio';
}

export function esNutrienteLimite(clave: string): boolean {
  const info = Object.hasOwn(NUTRIENTES_POR_NOMBRE, clave)
    ? NUTRIENTES_POR_NOMBRE[clave]
    : Object.hasOwn(NUTRIENTES_POR_ID, clave)
      ? NUTRIENTES_POR_ID[clave]
      : undefined;
  return Boolean(info?.esLimite);
}

/**
 * Normalizes a nutrient map (e.g. food composicion or user VDR) from legacy 70-nutrient schemas
 * to the 51-nutrient model safely (anti-prototype pollution, merges legacy pairs without double-counting,
 * and prunes removed non-DRI keys).
 */
export function migrarMapaNutrientesLegacy(
  origen: Record<string, number>,
): Record<string, number> {
  const resultado: Record<string, number> = {};
  const acumuladorPares: Record<string, number> = {};

  for (const [clave, valor] of Object.entries(origen)) {
    if (FORBIDDEN_NUTRIENT_KEYS.has(clave) || !Object.hasOwn(origen, clave)) continue;
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) continue;
    if (NUTRIENTES_LEGACY_ELIMINADOS.has(clave)) continue;

    if (Object.hasOwn(CLAVE_LEGACY_A_PAR, clave)) {
      const destinoPar = CLAVE_LEGACY_A_PAR[clave];
      acumuladorPares[destinoPar] = (acumuladorPares[destinoPar] || 0) + valor;
      continue;
    }

    const nombreResuelto = resolverNombreNutriente(clave);
    if (
      FORBIDDEN_NUTRIENT_KEYS.has(nombreResuelto) ||
      NUTRIENTES_LEGACY_ELIMINADOS.has(nombreResuelto) ||
      !Object.hasOwn(NUTRIENTES_POR_NOMBRE, nombreResuelto)
    ) {
      continue;
    }
    resultado[nombreResuelto] = valor;
  }

  for (const [destinoPar] of Object.entries(PARES_LEGACY_FUENTE)) {
    if (
      !Object.hasOwn(resultado, destinoPar) &&
      Object.hasOwn(acumuladorPares, destinoPar)
    ) {
      resultado[destinoPar] = Math.round(acumuladorPares[destinoPar] * 1e6) / 1e6;
    }
  }

  return resultado;
}


