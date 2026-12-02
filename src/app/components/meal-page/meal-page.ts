import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { normalizarTextoBusqueda } from '../../data/foods.data';
import {
  CATEGORIAS_ESTRUCTURA,
  DISTRIBUCION_VDR_BASE,
  VDR_BASE,
} from '../../data/nutrients.data';
import { EditableInput } from '../../directives/editable-input';
import { Alimento, CategoriaGrupo } from '../../models/nutrition.model';
import { FoodsCatalog } from '../../services/foods-catalog';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { DonutChart } from '../donut-chart/donut-chart';
import { ManualEditor } from '../manual-editor/manual-editor';
import { NutrientTable } from '../nutrient-table/nutrient-table';

interface ItemDisplay {
  nombre: string;
  cantidad: string | number;
  unidad: string;
}

const MEAL_ACCENT: Record<string, { color: string; icon: string }> = {
  Desayuno: { color: 'blue', icon: 'bakery_dining' },
  Almuerzo: { color: 'red', icon: 'restaurant' },
  Merienda: { color: 'yellow', icon: 'coffee' },
  Cena: { color: 'green', icon: 'dark_mode' },
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-meal-page',
  imports: [EditableInput, DonutChart, NutrientTable, ManualEditor],
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <div id="meal-page" class="full-page-overlay">
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
        <h3>{{ comida() }}</h3>
      </div>

      <div class="full-page-body" [id]="'comida-' + comida()">
        <section class="seccion-card seccion-card-carga" [class]="cargaAccentClass()">
          <div class="seccion-card-header">
            <span class="seccion-card-title seccion-card-title-with-icon">
              <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">{{ iconoComida() }}</span>
              <span>Alimentos</span>
            </span>
            <span class="seccion-card-count">
              {{ itemsDisplay().length === 1 ? '1 cargado' : itemsDisplay().length + ' cargados' }}
            </span>
          </div>

          <div class="contenedor-select" [class.select-activo]="categoriaSeleccionada() !== ''">
            <span class="material-symbols-outlined select-icon-left" aria-hidden="true">category</span>
            <select
              [id]="'cat-' + comida()"
              class="select-categorias"
              aria-label="Categoría de alimento"
              [value]="categoriaSeleccionada()"
              (change)="onCategoriaChange($event)"
            >
              <option value="">Todas las categorías</option>
              @for (c of categorias(); track c) {
                <option [value]="c">{{ c }}</option>
              }
            </select>
            <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
          </div>

          @if (subcategoriasDisponibles().length > 0) {
            <div class="contenedor-select" [class.select-activo]="subcategoriaSeleccionada() !== ''">
              <span class="material-symbols-outlined select-icon-left" aria-hidden="true">label</span>
              <select
                [id]="'subcat-' + comida()"
                class="select-categorias"
                aria-label="Subcategoría de alimento"
                [value]="subcategoriaSeleccionada()"
                (change)="onSubcategoriaChange($event)"
              >
                <option value="">Todas las subcategorías</option>
                @for (sub of subcategoriasDisponibles(); track sub) {
                  <option [value]="sub">{{ sub }}</option>
                }
              </select>
              <span class="material-symbols-outlined select-icon-right" aria-hidden="true">expand_more</span>
            </div>
          }

          <div class="fila-comida">
            <div class="contenedor-buscador">
              <span class="material-symbols-outlined buscador-icon" aria-hidden="true">search</span>
              <div
                #buscarEl
                [id]="'buscar-' + comida()"
                contenteditable="true"
                appEditableInput
                [esBuscador]="true"
                [maxDigitos]="20"
                class="input-buscador"
                data-max-digitos="20"
                placeholder="Buscar alimento"
                (focus)="onBuscarFocus()"
                (click)="onBuscarFocus()"
                (keydown.arrowDown)="onBuscarFocus()"
                (input)="onBuscarInput()"
              ></div>
              <ul
                #sugerenciasEl
                [id]="'sugerencias-' + comida()"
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
                  @for (a of sugerencias(); track a.nombre) {
                    <li>
                      <button type="button" (click)="onSugerenciaClick(a, $event)">{{ a.nombre }}</button>
                    </li>
                  }
                }
              </ul>
            </div>
            <div class="contenedor-peso">
              <span class="etiqueta-peso">g</span>
              <div
                #pesoEl
                [id]="'peso-' + comida()"
                contenteditable="true"
                appEditableInput
                [soloEnteros]="true"
                inputmode="decimal"
                class="input-peso"
                placeholder="100"
              ></div>
            </div>
          </div>

          <div [id]="'lista-' + comida()">
            @if (itemsDisplay().length > 0) {
              <div
                #listaScrollEl
                class="sin-scrollbar lista-comida-scroll"
                [style.maxHeight]="itemsDisplay().length > 5 ? (listaMaxHeight() ?? '180px') : null"
                [style.overflowY]="itemsDisplay().length > 5 ? 'auto' : null"
              >
                <table>
                  <thead>
                    <tr>
                      <th>Alimento / Nutriente</th>
                      <th>Cantidad</th>
                      <th>Unidad</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (item of itemsDisplay(); track $index) {
                      <tr>
                        <td>{{ item.nombre }}</td>
                        <td>{{ item.cantidad }}</td>
                        <td>{{ item.unidad }}</td>
                        <td>
                          <button
                            type="button"
                            class="btn-eliminar btn-eliminar-item"
                            aria-label="Eliminar"
                            (click)="eliminarItem($index)"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
          @if (items().length > 0) {
            <div class="vista-toggle-bar">
              <button
                type="button"
                [id]="'btn-grafico-' + comida()"
                [class.vista-btn-activo]="graficoVisible()"
                [class.vista-btn-inactivo]="!graficoVisible()"
                [attr.aria-pressed]="graficoVisible()"
                [attr.aria-label]="graficoVisible() ? 'Ocultar gráfico' : 'Mostrar gráfico'"
                [title]="graficoVisible() ? 'Ocultar gráfico' : 'Mostrar gráfico'"
                (click)="toggleGrafico()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">donut_large</span>
                <span class="btn-label">Gráfico</span>
              </button>
              <button
                type="button"
                [id]="'btn-seccion-' + comida()"
                [class.vista-btn-inactivo]="!graficoVisible() && !tablaVisible()"
                [attr.aria-label]="!graficoVisible() && !tablaVisible() ? 'Mostrar gráfico y tablas' : 'Ocultar gráfico y tablas'"
                [title]="!graficoVisible() && !tablaVisible() ? 'Mostrar gráfico y tablas' : 'Ocultar gráfico y tablas'"
                (click)="toggleSeccion()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">
                  {{ !graficoVisible() && !tablaVisible() ? 'visibility' : 'visibility_off' }}
                </span>
                <span class="btn-label">Todo</span>
              </button>
              <button
                type="button"
                [id]="'btn-tabla-' + comida()"
                [class.vista-btn-activo]="tablaVisible()"
                [class.vista-btn-inactivo]="!tablaVisible()"
                [attr.aria-pressed]="tablaVisible()"
                [attr.aria-label]="tablaVisible() ? 'Ocultar tablas' : 'Mostrar tablas'"
                [title]="tablaVisible() ? 'Ocultar tablas' : 'Mostrar tablas'"
                (click)="toggleTabla()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">table_chart</span>
                <span class="btn-label">Tablas</span>
              </button>
            </div>
          }
        </section>

        <div class="contenedor0" [class.hidden]="items().length === 0">

          <section
            [id]="'seccion0-' + comida()"
            [class]="'seccion-card seccion-card-grafico ' + cargaAccentClass()"
            [class.hidden]="!graficoVisible()"
          >
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">{{ iconoComida() }}</span>
                <span [id]="'titulo-grafico-' + comida()">Gráfico Nutricional</span>
              </span>
            </div>
            <app-donut-chart
              [chartKey]="comida()"
              [totales]="totales()"
              [vdr]="vdr()"
              [visible]="items().length > 0 && graficoVisible()"
            />
          </section>

          <section
            [id]="'seccion1-' + comida()"
            class="seccion-tablas-grupo"
            [class.hidden]="!tablaVisible()"
          >
            <div [class]="'tabla-grupo-header ' + cargaAccentClass()">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">{{ iconoComida() }}</span>
                <span [id]="'titulo-tabla-' + comida()" [class.hidden]="modoManual()">
                  Tablas Nutricionales
                </span>
                <span [id]="'titulo-editor-' + comida()" [class.hidden]="!modoManual()">
                  Editor Manual
                </span>
              </span>
              @if (modoManual()) {
                <button
                  type="button"
                  [id]="'btn-volver-tabla-' + comida()"
                  class="tabla-editor-volver"
                  aria-label="Volver a tablas nutricionales"
                  (click)="cerrarModoManual()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                  <span>Tablas</span>
                </button>
              }
            </div>
            @if (!modoManual()) {
              <div class="tabla-actions-bar">
                <button
                  type="button"
                  [id]="'btn-nutrientes-' + comida()"
                  [class.vista-btn-activo]="mostrarTodos()"
                  [class.vista-btn-inactivo]="!mostrarTodos()"
                  [attr.aria-pressed]="mostrarTodos()"
                  [attr.aria-label]="mostrarTodos() ? 'Ocultar nutrientes vacíos' : 'Mostrar todos los nutrientes'"
                  [title]="mostrarTodos() ? 'Ocultar nutrientes vacíos' : 'Mostrar todos los nutrientes'"
                  (click)="toggleNutrientes()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">checklist</span>
                  <span class="btn-label">Todos</span>
                </button>
                <button
                  type="button"
                  [id]="'btn-aplicar-' + comida()"
                  class="vista-btn-inactivo"
                  aria-label="Agregar nutrientes"
                  title="Agregar nutrientes"
                  (click)="abrirModoManual()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">edit_note</span>
                  <span class="btn-label">Agregar</span>
                </button>
              </div>
            }
            <div [id]="'tabla-' + comida()" [class.hidden]="modoManual()">
              <app-nutrient-table
                [totales]="totales()"
                [vdr]="vdr()"
                [distribucionVdr]="distribucionVdr()"
                [comida]="comida()"
                [mostrarTodos]="mostrarTodos()"
                [accentClass]="cargaAccentClass()"
              />
            </div>
            <div [id]="'editor-' + comida()" [class.hidden]="!modoManual()">
              <app-manual-editor
                #manualEditor
                [comida]="comida()"
                [totales]="totales()"
                [vdr]="vdr()"
                [distribucionVdr]="distribucionVdr()"
                [accentClass]="cargaAccentClass()"
                [activo]="modoManual()"
                (aplicarSolicitado)="aplicarDesdeEditor()"
              />
            </div>
            <button type="button" class="btn-compartir" (click)="compartirResultados()">
              <span class="material-symbols-outlined" aria-hidden="true">share</span>
              <span class="btn-label">Compartir</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  `,
})
export class MealPage {
  private readonly store = inject(NutritionStore);
  private readonly ui = inject(UiOverlay);
  readonly foodsCatalog = inject(FoodsCatalog);
  private readonly platformId = inject(PLATFORM_ID);

  readonly comida = input.required<string>();

  private readonly buscarRef = viewChild<ElementRef<HTMLDivElement>>('buscarEl');
  private readonly sugerenciasRef = viewChild<ElementRef<HTMLUListElement>>('sugerenciasEl');
  private readonly pesoRef = viewChild<ElementRef<HTMLDivElement>>('pesoEl');
  private readonly listaScrollRef = viewChild<ElementRef<HTMLDivElement>>('listaScrollEl');
  private readonly manualEditorRef = viewChild<ManualEditor>('manualEditor');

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
    return [...mapa.entries()]
      .sort(([a], [b]) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
      .map(([categoria, subs]) => ({
        categoria,
        subcategorias: [...subs].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })),
      }));
  });
  readonly categorias = computed<string[]>(() =>
    this.gruposCategorias().map((g) => g.categoria),
  );
  readonly categoriaSeleccionada = signal<string>('');
  readonly subcategoriaSeleccionada = signal<string>('');
  readonly subcategoriasDisponibles = computed<string[]>(() => {
    const cat = this.categoriaSeleccionada();
    if (!cat) return [];
    return this.gruposCategorias().find((g) => g.categoria === cat)?.subcategorias ?? [];
  });
  readonly buscadorActivo = signal<boolean>(false);
  private readonly poolSugerencias = signal<Alimento[]>([]);
  private readonly limiteSugerencias = signal<number>(10);
  readonly sugerencias = computed<Alimento[]>(() =>
    this.poolSugerencias().slice(0, this.limiteSugerencias()),
  );

  readonly graficoVisible = signal<boolean>(true);
  readonly tablaVisible = signal<boolean>(true);
  readonly modoManual = signal<boolean>(false);
  readonly listaMaxHeight = signal<string | null>(null);

  readonly cargaAccentClass = computed(() => {
    const meta = MEAL_ACCENT[this.comida()];
    return meta ? `meal-accent-${meta.color}` : 'meal-accent-blue';
  });

  readonly iconoComida = computed(() => {
    return (MEAL_ACCENT[this.comida()] || { icon: 'restaurant' }).icon;
  });

  constructor() {
    if (isPlatformBrowser(this.platformId) && !this.foodsCatalog.cargado()) {
      void this.foodsCatalog.cargarAlimentos();
    }

    effect(() => {
      const alimentos = this.foodsCatalog.alimentos();
      if (alimentos.length === 0) return;
      untracked(() => {
        if (this.buscadorActivo() && this.poolSugerencias().length === 0) {
          const buscar = this.buscarRef()?.nativeElement;
          if (buscar && (buscar.textContent || '').trim() !== '') {
            this.onBuscarInput();
          } else {
            this.actualizarPoolAleatorio();
          }
        }
      });
    });

    afterRenderEffect(() => {
      const count = this.itemsDisplay().length;
      const container = this.listaScrollRef()?.nativeElement;
      if (!isPlatformBrowser(this.platformId) || count <= 5 || !container) {
        if (this.listaMaxHeight() !== null) {
          this.listaMaxHeight.set(null);
        }
        return;
      }
      const rows = container.querySelectorAll<HTMLTableRowElement>('tbody tr');
      const fifthRow = rows.item(4);
      if (fifthRow) {
        const exactHeight = `${fifthRow.offsetTop + fifthRow.offsetHeight}px`;
        if (this.listaMaxHeight() !== exactHeight) {
          this.listaMaxHeight.set(exactHeight);
        }
      }
    });
  }

  readonly items = computed(() => {
    return this.store.datosComidas()[this.comida()] || [];
  });

  readonly itemsDisplay = computed<ItemDisplay[]>(() => {
    return this.items().map(({ alimento, peso }) => {
      if (alimento?.esManual && alimento.displayManual) {
        const partes = alimento.displayManual.trim().split(' ');
        const unidad = partes.pop() || '';
        const cantidad = partes.pop() || '';
        const nombre = partes.join(' ');
        return { nombre, cantidad, unidad };
      }
      return {
        nombre: alimento.nombre,
        cantidad: peso,
        unidad: alimento.unidad || 'g',
      };
    });
  });

  readonly totales = computed(() => {
    this.items();
    return this.store.calcularComida(this.comida());
  });

  readonly vdr = computed(() => {
    return this.store.vdr() || VDR_BASE;
  });

  readonly distribucionVdr = computed(() => {
    return this.store.distribucionVDR() || DISTRIBUCION_VDR_BASE;
  });

  readonly mostrarTodos = computed(() => {
    return !!this.store.mostrarTodosLosNutrientes()[this.comida()];
  });

  cerrar(): void {
    this.ui.closePage();
  }

  onCategoriaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.categoriaSeleccionada.set(val);
    const subs = val
      ? (this.gruposCategorias().find((g) => g.categoria === val)?.subcategorias ?? [])
      : [];
    if (!subs.includes(this.subcategoriaSeleccionada())) {
      this.subcategoriaSeleccionada.set('');
    }
    if (
      this.buscadorActivo() ||
      this.poolSugerencias().length > 0 ||
      (this.buscarRef()?.nativeElement.textContent || '').trim()
    ) {
      this.onBuscarInput();
    }
  }

  onSubcategoriaChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.subcategoriaSeleccionada.set(val);
    if (
      this.buscadorActivo() ||
      this.poolSugerencias().length > 0 ||
      (this.buscarRef()?.nativeElement.textContent || '').trim()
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
    if ((buscar.textContent || '').trim() === '' && this.poolSugerencias().length === 0) {
      this.actualizarPoolAleatorio();
    }
  }

  onBuscarInput(): void {
    const buscar = this.buscarRef()?.nativeElement;
    if (!buscar) return;
    this.buscadorActivo.set(true);
    const val = normalizarTextoBusqueda(buscar.textContent || '');
    const cat = this.categoriaSeleccionada();
    const sub = this.subcategoriaSeleccionada();

    if (val === '') {
      this.actualizarPoolAleatorio();
      return;
    }

    const coinciden = this.foodsCatalog
      .alimentos()
      .filter(
        (a) =>
          this.coincideCategoria(a, cat, sub) && normalizarTextoBusqueda(a.nombre).includes(val),
      );

    const calcularRango = (nombreNorm: string): number => {
      if (nombreNorm.startsWith(val)) return 0;
      if (nombreNorm.split(/\s+/).some((palabra) => palabra.startsWith(val))) return 1;
      return 2;
    };

    const filtrados = [...coinciden].sort((a, b) => {
      const normA = normalizarTextoBusqueda(a.nombre);
      const normB = normalizarTextoBusqueda(b.nombre);
      const rangoDiff = calcularRango(normA) - calcularRango(normB);
      if (rangoDiff !== 0) return rangoDiff;
      return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
    });

    this.poolSugerencias.set(filtrados);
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
    const cat = this.categoriaSeleccionada();
    const sub = this.subcategoriaSeleccionada();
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
    if (!isPlatformBrowser(this.platformId)) return;
    const target = e.target as Node | null;
    const buscar = this.buscarRef()?.nativeElement;
    const sugerencias = this.sugerenciasRef()?.nativeElement;
    const peso = this.pesoRef()?.nativeElement;
    if (!buscar || !sugerencias || !peso || !target) return;

    const clickedInside =
      buscar.contains(target) || sugerencias.contains(target) || peso.contains(target);
    if (!clickedInside) {
      buscar.textContent = '';
      this.buscadorActivo.set(false);
      this.poolSugerencias.set([]);
      this.limiteSugerencias.set(10);
      peso.textContent = '';
    }
  }

  private seleccionarAlimento(alimento: Alimento): void {
    const buscar = this.buscarRef()?.nativeElement;
    const pesoEl = this.pesoRef()?.nativeElement;
    if (!buscar || !pesoEl) return;

    const pesoTexto = (pesoEl.textContent || '').trim();
    const peso = pesoTexto === '' ? 100 : parseFloat(pesoTexto);
    const res = this.store.agregarAlimento(this.comida(), alimento, peso);

    if (!res.ok) {
      if (res.focusPeso) {
        setTimeout(() => pesoEl.focus(), 1000);
      }
      return;
    }

    buscar.textContent = '';
    pesoEl.textContent = '';
    this.buscadorActivo.set(false);
    this.poolSugerencias.set([]);
    this.limiteSugerencias.set(10);
  }

  eliminarItem(index: number): void {
    this.store.eliminarItem(this.comida(), index);
  }

  toggleGrafico(): void {
    this.graficoVisible.update((v) => !v);
  }

  toggleTabla(): void {
    this.tablaVisible.update((v) => !v);
  }

  toggleSeccion(): void {
    const ambasOcultas = !this.graficoVisible() && !this.tablaVisible();
    this.graficoVisible.set(ambasOcultas);
    this.tablaVisible.set(ambasOcultas);
  }

  toggleNutrientes(): void {
    this.store.toggleMostrarTodosNutrientes(this.comida());
  }

  abrirModoManual(): void {
    this.manualEditorRef()?.resetear();
    this.modoManual.set(true);
  }

  cerrarModoManual(): void {
    this.manualEditorRef()?.resetear();
    this.modoManual.set(false);
  }

  aplicarDesdeEditor(): void {
    if (!this.modoManual()) return;
    this.manualEditorRef()?.aplicarManual();
    this.modoManual.set(false);
  }

  compartirResultados(): void {
    this.store.compartirResultados(this.comida());
  }
}
