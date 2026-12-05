import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { normalizarTextoBusqueda } from '../../data/foods.data';
import {
  CATEGORIAS_ESTRUCTURA,
  NUTRIENTES_PLANOS,
} from '../../data/nutrients.data';
import { EditableInput } from '../../directives/editable-input';
import {
  Alimento,
  CategoriaGrupo,
  ComidaItem,
  ComidaPersonalizada,
  EtiquetaComidaPersonalizada,
  NutrientePlano,
} from '../../models/nutrition.model';
import { FoodsCatalog } from '../../services/foods-catalog';
import { MealsCatalog } from '../../services/meals-catalog';
import { UiOverlay } from '../../services/ui-overlay';
import {
  actualizarCantidadItemComida,
  clonarComidaItemSeguro,
  construirItemSuplementoManual,
  ETIQUETAS_COMIDA_PERSONALIZADA,
  extraerTextoCantidadManual,
  formatearCantidadDisplay,
  resolverEtiquetaComida,
  resumirComidaPersonalizada,
} from '../../utils/custom-meal.utils';
import { NUTRIENTE_METADATOS_MAP } from '../../utils/nutrition.utils';

const ES_COLLATOR = new Intl.Collator('es', { sensitivity: 'base' });

interface GrupoNutrientesSelect {
  categoria: string;
  nutrientes: NutrientePlano[];
}

interface ItemBorradorDisplay {
  index: number;
  nombre: string;
  cantidadTexto: string;
  unidad: string;
  esManual: boolean;
  meta: string;
}

