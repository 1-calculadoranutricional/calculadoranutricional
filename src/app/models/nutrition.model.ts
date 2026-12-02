export interface NutrienteInfo {
  id: string;
  nombre: string;
  unidad: string;
  descripcion: string;
  esLimite?: boolean;
}

export interface NutrientePlano extends NutrienteInfo {
  niveles: string[];
}

export type NodoNutrientes = NutrienteInfo[] | Record<string, unknown>;

export interface CategoriaGrupo {
  categoria: string;
  subcategorias: string[];
}

export interface Alimento {
  id?: string;
  nombre: string;
  categoria?: string;
  subcategoria?: string;
  unidad?: string;
  esManual?: boolean;
  esPersonalizado?: boolean;
  porcionReferenciaG?: number;
  displayManual?: string;
  composicion: Record<string, number>;
}

export interface ComidaItem {
  alimento: Alimento;
  peso: number;
}

export type PanelId = 'panel' | 'panel2' | 'settings' | 'custom-food';

export type TotalViewMode = 'summary' | 'stats' | 'progress';

export type ConfirmTipo = 'guardar' | 'eliminar' | 'restaurar' | 'alerta' | 'info';
export type ToastTipo = 'exito' | 'error' | 'info' | 'copiado';

export interface ConfirmOpcionesBoton {
  titulo?: string;
  tipo?: ConfirmTipo;
  soloAviso?: boolean;
  textoAceptar?: string;
  colorAceptar?: string;
  colorTexto?: string;
}

export interface ConfirmacionState {
  visible: boolean;
  mostrar: boolean;
  titulo: string;
  tipo: ConfirmTipo;
  soloAviso: boolean;
  mensaje: string;
  textoAceptar: string;
  colorAceptar: string;
  colorTexto: string;
  onAceptar?: () => void;
  onCancelar?: () => void;
}
