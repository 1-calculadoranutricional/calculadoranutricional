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

export function resolverNombreNutriente(clave: string): string {
  // Security: prevent Object.prototype keys (e.g. "constructor", "toString") from resolving as nutrients.
  return Object.hasOwn(NUTRIENTES_POR_ID, clave) ? NUTRIENTES_POR_ID[clave].nombre : clave;
}

export function esNutrienteLimite(clave: string): boolean {
  const info = Object.hasOwn(NUTRIENTES_POR_NOMBRE, clave)
    ? NUTRIENTES_POR_NOMBRE[clave]
    : Object.hasOwn(NUTRIENTES_POR_ID, clave)
      ? NUTRIENTES_POR_ID[clave]
      : undefined;
  return Boolean(info?.esLimite);
}

export type PerfilLimitesId = 'adulto_sano' | 'control_lipidico' | 'estricto_cero';

export interface PerfilLimitesInfo {
  id: PerfilLimitesId;
  etiqueta: string;
  subtitulo: string;
}

export const PERFILES_LIMITES: PerfilLimitesInfo[] = [
  {
    id: 'adulto_sano',
    etiqueta: 'Adulto sano',
    subtitulo: 'OMS / AHA estándar (<10% saturadas, col. 300 mg)',
  },
  {
    id: 'control_lipidico',
    etiqueta: 'Control lipídico',
    subtitulo: 'LDL/TG y glucemia (<7% sat., trans 0, col. 200 mg)',
  },
  {
    id: 'estricto_cero',
    etiqueta: 'Sin colesterol / Estricto',
    subtitulo: 'Colesterol 0 mg, trans 0 g, alcohol 0 g, bajas purinas',
  },
];

function redondearLimite(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function calcularLimitesPreset(
  perfil: PerfilLimitesId,
  energiaKcal?: number,
): Record<string, number> {
  const kcal =
    typeof energiaKcal === 'number' && Number.isFinite(energiaKcal) && energiaKcal > 0
      ? energiaKcal
      : 2000;
  const factorKcal = kcal / 2000;

  if (perfil === 'estricto_cero') {
    return {
      'Grasas saturadas': redondearLimite((kcal * 0.06) / 9),
      'Grasas trans': 0,
      Colesterol: 0,
      'Grasas monoinsaturadas': redondearLimite((kcal * 0.15) / 9),
      'Grasas poliinsaturadas totales': redondearLimite((kcal * 0.09) / 9),
      'Azúcares totales': redondearLimite(50 * factorKcal),
      'Azúcares añadidos': redondearLimite((kcal * 0.05) / 4),
      Fructosa: redondearLimite(20 * factorKcal),
      'Alcohol (etanol)': 0,
      Cafeína: 200,
      Purinas: 200,
      Oxalatos: 50,
    };
  }

  if (perfil === 'control_lipidico') {
    return {
      'Grasas saturadas': redondearLimite((kcal * 0.07) / 9),
      'Grasas trans': 0,
      Colesterol: 200,
      'Grasas monoinsaturadas': redondearLimite((kcal * 0.15) / 9),
      'Grasas poliinsaturadas totales': redondearLimite((kcal * 0.09) / 9),
      'Azúcares totales': redondearLimite(65 * factorKcal),
      'Azúcares añadidos': redondearLimite((kcal * 0.05) / 4),
      Fructosa: redondearLimite(25 * factorKcal),
      'Alcohol (etanol)': 0,
      Cafeína: 300,
      Purinas: 300,
      Oxalatos: 150,
    };
  }

  return {
    'Grasas saturadas': redondearLimite((kcal * 0.1) / 9),
    'Grasas trans': redondearLimite((kcal * 0.01) / 9),
    Colesterol: 300,
    'Grasas monoinsaturadas': redondearLimite((kcal * 0.12) / 9),
    'Grasas poliinsaturadas totales': redondearLimite((kcal * 0.08) / 9),
    'Azúcares totales': redondearLimite(90 * factorKcal),
    'Azúcares añadidos': redondearLimite((kcal * 0.1) / 4),
    Fructosa: redondearLimite(50 * factorKcal),
    'Alcohol (etanol)': 20,
    Cafeína: 400,
    Purinas: 400,
    Oxalatos: 200,
  };
}

