import { NutrienteInfo, NutrientePlano } from '../models/nutrition.model';
import nutrientsJson from './nutrients.json';

export const COMIDAS: string[] = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];

export const CATEGORIAS: string[] = [
  'Frutas',
  'Verduras',
  'Tubérculos y raíces',
  'Legumbres',
  'Cereales',
  'Frutos secos y semillas',
  'Lácteos',
  'Carnes',
  'Pescados y mariscos',
  'Huevos',
  'Grasas y aceites',
  'Azúcares y dulces',
  'Bebidas',
  'Condimentos y especias',
];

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
  return NUTRIENTES_POR_ID[clave]?.nombre ?? clave;
}
