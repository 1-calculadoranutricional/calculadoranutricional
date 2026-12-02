import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { NUTRIENTES, NUTRIENTES_PLANOS } from '../../data/nutrients.data';
import { EditableInput } from '../../directives/editable-input';
import { NutrienteInfo } from '../../models/nutrition.model';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import {
  CONVERSIONES,
  convertir,
  evaluarMetaOLimite,
  tipoUnidad,
} from '../../utils/nutrition.utils';

interface FilaEditor {
  tipo: 'subtitulo' | 'nutriente';
  subtitulo?: string;
  nutriente?: NutrienteInfo;
  unidades?: string[];
  unidadActual?: string;
  porc?: string;
  porcTxt?: string;
  color?: string;
  sinVdr?: boolean;
  esCalculada?: boolean;
  valorCalculado?: string;
  valorCalculadoNum?: number;
  visibleFiltro: boolean;
}

interface SubTablaEditor {
  titulo?: string;
  esLimite?: boolean;
  filas: FilaEditor[];
  visibleFiltro: boolean;
}

interface TablaEditor {
  categoria: string;
  icono: string;
  subtablas: SubTablaEditor[];
  visibleFiltro: boolean;
}

const CATEGORIA_ICONO: Record<string, string> = {
  'Peso Total': 'scale',
  Macronutrientes: 'pie_chart',
  Micronutrientes: 'science',
  'Nutrientes no esenciales': 'shield',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-manual-editor',
  imports: [EditableInput],
  template: `
    <div #editorRoot class="editor-manual-root">
      <div class="editor-search-wrap">
        <span class="material-symbols-outlined editor-search-icon" aria-hidden="true">search</span>
        <input
          #filtroInputEl
          type="search"
          class="editor-search-input"
          [id]="'buscar-manual-' + comida()"
          [value]="filtroTexto()"
          placeholder="Buscar nutriente"
          aria-label="Buscar nutriente"
          autocomplete="off"
          (input)="onFiltroInput($event)"
          (keydown.escape)="limpiarFiltro(true)"
        />
        @if (filtroTexto()) {
          <button
            type="button"
            class="editor-search-clear"
            aria-label="Limpiar búsqueda"
            title="Limpiar búsqueda"
            (click)="limpiarFiltro(true)"
          >
            <span class="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        }
      </div>

      @if (tieneFiltroActivo() && !hayCoincidencias()) {
        <div class="editor-search-empty">
          <p>No se encontraron nutrientes para «{{ filtroTexto().trim() }}».</p>
          <button type="button" class="btn-secundario" (click)="limpiarFiltro(true)">
            Mostrar todos
          </button>
        </div>
      }

      <div
        #editorTablaWrap
        (focusin)="onTablaFocusIn($event)"
        (focusout)="onTablaFocusOut()"
      >
        @for (tabla of tablas(); track tabla.categoria) {
          <section
            [class]="'seccion-card ' + accentClass()"
            [class.hidden]="!tabla.visibleFiltro"
          >
            <button
              type="button"
              class="seccion-card-header seccion-card-header-toggle"
              [class.is-collapsed]="!tieneFiltroActivo() && cardsColapsadas()[tabla.categoria]"
              [attr.aria-expanded]="tieneFiltroActivo() || !cardsColapsadas()[tabla.categoria]"
              (click)="toggleCard(tabla.categoria)"
            >
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                  {{ tabla.icono }}
                </span>
                <span>{{ tabla.categoria }}</span>
              </span>
              <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                {{
                  !tieneFiltroActivo() && cardsColapsadas()[tabla.categoria]
                    ? 'expand_more'
                    : 'expand_less'
                }}
              </span>
            </button>

            <div [class.hidden]="!tieneFiltroActivo() && cardsColapsadas()[tabla.categoria]">
              @for (sub of tabla.subtablas; track sub.titulo || $index) {
                <table [class.hidden]="!sub.visibleFiltro">
                  <thead>
                    <tr>
                      <th>Nutriente</th>
                      <th>Cantidad</th>
                      <th>Unidad</th>
                      <th>{{ sub.esLimite ? 'Límite%' : 'VDR%' }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @if (sub.titulo) {
                      <tr>
                        <td colspan="4" class="tabla-categoria">
                          <button
                            type="button"
                            class="tabla-categoria-btn"
                            [attr.aria-expanded]="
                              tieneFiltroActivo() ||
                              !subColapsadas()[tabla.categoria + ':' + sub.titulo]
                            "
                            (click)="toggleSubtabla(tabla.categoria + ':' + sub.titulo)"
                          >
                            <span>{{ sub.titulo }}</span>
                            <span class="material-symbols-outlined tabla-sub-chevron" aria-hidden="true">
                              {{
                                !tieneFiltroActivo() &&
                                subColapsadas()[tabla.categoria + ':' + sub.titulo]
                                  ? 'expand_more'
                                  : 'expand_less'
                              }}
                            </span>
                          </button>
                        </td>
                      </tr>
                    }
                    @for (fila of sub.filas; track $index) {
                      @if (fila.tipo === 'subtitulo') {
                        <tr
                          [class.hidden]="
                            !fila.visibleFiltro ||
                            (!tieneFiltroActivo() &&
                              sub.titulo &&
                              subColapsadas()[tabla.categoria + ':' + sub.titulo])
                          "
                        >
                          <td colspan="4" class="tabla-subcategoria">
                            {{ fila.subtitulo }}
                          </td>
                        </tr>
                      } @else if (fila.nutriente; as n) {
                        <tr
                          [class.hidden]="
                            !fila.visibleFiltro ||
                            (!tieneFiltroActivo() &&
                              sub.titulo &&
                              subColapsadas()[tabla.categoria + ':' + sub.titulo])
                          "
                        >
                          <td>{{ n.nombre }}</td>
                          <td (click)="enfocarCelda($event)">
                            @if (fila.esCalculada) {
                              <div
                                class="w-full editor-celda-calculada"
                                [class.editor-celda-calculada-activa]="(fila.valorCalculadoNum || 0) > 0"
                                [attr.data-nutriente-calculado]="n.nombre"
                                [attr.aria-label]="n.nombre + ' calculada automáticamente'"
                                [title]="
                                  n.nombre === 'Energía'
                                    ? 'Se calcula automáticamente a partir de proteínas, carbohidratos y grasas'
                                    : 'Se calcula automáticamente a partir de los nutrientes sólidos ingresados'
                                "
                              >
                                {{ fila.valorCalculado }}
                              </div>
                            } @else {
                              <div
                                contenteditable="true"
                                inputmode="decimal"
                                appEditableInput
                                [permitirDecimales]="true"
                                [attr.data-nutriente]="n.nombre"
                                class="w-full"
                                placeholder="0.00"
                                (input)="onCeldaInput($event, n)"
                              ></div>
                            }
                          </td>
                          <td>
                            <select
                              class="select-editor"
                              tabindex="-1"
                              [attr.data-unidad]="n.nombre"
                              (change)="onUnidadChange($event, n)"
                            >
                              @for (u of fila.unidades || []; track u) {
                                <option
                                  [value]="u"
                                  [selected]="u === fila.unidadActual"
                                  [attr.data-unidad-original]="n.unidad"
                                >
                                  {{ u }}
                                </option>
                              }
                            </select>
                          </td>
                          <td [id]="'vdr-' + comida() + '-' + n.nombre" [style.color]="fila.color">
                            {{ fila.porcTxt }}
                          </td>
                        </tr>
                      }
                    }
                  </tbody>
                </table>
              }
            </div>
          </section>
        }
      </div>

      @if (activo()) {
        <div
          class="editor-floating-dock"
          [class]="accentClass()"
          [class.is-visible]="mostrarDock()"
          [attr.aria-hidden]="!mostrarDock()"
          [style.transform]="dockTransform()"
          role="region"
          aria-label="Acciones rápidas del editor manual"
        >
          <div class="editor-dock-info">
            <div class="editor-dock-title">
              @if (resumenPendiente().cantidadNutrientes > 0) {
                {{
                  resumenPendiente().cantidadNutrientes === 1
                    ? '1 nutriente listo'
                    : resumenPendiente().cantidadNutrientes + ' nutrientes listos'
                }}
              } @else if (nutrienteEnfocado()) {
                {{ nutrienteEnfocado() }}
              } @else {
                Editor manual
              }
            </div>
            <div class="editor-dock-subtitle">
              @if (resumenPendiente().cantidadNutrientes > 0) {
                {{ resumenPendiente().subtitulo }}
              } @else {
                Ingresá una cantidad para agregar
              }
            </div>
          </div>

          <div class="editor-dock-actions">
            @if (resumenPendiente().cantidadNutrientes > 0) {
              <button
                type="button"
                class="editor-dock-btn-clear"
                aria-label="Limpiar valores cargados"
                title="Limpiar valores"
                (mousedown)="$event.preventDefault()"
                (click)="limpiarValores()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            }
            <button
              type="button"
              class="editor-dock-btn-apply"
              [disabled]="resumenPendiente().cantidadNutrientes === 0"
              (mousedown)="$event.preventDefault()"
              (click)="solicitarAplicar()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">check</span>
              <span>Aplicar</span>
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class ManualEditor {
  private readonly store = inject(NutritionStore);
  private readonly ui = inject(UiOverlay);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly comida = input.required<string>();
  readonly totales = input.required<Record<string, number | null>>();
  readonly vdr = input.required<Record<string, number>>();
  readonly distribucionVdr = input.required<Record<string, number>>();
  readonly accentClass = input<string>('meal-accent-blue');
  readonly activo = input<boolean>(false);

  readonly aplicarSolicitado = output<void>();

  private readonly editorRootRef = viewChild<ElementRef<HTMLDivElement>>('editorRoot');
  private readonly editorTablaWrapRef = viewChild<ElementRef<HTMLDivElement>>('editorTablaWrap');
  private readonly filtroInputRef = viewChild<ElementRef<HTMLInputElement>>('filtroInputEl');

  readonly cardsColapsadas = signal<Record<string, boolean>>({});
  readonly subColapsadas = signal<Record<string, boolean>>({});
  readonly filtroTexto = signal<string>('');
  readonly editorEnfocado = signal<boolean>(false);
  readonly nutrienteEnfocado = signal<string>('');
  readonly keyboardOffset = signal<number>(0);

  private blurTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly onViewportResize = () => {
    this.actualizarKeyboardOffset();
  };

  constructor() {
    if (isPlatformBrowser(this.platformId) && window.visualViewport) {
      window.visualViewport.addEventListener('resize', this.onViewportResize);
      window.visualViewport.addEventListener('scroll', this.onViewportResize);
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
      if (!this.activo()) {
        if (this.blurTimer !== null) {
          clearTimeout(this.blurTimer);
          this.blurTimer = null;
        }
        this.editorEnfocado.set(false);
        this.nutrienteEnfocado.set('');
        this.keyboardOffset.set(0);
      }
    });
  }

  readonly terminoFiltro = computed(() => this.normalizarTexto(this.filtroTexto()));
  readonly tieneFiltroActivo = computed(() => this.terminoFiltro().length > 0);

  readonly energiaCalculadaKcal = computed(() => this.calcularEnergiaManualKcal(this.comida()));
  readonly solidosCalculadosG = computed(() => this.calcularSolidosManualG(this.comida()));

  readonly resumenPendiente = computed(() => {
    const key = this.comida();
    const manualMap = this.store.datosManuales()[key] || {};
    const unidadesMap = this.store.datosManualesUnidades()[key] || {};
    const activos = Object.entries(manualMap).filter(([, val]) => (val || 0) > 0);
    const cantidadNutrientes = activos.length;

    const energia = parseFloat(this.energiaCalculadaKcal().toFixed(1));
    const solidos = parseFloat(this.solidosCalculadosG().toFixed(1));
    const partes: string[] = [];
    if (energia > 0) partes.push(`+${energia} kcal`);
    if (solidos > 0) partes.push(`+${solidos} g sólidos`);
    if (partes.length === 0 && cantidadNutrientes === 1) {
      const [nombre, valor] = activos[0];
      const unidad =
        unidadesMap[nombre] || NUTRIENTES_PLANOS.find((item) => item.nombre === nombre)?.unidad || '';
      partes.push(`${nombre}: ${valor} ${unidad}`.trim());
    } else if (partes.length === 0 && cantidadNutrientes > 1) {
      partes.push(`Listo para agregar a ${key}`);
    }

    return {
      cantidadNutrientes,
      subtitulo: partes.join(' · '),
    };
  });

  readonly mostrarDock = computed(
    () =>
      this.activo() &&
      (this.editorEnfocado() || this.resumenPendiente().cantidadNutrientes > 0),
  );

  readonly dockTransform = computed(() =>
    this.mostrarDock()
      ? `translate3d(0, -${this.keyboardOffset()}px, 0)`
      : 'translate3d(0, calc(100% + 24px), 0)',
  );

  readonly tablas = computed<TablaEditor[]>(() => {
    const key = this.comida();
    const calculo = this.totales();
    const vdr = this.vdr();
    const dist = this.distribucionVdr();
    const comidaReal = this.comida();
    const manualMap = this.store.datosManuales()[key] || {};
    const unidadesMap = this.store.datosManualesUnidades()[key] || {};
    const energiaKcal = this.energiaCalculadaKcal();
    const solidosG = this.solidosCalculadosG();
    const termino = this.terminoFiltro();

    const construirFilas = (nodo: unknown): FilaEditor[] => {
      const filas: FilaEditor[] = [];

      if (Array.isArray(nodo)) {
        (nodo as NutrienteInfo[]).forEach((n) => {
          const esEnergia = n.nombre === 'Energía';
          const esSolidos = n.nombre === 'Sólidos totales';
          const esCalculada = esEnergia || esSolidos;
          const uA = unidadesMap[n.nombre] || n.unidad;
          const valEnBase = esEnergia
            ? energiaKcal
            : esSolidos
              ? solidosG
              : convertir(manualMap[n.nombre] || 0, uA, n.unidad);
          const total = valEnBase + ((calculo[n.nombre] as number) || 0);

          const valEnUnidadActual = esCalculada ? convertir(valEnBase, n.unidad, uA) : 0;
          const valorCalculadoNum = esCalculada ? parseFloat(valEnUnidadActual.toFixed(2)) : 0;
          const valorCalculado = esCalculada
            ? valorCalculadoNum > 0
              ? valorCalculadoNum.toString()
              : '0.00'
            : undefined;

          const base = vdr[n.nombre];
          const obj = dist[comidaReal] ?? 25;
          const evalRes = evaluarMetaOLimite(total, base, obj, false, Boolean(n.esLimite));
          const sinVdr = !evalRes.tieneMeta;
          const porc = evalRes.porcTxt.endsWith('%') ? evalRes.porcTxt.slice(0, -1) : '0.0';
          const col = evalRes.color;

          const tipoOrig = tipoUnidad(n.unidad);
          let unidades: string[] = [];
          if (tipoOrig) {
            unidades = Object.keys(CONVERSIONES[tipoOrig]);
            if ((tipoOrig === 'masa' || tipoOrig === 'volumen') && n.nombre === 'Agua') {
              const tipoExtra = tipoOrig === 'masa' ? 'volumen' : 'masa';
              unidades = [...new Set([...unidades, ...Object.keys(CONVERSIONES[tipoExtra])])];
            }
          }

          filas.push({
            tipo: 'nutriente',
            nutriente: n,
            unidades,
            unidadActual: uA,
            porc,
            porcTxt: evalRes.porcTxt,
            color: col,
            sinVdr,
            esCalculada,
            valorCalculado,
            valorCalculadoNum,
            visibleFiltro: !termino || this.normalizarTexto(n.nombre).includes(termino),
          });
        });
      } else if (nodo && typeof nodo === 'object') {
        for (const [sub, subn] of Object.entries(nodo as Record<string, unknown>)) {
          const subFilas = construirFilas(subn);
          const subCoincide = subFilas.some((f) => f.tipo === 'nutriente' && f.visibleFiltro);
          filas.push({
            tipo: 'subtitulo',
            subtitulo: sub,
            visibleFiltro: !termino || subCoincide,
          });
          filas.push(...subFilas);
        }
      }

      return filas;
    };

    const nodoTieneLimites = (nodo: unknown): boolean => {
      if (Array.isArray(nodo)) {
        return (nodo as NutrienteInfo[]).some((n) => Boolean(n.esLimite));
      }
      if (nodo && typeof nodo === 'object') {
        return Object.values(nodo as Record<string, unknown>).some((v) => nodoTieneLimites(v));
      }
      return false;
    };

    const res: TablaEditor[] = [];
    for (const [cat, contn] of Object.entries(NUTRIENTES)) {
      const subtablas: SubTablaEditor[] = [];
      if (contn && typeof contn === 'object' && !Array.isArray(contn)) {
        for (const [subCat, subCont] of Object.entries(contn as Record<string, unknown>)) {
          const filas = construirFilas(subCont);
          if (filas.length > 0) {
            const visibleFiltro =
              !termino || filas.some((f) => f.tipo === 'nutriente' && f.visibleFiltro);
            subtablas.push({
              titulo: subCat,
              esLimite: cat === 'Nutrientes no esenciales' && nodoTieneLimites(subCont),
              filas,
              visibleFiltro,
            });
          }
        }
      } else {
        const filas = construirFilas(contn);
        if (filas.length > 0) {
          const visibleFiltro =
            !termino || filas.some((f) => f.tipo === 'nutriente' && f.visibleFiltro);
          subtablas.push({
            esLimite: cat === 'Nutrientes no esenciales' && nodoTieneLimites(contn),
            filas,
            visibleFiltro,
          });
        }
      }

      if (subtablas.length > 0) {
        res.push({
          categoria: cat,
          icono: CATEGORIA_ICONO[cat] || 'edit_note',
          subtablas,
          visibleFiltro: !termino || subtablas.some((sub) => sub.visibleFiltro),
        });
      }
    }
    return res;
  });

  readonly hayCoincidencias = computed(() =>
    this.tablas().some((tabla) => tabla.visibleFiltro),
  );

  private normalizarTexto(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  private actualizarKeyboardOffset(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const vv = window.visualViewport;
    if (!vv) {
      this.keyboardOffset.set(0);
      return;
    }
    const offset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
    this.keyboardOffset.set(offset > 60 ? Math.round(offset) : 0);
  }

  onFiltroInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.filtroTexto.set(val);
  }

  limpiarFiltro(enfocar = false): void {
    this.filtroTexto.set('');
    if (enfocar) {
      this.filtroInputRef()?.nativeElement.focus();
    }
  }

  onTablaFocusIn(event: FocusEvent): void {
    if (this.blurTimer !== null) {
      clearTimeout(this.blurTimer);
      this.blurTimer = null;
    }
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const fila = target.closest('tr');
    const celda = fila?.querySelector<HTMLElement>('[contenteditable][data-nutriente]');
    if (!celda) return;
    this.editorEnfocado.set(true);
    this.nutrienteEnfocado.set(celda.dataset['nutriente'] || '');
    this.actualizarKeyboardOffset();
  }

  onTablaFocusOut(): void {
    if (this.blurTimer !== null) {
      clearTimeout(this.blurTimer);
    }
    this.blurTimer = setTimeout(() => {
      this.blurTimer = null;
      if (!isPlatformBrowser(this.platformId)) return;
      const wrap = this.editorTablaWrapRef()?.nativeElement;
      const active = document.activeElement;
      if (wrap && active && wrap.contains(active)) {
        return;
      }
      this.editorEnfocado.set(false);
      this.nutrienteEnfocado.set('');
      this.keyboardOffset.set(0);
    }, 120);
  }

  solicitarAplicar(): void {
    if (this.resumenPendiente().cantidadNutrientes === 0) return;
    this.aplicarSolicitado.emit();
  }

  toggleCard(categoria: string): void {
    if (this.tieneFiltroActivo()) return;
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: !map[categoria],
    }));
  }

  toggleSubtabla(key: string): void {
    if (this.tieneFiltroActivo()) return;
    this.subColapsadas.update((map) => ({
      ...map,
      [key]: !map[key],
    }));
  }

  private calcularEnergiaManualKcal(
    comidaKey: string,
    overrides?: Record<string, number>,
  ): number {
    const manualMap = this.store.datosManuales()[comidaKey] || {};
    const unidadesMap = this.store.datosManualesUnidades()[comidaKey] || {};

    const valorEnGramos = (nombre: string): number => {
      const val = overrides && nombre in overrides ? overrides[nombre] : manualMap[nombre] || 0;
      if (!val) return 0;
      const unidad = unidadesMap[nombre] || 'g';
      return convertir(val, unidad, 'g');
    };

    const protG = valorEnGramos('Proteínas');
    const carbG = valorEnGramos('Carbohidratos');
    const grasG = valorEnGramos('Grasas totales');
    const alcG = valorEnGramos('Alcohol (etanol)');

    return protG * 4 + carbG * 4 + grasG * 9 + alcG * 7;
  }

  private sumarGrupoEnGramos(
    nodo: unknown,
    manualMap: Record<string, number>,
    unidadesMap: Record<string, string>,
    overrides?: Record<string, number>,
  ): number {
    if (Array.isArray(nodo)) {
      let suma = 0;
      for (const n of nodo as NutrienteInfo[]) {
        const val = overrides && n.nombre in overrides ? overrides[n.nombre] : manualMap[n.nombre] || 0;
        if (!val) continue;
        const unidad = unidadesMap[n.nombre] || n.unidad;
        if (tipoUnidad(unidad) === 'masa') {
          suma += convertir(val, unidad, 'g');
        }
      }
      return suma;
    }
    if (nodo && typeof nodo === 'object') {
      let suma = 0;
      for (const sub of Object.values(nodo as Record<string, unknown>)) {
        suma += this.sumarGrupoEnGramos(sub, manualMap, unidadesMap, overrides);
      }
      return suma;
    }
    return 0;
  }

  private calcularSolidosManualG(
    comidaKey: string,
    overrides?: Record<string, number>,
  ): number {
    const manualMap = this.store.datosManuales()[comidaKey] || {};
    const unidadesMap = this.store.datosManualesUnidades()[comidaKey] || {};

    const valorEnGramos = (nombre: string): number => {
      const val = overrides && nombre in overrides ? overrides[nombre] : manualMap[nombre] || 0;
      if (!val) return 0;
      const unidad = unidadesMap[nombre] || 'g';
      return convertir(val, unidad, 'g');
    };

    const macros = NUTRIENTES['Macronutrientes'] as Record<string, unknown> | undefined;
    const protG = valorEnGramos('Proteínas');
    const carbG = valorEnGramos('Carbohidratos');
    const grasG = valorEnGramos('Grasas totales');
    const compProtG = this.sumarGrupoEnGramos(
      macros?.['Componentes de proteínas'],
      manualMap,
      unidadesMap,
      overrides,
    );
    const compCarbosG = this.sumarGrupoEnGramos(
      macros?.['Componentes de carbohidratos'],
      manualMap,
      unidadesMap,
      overrides,
    );
    const compGrasasG = this.sumarGrupoEnGramos(
      macros?.['Componentes de grasas totales'],
      manualMap,
      unidadesMap,
      overrides,
    );
    const microG = this.sumarGrupoEnGramos(
      NUTRIENTES['Micronutrientes'],
      manualMap,
      unidadesMap,
      overrides,
    );

    return (
      Math.max(protG, compProtG) +
      Math.max(carbG, compCarbosG) +
      Math.max(grasG, compGrasasG) +
      microG
    );
  }

  private formatNumber(v: number): string {
    if (isNaN(v)) return '';
    return parseFloat(v.toFixed(2)).toString();
  }

  enfocarCelda(event: MouseEvent): void {
    const td = event.currentTarget as HTMLElement;
    const editable = td.querySelector<HTMLElement>('[contenteditable="true"]');
    if (editable && event.target !== editable) {
      editable.focus();
    }
  }

  onCeldaInput(e: Event, n: NutrienteInfo): void {
    const target = e.target as HTMLElement;
    let texto = target.textContent || '';
    texto = texto.replace(/[^0-9.,]/g, '').replace(',', '.');
    const partes = texto.split('.');
    if (partes.length > 2) texto = partes[0] + '.' + partes.slice(1).join('');

    const match = texto.match(/^(\d{0,7})(?:\.(\d{0,2}))?$/);
    if (!match) {
      const [enteros, decimales] = texto.split('.');
      const ent = (enteros || '').slice(0, 7);
      const dec = (decimales || '').slice(0, 2);
      texto = dec ? `${ent}.${dec}` : ent;
    }

    if (isPlatformBrowser(this.platformId)) {
      const selRange = window.getSelection();
      const pos =
        selRange && selRange.rangeCount > 0 ? selRange.getRangeAt(0).startOffset : texto.length;

      target.textContent = texto;

      if (selRange) {
        const newRange = document.createRange();
        newRange.setStart(target.firstChild || target, Math.min(pos, texto.length));
        newRange.collapse(true);
        selRange.removeAllRanges();
        selRange.addRange(newRange);
      }
    }

    const key = this.comida();
    const valorNuevo = parseFloat(texto) || 0;
    const totales = this.store.calcularComida(key);
    const totalesDia = this.store.totalesTotalActivo();
    const maxActual = Math.max(
      (totales[n.nombre] as number) || 0,
      (totalesDia[n.nombre] as number) || 0,
    );
    const unidadActual = this.store.datosManualesUnidades()[key]?.[n.nombre] || n.unidad;
    const valorNuevoEnBase = convertir(valorNuevo, unidadActual, n.unidad);
    const esMacroEnergia =
      n.nombre === 'Proteínas' ||
      n.nombre === 'Carbohidratos' ||
      n.nombre === 'Grasas totales' ||
      n.nombre === 'Alcohol (etanol)';
    const energiaActualMax = Math.max(
      (totales['Energía'] as number) || 0,
      (totalesDia['Energía'] as number) || 0,
    );
    const superaEnergia =
      esMacroEnergia &&
      energiaActualMax + this.calcularEnergiaManualKcal(key, { [n.nombre]: valorNuevo }) > 9999999;
    const solidosActualMax = Math.max(
      (totales['Sólidos totales'] as number) || 0,
      (totalesDia['Sólidos totales'] as number) || 0,
    );
    const superaSolidos =
      n.nombre !== 'Agua' &&
      solidosActualMax + this.calcularSolidosManualG(key, { [n.nombre]: valorNuevo }) > 9999999;

    if (maxActual + valorNuevoEnBase > 9999999 || superaEnergia || superaSolidos) {
      target.blur();
      setTimeout(() => {
        this.ui.mostrarToast(
          superaEnergia
            ? `No se puede agregar más "${n.nombre}", la Energía superaría el límite de 7 dígitos enteros.`
            : superaSolidos
              ? `No se puede agregar más "${n.nombre}", Sólidos totales superaría el límite de 7 dígitos enteros.`
              : `No se puede agregar más "${n.nombre}", superaría el límite de 7 dígitos enteros.`,
          2500,
        );
      }, 200);
      target.textContent = '';
      this.store.setDatoManual(key, n.nombre, 0);
      return;
    }

    this.store.setDatoManual(key, n.nombre, valorNuevo);
  }

  onUnidadChange(e: Event, n: NutrienteInfo): void {
    const selectEl = e.target as HTMLSelectElement;
    const nuevaUnidad = selectEl.value;
    const key = this.comida();
    const unidadActual = this.store.datosManualesUnidades()[key]?.[n.nombre] || n.unidad;
    const totales = this.store.calcularComida(key);
    const totalesDia = this.store.totalesTotalActivo();
    const maxActual = Math.max(
      (totales[n.nombre] as number) || 0,
      (totalesDia[n.nombre] as number) || 0,
    );

    if (n.nombre === 'Energía' || n.nombre === 'Sólidos totales') {
      const baseCalculada =
        n.nombre === 'Energía' ? this.energiaCalculadaKcal() : this.solidosCalculadosG();
      const calculadoConvertido = convertir(baseCalculada, n.unidad, nuevaUnidad);
      const maxActualConvertido = convertir(maxActual, n.unidad, nuevaUnidad);
      if (calculadoConvertido > 9999999 || maxActualConvertido + calculadoConvertido > 9999999) {
        if (isPlatformBrowser(this.platformId) && document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        setTimeout(() => {
          this.ui.mostrarToast(
            `No se puede convertir "${n.nombre}", superaría el límite de 7 dígitos enteros.`,
            2500,
          );
        }, 200);
        selectEl.value = unidadActual;
        return;
      }
      this.store.setUnidadManual(key, n.nombre, nuevaUnidad);
      return;
    }

    const valActual = this.store.datosManuales()[key]?.[n.nombre] || 0;
    const valorConvertido = convertir(valActual, unidadActual, nuevaUnidad);
    const valorEnBase = convertir(valorConvertido, nuevaUnidad, n.unidad);

    if (valorConvertido > 9999999 || maxActual + valorEnBase > 9999999) {
      if (isPlatformBrowser(this.platformId) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        this.ui.mostrarToast(
          `No se puede convertir "${n.nombre}", superaría el límite de 7 dígitos enteros.`,
          2500,
        );
      }, 200);
      selectEl.value = unidadActual;
      return;
    }

    const fila = selectEl.closest('tr');
    const cel = fila?.querySelector<HTMLElement>('[contenteditable]');
    if (cel) {
      cel.textContent = valorConvertido ? this.formatNumber(valorConvertido) : '';
    }

    this.store.setDatoManual(key, n.nombre, valorConvertido);
    this.store.setUnidadManual(key, n.nombre, nuevaUnidad);
  }

  limpiarValores(): void {
    const key = this.comida();
    this.store.limpiarManual(key);
    const root = this.editorRootRef()?.nativeElement;
    if (!root) return;

    root.querySelectorAll<HTMLElement>('[contenteditable][data-nutriente]').forEach((cel) => {
      cel.textContent = '';
    });
    root.querySelectorAll<HTMLSelectElement>('select[data-unidad]').forEach((sel) => {
      const optOrig = sel.querySelector<HTMLOptionElement>('option[data-unidad-original]');
      const uOrig = optOrig?.dataset['unidadOriginal'];
      if (uOrig) sel.value = uOrig;
    });
  }

  resetear(): void {
    this.filtroTexto.set('');
    this.editorEnfocado.set(false);
    this.nutrienteEnfocado.set('');
    this.keyboardOffset.set(0);
    this.limpiarValores();
  }

  aplicarManual(): boolean {
    const root = this.editorRootRef()?.nativeElement;
    if (!root) return false;

    const key = this.comida();
    const celdas = Array.from(
      root.querySelectorAll<HTMLElement>('[contenteditable][data-nutriente]'),
    );
    let huboCambios = false;
    let energiaAplicarKcal = 0;
    const agregadosPorNutriente: Record<string, number> = {};
    const unidadesAgregados: Record<string, string> = {};

    for (const celda of celdas) {
      const nombre = celda.dataset['nutriente'];
      if (!nombre) continue;

      const valorCrudo = (celda.textContent || '').trim().replace(',', '.');
      const cantidadIngresada = parseFloat(valorCrudo);
      if (!isFinite(cantidadIngresada) || cantidadIngresada === 0) continue;

      const fila = celda.closest('tr');
      const sel = fila?.querySelector<HTMLSelectElement>(`select[data-unidad="${nombre}"]`);
      const unidadBase = NUTRIENTES_PLANOS.find((n) => n.nombre === nombre)?.unidad;
      const unidadIngresada =
        sel?.value || this.store.datosManualesUnidades()[key]?.[nombre] || unidadBase;

      if (!unidadIngresada || !unidadBase) continue;

      const cantidadConvertida = convertir(cantidadIngresada, unidadIngresada, unidadBase);
      const agregado = this.store.agregarItemManual(
        this.comida(),
        nombre,
        cantidadIngresada,
        unidadIngresada,
        cantidadConvertida,
      );

      if (!agregado) {
        celda.textContent = '';
        this.store.setDatoManual(key, nombre, 0);
        continue;
      }

      agregadosPorNutriente[nombre] = cantidadIngresada;
      unidadesAgregados[nombre] = unidadIngresada;

      if (nombre === 'Proteínas') {
        energiaAplicarKcal += cantidadConvertida * 4;
      } else if (nombre === 'Carbohidratos') {
        energiaAplicarKcal += cantidadConvertida * 4;
      } else if (nombre === 'Grasas totales') {
        energiaAplicarKcal += cantidadConvertida * 9;
      } else if (nombre === 'Alcohol (etanol)') {
        energiaAplicarKcal += cantidadConvertida * 7;
      }

      huboCambios = true;
      celda.textContent = '';
      this.store.setDatoManual(key, nombre, 0);

      if (sel) {
        const opcionOriginal = sel.querySelector<HTMLOptionElement>('option[data-unidad-original]');
        const unidadOriginal = opcionOriginal?.dataset['unidadOriginal'] || unidadBase;
        sel.value = unidadOriginal;
        this.store.setUnidadManual(key, nombre, unidadOriginal);
      }
    }

    const selEnergia = root.querySelector<HTMLSelectElement>('select[data-unidad="Energía"]');
    const unidadBaseEnergia = NUTRIENTES_PLANOS.find((n) => n.nombre === 'Energía')?.unidad || 'kcal';
    const unidadEnergia =
      selEnergia?.value || this.store.datosManualesUnidades()[key]?.['Energía'] || unidadBaseEnergia;

    if (energiaAplicarKcal > 0) {
      const energiaConvertida = Math.round(energiaAplicarKcal * 1e6) / 1e6;
      const energiaDisplay = parseFloat(
        convertir(energiaConvertida, unidadBaseEnergia, unidadEnergia).toFixed(2),
      );
      const energiaAgregada = this.store.agregarItemManual(
        this.comida(),
        'Energía',
        energiaDisplay,
        unidadEnergia,
        energiaConvertida,
      );
      if (energiaAgregada) {
        huboCambios = true;
      }
    }

    if (selEnergia) {
      const opcionOriginal = selEnergia.querySelector<HTMLOptionElement>('option[data-unidad-original]');
      const unidadOriginal = opcionOriginal?.dataset['unidadOriginal'] || unidadBaseEnergia;
      selEnergia.value = unidadOriginal;
      this.store.setUnidadManual(key, 'Energía', unidadOriginal);
    }

    const selSolidos = root.querySelector<HTMLSelectElement>('select[data-unidad="Sólidos totales"]');
    const unidadBaseSolidos =
      NUTRIENTES_PLANOS.find((n) => n.nombre === 'Sólidos totales')?.unidad || 'g';
    const unidadSolidos =
      selSolidos?.value ||
      this.store.datosManualesUnidades()[key]?.['Sólidos totales'] ||
      unidadBaseSolidos;

    if (huboCambios) {
      const valorEnG = (nombre: string): number => {
        const v = agregadosPorNutriente[nombre];
        if (!v) return 0;
        return convertir(v, unidadesAgregados[nombre] || 'g', 'g');
      };
      const macros = NUTRIENTES['Macronutrientes'] as Record<string, unknown> | undefined;
      const aminoacidosAplicarG = this.sumarGrupoEnGramos(
        macros?.['Componentes de proteínas'],
        agregadosPorNutriente,
        unidadesAgregados,
      );
      const carbosAplicarG = this.sumarGrupoEnGramos(
        macros?.['Componentes de carbohidratos'],
        agregadosPorNutriente,
        unidadesAgregados,
      );
      const grasasAplicarG = this.sumarGrupoEnGramos(
        macros?.['Componentes de grasas totales'],
        agregadosPorNutriente,
        unidadesAgregados,
      );
      const solidosAplicarG =
        Math.max(valorEnG('Proteínas'), aminoacidosAplicarG) +
        Math.max(valorEnG('Carbohidratos'), carbosAplicarG) +
        Math.max(valorEnG('Grasas totales'), grasasAplicarG) +
        this.sumarGrupoEnGramos(
          NUTRIENTES['Micronutrientes'],
          agregadosPorNutriente,
          unidadesAgregados,
        );

      const solidosConvertidos = Math.round(solidosAplicarG * 1e6) / 1e6;
      const solidosDisplay = parseFloat(
        convertir(solidosConvertidos, unidadBaseSolidos, unidadSolidos).toFixed(2),
      );
      if (solidosDisplay > 0) {
        const solidosAgregado = this.store.agregarItemManual(
          this.comida(),
          'Sólidos totales',
          solidosDisplay,
          unidadSolidos,
          solidosConvertidos,
        );
        if (solidosAgregado) {
          huboCambios = true;
        }
      }
    }

    if (selSolidos) {
      const opcionOriginal = selSolidos.querySelector<HTMLOptionElement>('option[data-unidad-original]');
      const unidadOriginal = opcionOriginal?.dataset['unidadOriginal'] || unidadBaseSolidos;
      selSolidos.value = unidadOriginal;
      this.store.setUnidadManual(key, 'Sólidos totales', unidadOriginal);
    }

    this.filtroTexto.set('');
    this.editorEnfocado.set(false);
    this.nutrienteEnfocado.set('');
    this.keyboardOffset.set(0);

    return huboCambios;
  }
}