function sanitizarDecimalTexto(raw: string): string {
  let texto = raw.replace(/[^0-9.,]/g, '').replace(',', '.');
  const partes = texto.split('.');
  if (partes.length > 2) {
    texto = `${partes[0]}.${partes.slice(1).join('')}`;
  }
  const [enteros = '', decimales] = texto.split('.');
  const ent = enteros.slice(0, 7);
  if (decimales !== undefined) {
    return `${ent}.${decimales.slice(0, 4)}`;
  }
  return ent;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-custom-meal-modal',
  imports: [EditableInput],
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    @if (ui.activePanel() === 'custom-meal') {
      <div
        id="custom-meal"
        class="full-page-overlay full-page-overlay-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-custom-meal"
        tabindex="-1"
      >
        <div class="barra">
          <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
          <h2 id="titulo-custom-meal" class="barra-titulo">
            {{ editandoId() ? 'Editar comida' : 'Crear comida' }}
          </h2>
          <button
            type="button"
            class="icon-button btn-guardar-icono"
            aria-label="Guardar comida"
            title="Guardar comida"
            (click)="guardarComida()"
          >
            <span class="material-symbols-outlined icon" aria-hidden="true">save</span>
          </button>
        </div>

        <div
          #customMealBody
          class="full-page-body custom-food-body"
          (focusin)="onFormFocusIn($event)"
          (focusout)="onFormFocusOut()"
        >
          @if (mealsCatalog.comidas().length > 0) {
            <section class="seccion-card meal-accent-multi">
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="listaGuardadasColapsada()"
                [attr.aria-expanded]="!listaGuardadasColapsada()"
                (click)="toggleListaGuardadas()"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                    restaurant_menu
                  </span>
                  <span>Comidas creadas</span>
                </span>
                <span class="seccion-card-header-right">
                  <span class="seccion-card-count">
                    {{
                      mealsCatalog.comidas().length === 1
                        ? '1 comida'
                        : mealsCatalog.comidas().length + ' comidas'
                    }}
                  </span>
                  <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                    {{ listaGuardadasColapsada() ? 'expand_more' : 'expand_less' }}
                  </span>
                </span>
              </button>

              <div
                [attr.hidden]="listaGuardadasColapsada() ? 'until-found' : null"
                (beforematch)="listaGuardadasColapsada.set(false)"
              >
                <div class="custom-food-saved-list">
                  @for (meal of mealsCatalog.comidas(); track meal.id) {
                    <div
                      class="custom-food-saved-item"
                      [class.is-editing]="editandoId() === meal.id"
                    >
                      <div class="custom-food-saved-info">
                        <div class="custom-food-saved-name">{{ meal.nombre }}</div>
                        <div class="custom-food-saved-meta">
                          {{ formatearMetaComida(meal) }}
                        </div>
                      </div>
                      <div class="custom-food-saved-actions">
                        <button
                          type="button"
                          class="custom-food-icon-btn"
                          [attr.aria-label]="'Editar ' + meal.nombre"
                          [title]="'Editar ' + meal.nombre"
                          (click)="cargarParaEditar(meal)"
                        >
                          <span class="material-symbols-outlined" aria-hidden="true">edit</span>
                        </button>
                        <button
                          type="button"
                          class="custom-food-icon-btn custom-food-icon-btn-danger"
                          [attr.aria-label]="'Eliminar ' + meal.nombre"
                          [title]="'Eliminar ' + meal.nombre"
                          (click)="confirmarEliminar(meal)"
                        >
                          <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                        </button>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </section>
          }

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                  post_add
                </span>
                <span>{{ editandoId() ? 'Editando comida' : 'Datos de la comida' }}</span>
              </span>
              @if (editandoId()) {
                <button
                  type="button"
                  class="custom-food-inline-link"
                  (click)="cancelarEdicion()"
                >
                  Nueva comida
                </button>
              }
            </div>

            <div class="custom-food-form-grid">
              <div class="custom-food-field">
                <label class="custom-food-label" for="custom-meal-nombre">Nombre de la comida</label>
                <input
                  #nombreInputEl
                  id="custom-meal-nombre"
                  type="text"
                  class="custom-food-input"
                  maxlength="80"
                  placeholder="Ej. Desayuno proteico"
                  autocomplete="off"
                  [value]="nombre()"
                  (input)="onNombreInput($event)"
                />
              </div>

              <div class="custom-food-field">
                <label class="custom-food-label" for="custom-meal-etiqueta">Momento / tipo</label>
                <div class="contenedor-select custom-food-select-wrap select-activo">
                  <span class="material-symbols-outlined select-icon-left" aria-hidden="true">schedule</span>
                  <select
                    id="custom-meal-etiqueta"
                    class="select-categorias"
                    [value]="etiqueta()"
                    (change)="onEtiquetaChange($event)"
                  >
                    @for (et of etiquetas; track et) {
                      <option [value]="et" [selected]="et === etiqueta()">{{ et }}</option>
                    }
                  </select>
                  <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                </div>
              </div>
            </div>

            @if (errorMensaje()) {
              <div class="custom-food-error" role="alert">
                <span class="material-symbols-outlined" aria-hidden="true">error</span>
                <span>{{ errorMensaje() }}</span>
              </div>
            }
          </section>

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                  add_circle
                </span>
                <span>Agregar ingredientes y suplementos</span>
              </span>
            </div>

            <div class="vista-toggle-bar custom-meal-mode-tabs" role="tablist" aria-label="Tipo de elemento a agregar">
              <button
                id="custom-meal-tab-alimento"
                type="button"
                role="tab"
                [attr.aria-selected]="modoAgregar() === 'alimento'"
                [class.vista-btn-activo]="modoAgregar() === 'alimento'"
                [class.vista-btn-inactivo]="modoAgregar() !== 'alimento'"
                (click)="modoAgregar.set('alimento')"
              >
                <span class="material-symbols-outlined" aria-hidden="true">lunch_dining</span>
                <span class="btn-label">Alimentos</span>
              </button>
              <button
                id="custom-meal-tab-suplemento"
                type="button"
                role="tab"
                [attr.aria-selected]="modoAgregar() === 'suplemento'"
                [class.vista-btn-activo]="modoAgregar() === 'suplemento'"
                [class.vista-btn-inactivo]="modoAgregar() !== 'suplemento'"
                (click)="modoAgregar.set('suplemento')"
              >
                <span class="material-symbols-outlined" aria-hidden="true">medication</span>
                <span class="btn-label">Suplementos / Vitaminas</span>
              </button>
            </div>

            @if (modoAgregar() === 'alimento') {
              <div class="custom-meal-adder-panel">
                <div class="contenedor-select" [class.select-activo]="categoriaFiltro() !== ''">
                  <span class="material-symbols-outlined select-icon-left" aria-hidden="true">category</span>
                  <select
                    id="custom-meal-cat"
                    class="select-categorias"
                    aria-label="Categoría del alimento"
                    [value]="categoriaFiltro()"
                    (change)="onCategoriaFiltroChange($event)"
                  >
                    <option value="">Todas las categorías</option>
                    @for (c of categorias(); track c) {
                      <option [value]="c">{{ c }}</option>
                    }
                  </select>
                  <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                </div>

                @if (subcategoriasDisponibles().length > 0) {
                  <div class="contenedor-select" [class.select-activo]="subcategoriaFiltro() !== ''">
                    <span class="material-symbols-outlined select-icon-left" aria-hidden="true">label</span>
                    <select
                      id="custom-meal-subcat"
                      class="select-categorias"
                      aria-label="Subcategoría del alimento"
                      [value]="subcategoriaFiltro()"
                      (change)="onSubcategoriaFiltroChange($event)"
                    >
                      <option value="">Todas las subcategorías</option>
                      @for (sub of subcategoriasDisponibles(); track sub) {
                        <option [value]="sub">{{ sub }}</option>
                      }
                    </select>
                    <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                  </div>
                }

                <div class="fila-comida custom-meal-fila-buscador">
                  <div class="contenedor-buscador">
                    <span class="material-symbols-outlined buscador-icon" aria-hidden="true">search</span>
                    <label class="visually-hidden" for="custom-meal-buscar">Buscar alimento para agregar</label>
                    <input
                      #buscarEl
                      id="custom-meal-buscar"
                      type="search"
                      role="combobox"
                      aria-autocomplete="list"
                      [attr.aria-expanded]="buscadorActivo()"
                      aria-controls="custom-meal-sugerencias"
                      appEditableInput
                      [esBuscador]="true"
                      [maxDigitos]="20"
                      class="input-buscador"
                      placeholder="Buscar alimento para sumar"
                      autocomplete="off"
                      (focus)="onBuscarFocus()"
                      (click)="onBuscarFocus()"
                      (keydown.arrowDown)="onBuscarFocus()"
                      (input)="onBuscarInput()"
                    />
                    <ul
                      #sugerenciasEl
                      id="custom-meal-sugerencias"
                      class="sugerencias-lista"
                      (scroll)="onSugerenciasScroll()"
                    >
                      @if (buscadorActivo() && foodsCatalog.cargando() && sugerencias().length === 0) {
                        <li>
                          <button type="button" disabled>Cargando alimentos...</button>
                        </li>
                      } @else if (buscadorActivo() && foodsCatalog.error() && sugerencias().length === 0) {
                        <li>
                          <button type="button" (click)="reintentarCargaAlimentos($event)">
                            {{ foodsCatalog.error() }} Reintentar
                          </button>
                        </li>
                      } @else {
                        @for (a of sugerencias(); track a.id || a.nombre) {
                          <li>
                            <button type="button" (click)="onSugerenciaClick(a, $event)">
                              {{ a.nombre }}
                            </button>
                          </li>
                        }
                      }
                    </ul>
                  </div>

                  <div class="contenedor-peso">
                    <span class="etiqueta-peso" aria-hidden="true">g</span>
                    <label class="visually-hidden" for="custom-meal-peso">Peso del alimento en gramos</label>
                    <input
                      #pesoEl
                      id="custom-meal-peso"
                      type="text"
                      inputmode="decimal"
                      appEditableInput
                      [soloEnteros]="true"
                      class="input-peso"
                      placeholder="100"
                      autocomplete="off"
                    />
                  </div>
                </div>
                <p class="custom-food-hint custom-meal-hint">
                  Indicá los gramos (por defecto 100 g) y elegí el alimento de la lista para sumarlo a la comida.
                </p>
              </div>
            } @else {
              <div class="custom-meal-adder-panel">
                <div class="custom-meal-supplement-grid">
                  <div class="custom-food-field custom-meal-supplement-select">
                    <label class="custom-food-label" for="custom-meal-nutriente">
                      Vitamina, mineral o nutriente
                    </label>
                    <div class="contenedor-select custom-food-select-wrap select-activo">
                      <span class="material-symbols-outlined select-icon-left" aria-hidden="true">science</span>
                      <select
                        id="custom-meal-nutriente"
                        class="select-categorias"
                        [value]="suplementoNutriente()"
                        (change)="onSuplementoNutrienteChange($event)"
                      >
                        @for (grupo of gruposNutrientes; track grupo.categoria) {
                          <optgroup [label]="grupo.categoria">
                            @for (n of grupo.nutrientes; track n.nombre) {
                              <option [value]="n.nombre" [selected]="n.nombre === suplementoNutriente()">
                                {{ n.nombre }} ({{ n.unidad }})
                              </option>
                            }
                          </optgroup>
                        }
                      </select>
                      <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                    </div>
                  </div>

                  <div class="custom-food-field">
                    <label class="custom-food-label" for="custom-meal-sup-cantidad">Cantidad</label>
                    <input
                      id="custom-meal-sup-cantidad"
                      type="text"
                      inputmode="decimal"
                      class="custom-food-input custom-food-input-num"
                      placeholder="Ej. 500"
                      autocomplete="off"
                      [value]="suplementoCantidadTexto()"
                      (input)="onSuplementoCantidadInput($event)"
                    />
                  </div>

                  <div class="custom-food-field">
                    <label class="custom-food-label" for="custom-meal-sup-unidad">Unidad</label>
                    <div class="contenedor-select custom-food-select-wrap select-activo">
                      <select
                        id="custom-meal-sup-unidad"
                        class="select-categorias custom-meal-select-compact"
                        [value]="suplementoUnidad()"
                        (change)="onSuplementoUnidadChange($event)"
                      >
                        @for (u of suplementoUnidades(); track u) {
                          <option [value]="u" [selected]="u === suplementoUnidad()">{{ u }}</option>
                        }
                      </select>
                      <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-agregar-suplemento-comida"
                  type="button"
                  class="btn-secundario custom-meal-add-sup-btn"
                  (click)="agregarSuplemento()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">add_circle</span>
                  <span>Agregar suplemento a la comida</span>
                </button>
              </div>
            }
          </section>

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                  list_alt
                </span>
                <span>Ingredientes y suplementos</span>
              </span>
              <span class="seccion-card-count">
                {{
                  itemsBorrador().length === 1
                    ? '1 elemento'
                    : itemsBorrador().length + ' elementos'
                }}
              </span>
            </div>

            <div class="custom-food-summary-grid custom-meal-summary-grid">
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Energía total</span>
                <strong class="custom-food-summary-value">{{ resumen().energiaKcal }} kcal</strong>
              </div>
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Proteínas</span>
                <strong class="custom-food-summary-value">{{ resumen().proteinasG }} g</strong>
              </div>
              <div class="custom-food-summary-stat">
                <span class="custom-food-summary-label">Carbos / Grasas</span>
                <strong class="custom-food-summary-value">
                  {{ resumen().carbohidratosG }} / {{ resumen().grasasG }} g
                </strong>
              </div>
            </div>

            @if (itemsBorradorDisplay().length === 0) {
              <p class="custom-meal-empty-state">
                Todavía no agregaste ingredientes ni suplementos. Buscá un alimento o sumá una vitamina/suplemento arriba.
              </p>
            } @else {
              <div class="custom-food-saved-list custom-meal-draft-list">
                @for (item of itemsBorradorDisplay(); track item.index) {
                  <div class="custom-food-saved-item custom-meal-draft-item">
                    <div class="custom-food-saved-info">
                      <div class="custom-food-saved-name">{{ item.nombre }}</div>
                      <div class="custom-food-saved-meta">{{ item.meta }}</div>
                    </div>
                    <div class="custom-meal-draft-controls">
                      <div class="custom-meal-qty-wrap">
                        <input
                          type="text"
                          inputmode="decimal"
                          class="custom-food-input custom-meal-qty-input"
                          [attr.aria-label]="'Cantidad de ' + item.nombre + ' en ' + item.unidad"
                          [value]="item.cantidadTexto"
                          (change)="onCantidadItemChange(item.index, $event)"
                        />
                        <span class="custom-meal-qty-unit">{{ item.unidad }}</span>
                      </div>
                      <button
                        type="button"
                        class="custom-food-icon-btn custom-food-icon-btn-danger"
                        [attr.aria-label]="'Quitar ' + item.nombre"
                        [title]="'Quitar ' + item.nombre"
                        (click)="quitarItemBorrador(item.index)"
                      >
                        <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </section>
        </div>

        <div
          class="editor-floating-dock custom-food-floating-dock"
          [class.is-visible]="mostrarDock()"
          [attr.aria-hidden]="!mostrarDock()"
          [style.transform]="dockTransform()"
          role="region"
          aria-label="Acciones rápidas del creador de comidas"
        >
          <div class="editor-dock-info">
            <div class="editor-dock-title">
              @if (itemsBorrador().length > 0) {
                {{
                  itemsBorrador().length === 1
                    ? '1 elemento listo'
                    : itemsBorrador().length + ' elementos listos'
                }}
              } @else if (nombre().trim()) {
                {{ nombre().trim() }}
              } @else {
                {{ editandoId() ? 'Editando comida' : 'Nueva comida' }}
              }
            </div>
            <div class="editor-dock-subtitle">
              @if (itemsBorrador().length > 0) {
                {{ resumen().energiaKcal }} kcal · {{ resumen().pesoAlimentosG }} g en alimentos
              } @else {
                Sumá alimentos o suplementos para guardar
              }
            </div>
          </div>

          <div class="editor-dock-actions">
            @if (tieneCambios()) {
              <button
                type="button"
                class="editor-dock-btn-clear"
                [attr.aria-label]="editandoId() ? 'Cancelar edición' : 'Limpiar formulario'"
                [title]="editandoId() ? 'Cancelar edición' : 'Limpiar formulario'"
                (mousedown)="$event.preventDefault()"
                (click)="editandoId() ? cancelarEdicion() : resetearFormulario()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            }
            <button
              id="btn-guardar-custom-meal"
              type="button"
              class="editor-dock-btn-apply"
              [disabled]="!puedeGuardar()"
              (mousedown)="$event.preventDefault()"
              (click)="guardarComida()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">check</span>
              <span>{{ editandoId() ? 'Actualizar' : 'Guardar' }}</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class CustomMealModal {
  readonly ui = inject(UiOverlay);
  readonly foodsCatalog = inject(FoodsCatalog);
  readonly mealsCatalog = inject(MealsCatalog);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly bodyRef = viewChild<ElementRef<HTMLDivElement>>('customMealBody');
  private readonly nombreInputRef = viewChild<ElementRef<HTMLInputElement>>('nombreInputEl');
  private readonly buscarRef = viewChild<ElementRef<HTMLInputElement>>('buscarEl');
  private readonly sugerenciasRef = viewChild<ElementRef<HTMLUListElement>>('sugerenciasEl');
  private readonly pesoRef = viewChild<ElementRef<HTMLInputElement>>('pesoEl');

  readonly etiquetas = ETIQUETAS_COMIDA_PERSONALIZADA;
  readonly gruposNutrientes: GrupoNutrientesSelect[] = (() => {
    const map = new Map<string, NutrientePlano[]>();
    for (const n of NUTRIENTES_PLANOS) {
      if (n.nombre === 'Sólidos totales') continue;
      const cat = n.niveles[0] || 'Otros';
      let list = map.get(cat);
      if (!list) {
        list = [];
        map.set(cat, list);
      }
      list.push(n);
    }
    return Array.from(map.entries(), ([categoria, nutrientes]) => ({ categoria, nutrientes }));
  })();

  readonly editandoId = signal<string | null>(null);
  readonly nombre = signal<string>('');
  readonly etiqueta = signal<EtiquetaComidaPersonalizada>('General');
  readonly itemsBorrador = signal<ComidaItem[]>([]);
  readonly modoAgregar = signal<'alimento' | 'suplemento'>('alimento');
  readonly listaGuardadasColapsada = signal<boolean>(false);
  readonly errorMensaje = signal<string>('');

  // Food picker state
  readonly categoriaFiltro = signal<string>('');
  readonly subcategoriaFiltro = signal<string>('');
  readonly buscadorActivo = signal<boolean>(false);
  private readonly poolSugerencias = signal<Alimento[]>([]);
  private readonly limiteSugerencias = signal<number>(10);
  readonly sugerencias = computed<Alimento[]>(() =>
    this.poolSugerencias().slice(0, this.limiteSugerencias()),
  );

  // Supplement adder state
  readonly suplementoNutriente = signal<string>('Vitamina C');
  readonly suplementoCantidadTexto = signal<string>('');
  readonly suplementoUnidad = signal<string>('mg');
  readonly suplementoUnidades = computed<string[]>(() => {
    const info = NUTRIENTES_PLANOS.find((n) => n.nombre === this.suplementoNutriente());
    if (!info) return ['mg'];
    return NUTRIENTE_METADATOS_MAP[info.nombre]?.unidadesCustomFood ?? [info.unidad];
  });

  // Keyboard dock state
  readonly formularioEnfocado = signal<boolean>(false);
  readonly keyboardOffset = signal<number>(0);
  private blurTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly onViewportResize = () => {
    this.actualizarKeyboardOffset();
  };

  constructor() {
    if (isPlatformBrowser(this.platformId) && window.visualViewport) {
      window.visualViewport.addEventListener('resize', this.onViewportResize, { passive: true });
      window.visualViewport.addEventListener('scroll', this.onViewportResize, { passive: true });
      this.destroyRef.onDestroy(() => {
        window.visualViewport?.removeEventListener('resize', this.onViewportResize);
        window.visualViewport?.removeEventListener('scroll', this.onViewportResize);
      });
    }

    this.destroyRef.onDestroy(() => {
      if (this.blurTimer !== null) {
        clearTimeout(this.blurTimer);
        this.blurTimer = null;
      }
    });

    effect(() => {
      const open = this.ui.activePanel() === 'custom-meal';
      if (open) {
        untracked(() => {
          if (isPlatformBrowser(this.platformId) && !this.foodsCatalog.cargado()) {
            void this.foodsCatalog.cargarAlimentos();
          }
          const draft = this.mealsCatalog.consumirBorrador();
          if (draft) {
            this.editandoId.set(null);
            this.nombre.set('');
            this.etiqueta.set(draft.etiqueta);
            this.itemsBorrador.set(draft.items);
            this.errorMensaje.set('');
            setTimeout(() => this.nombreInputRef()?.nativeElement.focus(), 40);
          }
        });
      } else {
        if (this.blurTimer !== null) {
          clearTimeout(this.blurTimer);
          this.blurTimer = null;
        }
        this.buscadorActivo.set(false);
        this.errorMensaje.set('');
        this.formularioEnfocado.set(false);
        this.keyboardOffset.set(0);
      }
    });

    effect(() => {
      const alimentos = this.foodsCatalog.alimentos();
      if (alimentos.length === 0) return;
      untracked(() => {
        if (this.buscadorActivo() && this.poolSugerencias().length === 0) {
          const buscar = this.buscarRef()?.nativeElement;
          if (buscar && buscar.value.trim() !== '') {
            this.onBuscarInput();
          } else {
            this.actualizarPoolAleatorio();
          }
        }
      });
    });
  }

  readonly gruposCategorias = computed<CategoriaGrupo[]>(() => {
    const mapa = new Map<string, Set<string>>();
    for (const grupo of CATEGORIAS_ESTRUCTURA) {
      mapa.set(grupo.categoria, new Set(grupo.subcategorias));
    }
    for (const a of this.foodsCatalog.alimentos()) {
      if (!a.categoria) continue;
      let subs = mapa.get(a.categoria);
      if (!subs) {
        subs = new Set<string>();
        mapa.set(a.categoria, subs);
      }
      if (a.subcategoria) {
        subs.add(a.subcategoria);
      }
    }
    return Array.from(mapa.entries(), ([categoria, subs]) => ({
      categoria,
      subcategorias: Array.from(subs).sort((a, b) => ES_COLLATOR.compare(a, b)),
    })).sort((a, b) => ES_COLLATOR.compare(a.categoria, b.categoria));
  });

  readonly categorias = computed<string[]>(() =>
    this.gruposCategorias().map((g) => g.categoria),
  );

  readonly subcategoriasDisponibles = computed<string[]>(() => {
    const cat = this.categoriaFiltro();
    if (!cat) return [];
    return this.gruposCategorias().find((g) => g.categoria === cat)?.subcategorias ?? [];
  });

  readonly resumen = computed(() => resumirComidaPersonalizada(this.itemsBorrador()));

  readonly itemsBorradorDisplay = computed<ItemBorradorDisplay[]>(() => {
    return this.itemsBorrador().map((entry, index) => {
      if (entry.alimento.esManual) {
        const parsed = extraerTextoCantidadManual(entry);
        const nombre = parsed?.nombre || entry.alimento.nombre;
        const cantidadTexto = parsed
          ? formatearCantidadDisplay(parsed.cantidad)
          : formatearCantidadDisplay(entry.peso);
        const unidad = parsed?.unidad || entry.alimento.unidad || 'g';
        return {
          index,
          nombre,
          cantidadTexto,
          unidad,
          esManual: true,
          meta: 'Suplemento / carga manual',
        };
      }
      const kcal = Math.round(((entry.alimento.composicion['Energía'] || 0) * entry.peso) / 100);
      const origen = entry.alimento.categoria || 'Alimento';
      return {
        index,
        nombre: entry.alimento.nombre,
        cantidadTexto: formatearCantidadDisplay(entry.peso),
        unidad: entry.alimento.unidad || 'g',
        esManual: false,
        meta: `${origen} · ${kcal} kcal`,
      };
    });
  });

  readonly tieneCambios = computed<boolean>(() => {
    return (
      this.editandoId() !== null ||
      this.nombre().trim().length > 0 ||
      this.itemsBorrador().length > 0 ||
      this.suplementoCantidadTexto().trim().length > 0
    );
  });

  readonly puedeGuardar = computed<boolean>(() => {
    return this.nombre().trim().length > 0 && this.itemsBorrador().length > 0;
  });

  readonly mostrarDock = computed(
    () =>
      this.ui.activePanel() === 'custom-meal' &&
      (this.formularioEnfocado() || this.tieneCambios()),
  );

  readonly dockTransform = computed(() =>
    this.mostrarDock()
      ? `translate3d(0, -${this.keyboardOffset()}px, 0)`
      : 'translate3d(0, calc(100% + 24px), 0)',
  );

  private actualizarKeyboardOffset(): void {
    if (this.ui.activePanel() !== 'custom-meal' || !isPlatformBrowser(this.platformId)) return;
    const vv = window.visualViewport;
    if (!vv) {
      this.keyboardOffset.set(0);
      return;
    }
    const offset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
    this.keyboardOffset.set(offset > 60 ? Math.round(offset) : 0);
  }

  onFormFocusIn(event: FocusEvent): void {
    if (this.blurTimer !== null) {
      clearTimeout(this.blurTimer);
      this.blurTimer = null;
    }
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.matches('input, select')) {
      this.formularioEnfocado.set(true);
      this.actualizarKeyboardOffset();
    }
  }

  onFormFocusOut(): void {
    if (this.blurTimer !== null) {
      clearTimeout(this.blurTimer);
    }
    this.blurTimer = setTimeout(() => {
      this.blurTimer = null;
      if (!isPlatformBrowser(this.platformId)) return;
      const body = this.bodyRef()?.nativeElement;
      const active = document.activeElement;
      if (body && active && body.contains(active) && active.matches('input, select')) {
        return;
      }
      this.formularioEnfocado.set(false);
      this.keyboardOffset.set(0);
    }, 120);
  }

  cerrar(): void {
    this.errorMensaje.set('');
    this.ui.closePanel('custom-meal');
  }

  toggleListaGuardadas(): void {
    this.listaGuardadasColapsada.update((v) => !v);
  }

  onNombreInput(event: Event): void {
    this.nombre.set((event.target as HTMLInputElement).value);
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onEtiquetaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.etiqueta.set(resolverEtiquetaComida(val));
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  // --- Food selector ---

  onCategoriaFiltroChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.categoriaFiltro.set(val);
    const subs = val
      ? (this.gruposCategorias().find((g) => g.categoria === val)?.subcategorias ?? [])
      : [];
    if (!subs.includes(this.subcategoriaFiltro())) {
      this.subcategoriaFiltro.set('');
    }
    if (
      this.buscadorActivo() ||
      this.poolSugerencias().length > 0 ||
      (this.buscarRef()?.nativeElement.value || '').trim()
    ) {
      this.onBuscarInput();
    }
  }

  onSubcategoriaFiltroChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.subcategoriaFiltro.set(val);
    if (
      this.buscadorActivo() ||
      this.poolSugerencias().length > 0 ||
      (this.buscarRef()?.nativeElement.value || '').trim()
    ) {
      this.onBuscarInput();
    }
  }

  onBuscarFocus(): void {
    const buscar = this.buscarRef()?.nativeElement;
    if (!buscar) return;
    this.buscadorActivo.set(true);
    if (!this.foodsCatalog.cargado() && !this.foodsCatalog.cargando()) {
      void this.foodsCatalog.cargarAlimentos();
    }
    if (buscar.value.trim() === '' && this.poolSugerencias().length === 0) {
      this.actualizarPoolAleatorio();
    }
  }

  onBuscarInput(): void {
    const buscar = this.buscarRef()?.nativeElement;
    if (!buscar) return;
    this.buscadorActivo.set(true);
    const val = normalizarTextoBusqueda(buscar.value || '');
    const cat = this.categoriaFiltro();
    const sub = this.subcategoriaFiltro();

    if (val === '') {
      this.actualizarPoolAleatorio();
      return;
    }

    const idx = this.foodsCatalog.searchIndex();
    const rankMap = new Map<Alimento, number>();
    const coinciden: Alimento[] = [];

    for (const a of this.foodsCatalog.alimentos()) {
      if (!this.coincideCategoria(a, cat, sub)) continue;
      const meta = idx.get(a);
      const nombreNorm = meta ? meta.norm : normalizarTextoBusqueda(a.nombre);
      if (!nombreNorm.includes(val)) continue;

      let rank = 2;
      if (nombreNorm.startsWith(val)) {
        rank = 0;
      } else {
        const words = meta ? meta.words : nombreNorm.split(/\s+/);
        for (const palabra of words) {
          if (palabra.startsWith(val)) {
            rank = 1;
            break;
          }
        }
      }
      rankMap.set(a, rank);
      coinciden.push(a);
    }

    coinciden.sort((a, b) => {
      const rangoDiff = (rankMap.get(a) ?? 2) - (rankMap.get(b) ?? 2);
      if (rangoDiff !== 0) return rangoDiff;
      return ES_COLLATOR.compare(a.nombre, b.nombre);
    });

    this.poolSugerencias.set(coinciden);
    this.limiteSugerencias.set(10);
    const lista = this.sugerenciasRef()?.nativeElement;
    if (lista) lista.scrollTop = 0;
  }

  reintentarCargaAlimentos(event: MouseEvent): void {
    event.stopPropagation();
    void this.foodsCatalog.cargarAlimentos(true);
  }

  onSugerenciasScroll(): void {
    const lista = this.sugerenciasRef()?.nativeElement;
    if (!lista) return;
    if (
      lista.scrollTop + lista.clientHeight >= lista.scrollHeight - 24 &&
      this.limiteSugerencias() < this.poolSugerencias().length
    ) {
      this.limiteSugerencias.update((n) => n + 10);
    }
  }

  private coincideCategoria(alimento: Alimento, cat: string, sub: string): boolean {
    if (!cat) return true;
    if (alimento.categoria !== cat) return false;
    if (sub) return alimento.subcategoria === sub;
    return true;
  }

  private actualizarPoolAleatorio(): void {
    const cat = this.categoriaFiltro();
    const sub = this.subcategoriaFiltro();
    const base = this.foodsCatalog.alimentos().filter((a) => this.coincideCategoria(a, cat, sub));
    const mezclados = [...base];
    for (let i = mezclados.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mezclados[i], mezclados[j]] = [mezclados[j], mezclados[i]];
    }
    this.poolSugerencias.set(mezclados);
    this.limiteSugerencias.set(10);
    const lista = this.sugerenciasRef()?.nativeElement;
    if (lista) lista.scrollTop = 0;
  }

  onSugerenciaClick(alimento: Alimento, event: MouseEvent): void {
    event.stopPropagation();
    setTimeout(() => this.seleccionarAlimento(alimento), 0);
  }

  onDocumentClick(e: MouseEvent): void {
    if (this.ui.activePanel() !== 'custom-meal' || !isPlatformBrowser(this.platformId)) return;
    const target = e.target as Node | null;
    const buscar = this.buscarRef()?.nativeElement;
    const sugerencias = this.sugerenciasRef()?.nativeElement;
    const peso = this.pesoRef()?.nativeElement;
    if (!buscar || !sugerencias || !peso || !target) return;

    const clickedInside =
      buscar.contains(target) || sugerencias.contains(target) || peso.contains(target);
    if (!clickedInside) {
      buscar.value = '';
      this.buscadorActivo.set(false);
      this.poolSugerencias.set([]);
      this.limiteSugerencias.set(10);
      peso.value = '';
    }
  }

  private seleccionarAlimento(alimento: Alimento): void {
    const buscar = this.buscarRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    const pesoTexto = pesoEl ? pesoEl.value.trim() : '';
    const peso = pesoTexto === '' ? 100 : parseFloat(pesoTexto);

    if (!Number.isFinite(peso) || peso <= 0 || peso > 1_000_000) {
      const msg =
        peso > 1_000_000
          ? 'El peso máximo por alimento es de 1.000.000 g (1 tonelada).'
          : 'Ingresá un peso mayor a 0 g.';
      this.errorMensaje.set(msg);
      this.ui.mostrarToast(msg, 3200, 'error');
      pesoEl?.focus();
      return;
    }

    const clon = clonarComidaItemSeguro({ alimento, peso });
    if (!clon) {
      this.ui.mostrarToast('No se pudo agregar ese alimento a la comida.', 3200, 'error');
      return;
    }

    this.itemsBorrador.update((lista) => [...lista, clon]);
    this.errorMensaje.set('');

    if (buscar) buscar.value = '';
    if (pesoEl) pesoEl.value = '';
    this.buscadorActivo.set(false);
    this.poolSugerencias.set([]);
    this.limiteSugerencias.set(10);
  }

  // --- Supplement / manual nutrient adder ---

  onSuplementoNutrienteChange(event: Event): void {
    const nombre = (event.target as HTMLSelectElement).value;
    this.suplementoNutriente.set(nombre);
    const info = NUTRIENTES_PLANOS.find((n) => n.nombre === nombre);
    if (info) {
      this.suplementoUnidad.set(info.unidad);
    }
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onSuplementoCantidadInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const limpio = sanitizarDecimalTexto(inputEl.value);
    if (inputEl.value !== limpio) {
      inputEl.value = limpio;
    }
    this.suplementoCantidadTexto.set(limpio);
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  onSuplementoUnidadChange(event: Event): void {
    this.suplementoUnidad.set((event.target as HTMLSelectElement).value);
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  agregarSuplemento(): void {
    const cantidad = parseFloat(this.suplementoCantidadTexto().replace(',', '.'));
    const res = construirItemSuplementoManual(
      this.suplementoNutriente(),
      cantidad,
      this.suplementoUnidad(),
    );
    if (!res.ok) {
      this.errorMensaje.set(res.error);
      this.ui.mostrarToast(res.error, 3200, 'error');
      return;
    }

    this.itemsBorrador.update((lista) => [...lista, res.item]);
    this.suplementoCantidadTexto.set('');
    this.errorMensaje.set('');
  }

  // --- Draft item edit & delete ---

  onCantidadItemChange(index: number, event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const raw = sanitizarDecimalTexto(inputEl.value);
    const num = parseFloat(raw);
    const actual = this.itemsBorrador()[index];
    if (!actual) return;

    const res = actualizarCantidadItemComida(actual, num);
    if (!res.ok) {
      this.errorMensaje.set(res.error);
      this.ui.mostrarToast(res.error, 3200, 'error');
      const displayAnterior = this.itemsBorradorDisplay()[index]?.cantidadTexto || '100';
      inputEl.value = displayAnterior;
      return;
    }

    this.itemsBorrador.update((lista) =>
      lista.map((item, idx) => (idx === index ? res.item : item)),
    );
    this.errorMensaje.set('');
  }

  quitarItemBorrador(index: number): void {
    this.itemsBorrador.update((lista) => lista.filter((_, idx) => idx !== index));
    if (this.errorMensaje()) this.errorMensaje.set('');
  }

  // --- Saved meals CRUD ---

  cargarParaEditar(meal: ComidaPersonalizada): void {
    this.editandoId.set(meal.id);
    this.nombre.set(meal.nombre);
    this.etiqueta.set(meal.etiqueta);
    this.itemsBorrador.set(
      meal.items
        .map((i) => clonarComidaItemSeguro(i))
        .filter((i): i is ComidaItem => i !== null),
    );
    this.suplementoCantidadTexto.set('');
    this.errorMensaje.set('');
    this.nombreInputRef()?.nativeElement.focus();
  }

  cancelarEdicion(): void {
    this.resetearFormulario();
  }

  confirmarEliminar(meal: ComidaPersonalizada): void {
    const id = meal.id;
    this.ui.mostrarConfirmacion(
      `¿Querés eliminar "${meal.nombre}" de tus comidas guardadas?`,
      () => {
        const eliminada = this.mealsCatalog.eliminarComida(id);
        if (eliminada) {
          if (this.editandoId() === id) {
            this.resetearFormulario();
          }
          this.ui.mostrarToast(`Comida "${meal.nombre}" eliminada.`, 3200, 'exito');
        }
      },
      undefined,
      {
        titulo: 'Eliminar comida',
        tipo: 'eliminar',
        textoAceptar: 'Eliminar',
      },
    );
  }

  resetearFormulario(): void {
    this.editandoId.set(null);
    this.nombre.set('');
    this.etiqueta.set('General');
    this.itemsBorrador.set([]);
    this.categoriaFiltro.set('');
    this.subcategoriaFiltro.set('');
    this.suplementoCantidadTexto.set('');
    this.buscadorActivo.set(false);
    this.poolSugerencias.set([]);
    this.errorMensaje.set('');
  }

  guardarComida(): void {
    const editId = this.editandoId();
    const res = editId
      ? this.mealsCatalog.actualizarComida(editId, {
          nombre: this.nombre(),
          etiqueta: this.etiqueta(),
          items: this.itemsBorrador(),
        })
      : this.mealsCatalog.agregarComida({
          nombre: this.nombre(),
          etiqueta: this.etiqueta(),
          items: this.itemsBorrador(),
        });

    if (!res.ok) {
      this.errorMensaje.set(res.error);
      this.ui.mostrarToast(res.error, 3200, 'error');
      return;
    }

    const mensaje = editId
      ? `Comida actualizada: ${res.comida.nombre}`
      : `Comida guardada: ${res.comida.nombre}`;
    const r = resumirComidaPersonalizada(res.comida.items);
    const subtitulo = `${res.comida.etiqueta} · ${r.cantidadItems} ${r.cantidadItems === 1 ? 'elemento' : 'elementos'} · ${r.energiaKcal} kcal`;

    this.resetearFormulario();
    this.ui.closePanel('custom-meal');
    this.ui.mostrarToast(mensaje, 3200, 'exito', subtitulo);
  }

  formatearMetaComida(meal: ComidaPersonalizada): string {
    const r = resumirComidaPersonalizada(meal.items);
    const elemLabel = r.cantidadItems === 1 ? '1 elemento' : `${r.cantidadItems} elementos`;
    return `${meal.etiqueta} · ${elemLabel} · ${r.energiaKcal} kcal`;
  }
}
