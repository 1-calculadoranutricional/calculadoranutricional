import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  esNutrienteLimite,
  NUTRIENTES,
  NUTRIENTES_PLANOS,
  VDR_BASE,
} from '../../data/nutrients.data';
import { LEGAL_VDR_HEALTHY_POPULATION_NOTICE } from '../../data/legal-documents.data';
import { EditableInput } from '../../directives/editable-input';
import { NutrienteInfo } from '../../models/nutrition.model';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { resolverFichaNutriente } from '../../utils/nutriwiki.utils';
import {
  detectarExcesosUl,
  esGrupoEtarioValido,
  esUrlFuenteVdrSegura,
  FUENTES_OFICIALES_VDR,
  generarRecomendacionVdrOficial,
  GrupoEtarioId,
  GRUPOS_ETARIOS_OFICIALES,
  mapearEdadAGrupoEtario,
  NivelActividadPal,
  NIVELES_PAL_OFICIALES,
  obtenerAntropometriaReferencia,
  PAL_POR_DEFECTO,
  SEXO_POR_DEFECTO,
  SexoBiologico,
  usaPalParaCalculo,
} from '../../utils/vdr-referencias.utils';

interface VdrFila {
  tipo: 'subtitulo' | 'nutriente';
  subtitulo?: string;
  nutriente?: NutrienteInfo;
  permiteDecimales?: boolean;
}

interface VdrSubTabla {
  titulo?: string;
  esLimite?: boolean;
  filas: VdrFila[];
}

interface VdrSeccion {
  categoria: string;
  icono: string;
  subtablas: VdrSubTabla[];
}

const CATEGORIA_ICONO: Record<string, string> = {
  'Peso Total': 'scale',
  Macronutrientes: 'pie_chart',
  Micronutrientes: 'science',
  'Nutrientes no esenciales': 'shield',
};

function permiteDecimalesEnVdr(categoria: string, subCat?: string): boolean {
  if (categoria === 'Micronutrientes' || categoria === 'Nutrientes no esenciales') {
    return true;
  }
  if (
    categoria === 'Macronutrientes' &&
    (subCat === 'Componentes de grasas totales' || subCat === 'Fibra dietética')
  ) {
    return true;
  }
  return false;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-vdr-panel',
  imports: [EditableInput],
  template: `
    <div
      id="panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-vdr-panel"
      tabindex="-1"
      [attr.aria-hidden]="ui.activePanel() !== 'panel'"
      [attr.inert]="(ui.activePanel() !== 'panel' || ui.legalModalAbierto()) ? '' : null"
      [class.abierto]="ui.activePanel() === 'panel'"
    >
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrarVDR()">×</button>
        <h2 id="titulo-vdr-panel" class="barra-titulo">Personalizar VDR%</h2>
        <button
          type="button"
          class="icon-button btn-guardar-icono"
          aria-label="Guardar VDR%"
          title="Guardar VDR%"
          (click)="guardarVDR()"
        >
          <span class="material-symbols-outlined icon" aria-hidden="true">save</span>
        </button>
      </div>
      <div id="tabla-vdr" #tablaVdr class="full-page-body">
        @if (ui.activePanel() === 'panel') {
          <section class="seccion-card meal-accent-multi vdr-ref-card">
            <button
              type="button"
              class="seccion-card-header seccion-card-header-toggle"
              [class.is-collapsed]="refCardColapsada()"
              [attr.aria-expanded]="!refCardColapsada()"
              (click)="toggleRefCard()"
            >
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                  clinical_notes
                </span>
                <span>Referencias poblacionales (DRI · OMS · EFSA)</span>
              </span>
              <span class="seccion-card-header-right">
                <span class="seccion-card-count">
                  {{ recomendacionPreview().eerKcal.toLocaleString('en-US') }} kcal/día
                </span>
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{ refCardColapsada() ? 'expand_more' : 'expand_less' }}
                </span>
              </span>
            </button>

            <div
              class="vdr-ref-body"
              [attr.hidden]="refCardColapsada() ? 'until-found' : null"
              (beforematch)="expandirRefCard()"
            >
              <div class="vdr-ref-context">
                <span class="vdr-ref-context-badge">
                  {{ contextoEdadTexto() }}
                </span>
                <span class="vdr-ref-context-note">
                  Selector temporal (no modifica el perfil)
                </span>
              </div>

              <div class="vdr-ref-disclaimer" role="note">
                <span class="material-symbols-outlined vdr-ref-disclaimer-icon" aria-hidden="true">
                  info
                </span>
                <div class="vdr-ref-disclaimer-content">
                  <p class="vdr-ref-disclaimer-text">{{ avisoPoblacionSana }}</p>
                  <button
                    type="button"
                    id="btn-vdr-ver-legal"
                    class="vdr-ref-legal-link"
                    (click)="abrirLegalVdr()"
                  >
                    Ver términos, alcance y fuentes
                  </button>
                </div>
              </div>

              <div class="vdr-ref-grid">
                <div class="custom-food-field">
                  <label class="custom-food-label" for="vdr-ref-grupo">Grupo etario (NASEM)</label>
                  <div class="contenedor-select vdr-ref-select-wrap">
                    <span class="material-symbols-outlined select-icon-left" aria-hidden="true">
                      cake
                    </span>
                    <select
                      id="vdr-ref-grupo"
                      class="select-categorias"
                      [value]="grupoEtarioSel()"
                      (change)="onGrupoChange($event)"
                    >
                      @for (grupo of gruposEtarios; track grupo.id) {
                        <option [value]="grupo.id" [selected]="grupo.id === grupoEtarioSel()">
                          {{ grupo.etiqueta }}
                        </option>
                      }
                    </select>
                    <span class="material-symbols-outlined select-icon-right" aria-hidden="true">
                      arrow_drop_down
                    </span>
                  </div>
                </div>

                <div class="custom-food-field">
                  <span class="custom-food-label">Sexo biológico</span>
                  <div class="vdr-ref-segmented" role="group" aria-label="Sexo biológico">
                    <button
                      type="button"
                      id="vdr-ref-sexo-m"
                      class="vdr-ref-seg-btn"
                      [class.is-active]="sexoSel() === 'masculino'"
                      [attr.aria-pressed]="sexoSel() === 'masculino'"
                      (click)="seleccionarSexo('masculino')"
                    >
                      Masculino
                    </button>
                    <button
                      type="button"
                      id="vdr-ref-sexo-f"
                      class="vdr-ref-seg-btn"
                      [class.is-active]="sexoSel() === 'femenino'"
                      [attr.aria-pressed]="sexoSel() === 'femenino'"
                      (click)="seleccionarSexo('femenino')"
                    >
                      Femenino
                    </button>
                  </div>
                </div>
              </div>

              <div class="vdr-ref-anthro-grid">
                <div class="custom-food-field">
                  <label class="custom-food-label" for="vdr-ref-peso">Peso ref. (kg)</label>
                  <div class="custom-food-portion-wrap">
                    <input
                      type="text"
                      id="vdr-ref-peso"
                      inputmode="decimal"
                      autocomplete="off"
                      class="custom-food-input custom-food-input-num"
                      [value]="pesoRefTexto()"
                      (input)="onPesoRefInput($event)"
                    />
                    <span class="custom-food-portion-unit">kg</span>
                  </div>
                </div>

                <div class="custom-food-field">
                  <label class="custom-food-label" for="vdr-ref-talla">Talla ref. (cm)</label>
                  <div class="custom-food-portion-wrap">
                    <input
                      type="text"
                      id="vdr-ref-talla"
                      inputmode="decimal"
                      autocomplete="off"
                      class="custom-food-input custom-food-input-num"
                      [value]="tallaRefTexto()"
                      (input)="onTallaRefInput($event)"
                    />
                    <span class="custom-food-portion-unit">cm</span>
                  </div>
                </div>
              </div>

              <div class="vdr-ref-pal-section">
                <div class="vdr-ref-pal-head">
                  <span class="custom-food-label">Actividad física (PAL · NASEM 2023)</span>
                  @if (!usaPalActual()) {
                    <span class="vdr-ref-pal-disabled-note">No aplica en &lt; 3 años</span>
                  }
                </div>
                <div class="vdr-ref-pal-grid" role="group" aria-label="Nivel de actividad física">
                  @for (pal of nivelesPal; track pal.id) {
                    <button
                      type="button"
                      [attr.data-pal]="pal.id"
                      class="vdr-ref-seg-btn"
                      [class.is-active]="usaPalActual() && palSel() === pal.id"
                      [disabled]="!usaPalActual()"
                      [attr.aria-pressed]="usaPalActual() && palSel() === pal.id"
                      [title]="pal.descripcion"
                      (click)="seleccionarPal(pal.id)"
                    >
                      {{ pal.etiqueta }}
                    </button>
                  }
                </div>
                <p class="vdr-ref-pal-desc">
                  {{
                    usaPalActual()
                      ? palActualInfo().descripcion
                      : 'Las ecuaciones EER para menores de 3 años usan peso, talla, edad y gasto de crecimiento sin factor PAL.'
                  }}
                </p>
              </div>

              <div class="vdr-ref-summary-bar">
                <div class="vdr-ref-metric-box">
                  <span class="vdr-ref-metric-label">EER NASEM 2023</span>
                  <strong class="vdr-ref-metric-value">
                    {{ recomendacionPreview().eerKcal.toLocaleString('en-US') }} kcal/día
                  </strong>
                </div>
                <div class="vdr-ref-metric-box">
                  <span class="vdr-ref-metric-label">Sodio (banda saludable)</span>
                  <strong class="vdr-ref-metric-value">
                    @if (recomendacionPreview().cdrrSodioMaxMg; as cdrrMax) {
                      {{ recomendacionPreview().valores['Sodio (Na)'] }} – {{ cdrrMax }} mg
                    } @else {
                      {{ recomendacionPreview().valores['Sodio (Na)'] }} mg AI (&lt;1 año)
                    }
                  </strong>
                </div>
              </div>

              <button
                type="button"
                id="btn-cargar-vdr-oficial"
                class="vdr-ref-apply-btn"
                title="Cargar valores poblacionales orientativos por edad y sexo"
                (click)="aplicarRecomendacionOficial()"
              >
                <span class="material-symbols-outlined" aria-hidden="true">auto_fix_high</span>
                <span>Cargar referencia poblacional</span>
              </button>

              @if (excesosUlLista().length > 0) {
                <div class="vdr-ref-ul-warning" role="status">
                  <span class="material-symbols-outlined" aria-hidden="true">warning</span>
                  <span>
                    {{ excesosUlLista().length }}
                    {{
                      excesosUlLista().length === 1
                        ? 'meta actual supera el límite superior conservador (UL EFSA/NASEM).'
                        : 'metas actuales superan el límite superior conservador (UL EFSA/NASEM).'
                    }}
                  </span>
                </div>
              }

              <div class="vdr-ref-sources">
                <div class="vdr-ref-sources-title">
                  <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                  <span>Fuentes científicas de referencia</span>
                </div>
                <div class="vdr-ref-sources-grid">
                  @for (fuente of fuentesOficiales; track fuente.id) {
                    @if (urlFuenteSegura(fuente.url); as hrefSegura) {
                      <a
                        [href]="hrefSegura"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="vdr-ref-source-link"
                      >
                      <span class="vdr-ref-source-text">
                        <span class="vdr-ref-source-name">{{ fuente.etiqueta }}</span>
                        <span class="vdr-ref-source-desc">{{ fuente.descripcion }}</span>
                      </span>
                      <span class="material-symbols-outlined vdr-ref-source-ext" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                    }
                  }
                </div>
              </div>
            </div>
          </section>

          @for (sec of secciones; track sec.categoria) {
            <section class="seccion-card meal-accent-multi">
              <button
                type="button"
                class="seccion-card-header seccion-card-header-toggle"
                [class.is-collapsed]="cardsColapsadas()[sec.categoria]"
                [attr.aria-expanded]="!cardsColapsadas()[sec.categoria]"
                (click)="toggleCard(sec.categoria)"
              >
                <span class="seccion-card-title seccion-card-title-with-icon">
                  <span class="material-symbols-outlined seccion-meal-icon" aria-hidden="true">
                    {{ sec.icono }}
                  </span>
                  <span>{{ sec.categoria }}</span>
                </span>
                <span class="material-symbols-outlined seccion-chevron" aria-hidden="true">
                  {{ cardsColapsadas()[sec.categoria] ? 'expand_more' : 'expand_less' }}
                </span>
              </button>

              <div
                [attr.hidden]="cardsColapsadas()[sec.categoria] ? 'until-found' : null"
                (beforematch)="expandirCard(sec.categoria)"
              >
                @for (sub of sec.subtablas; track sub.titulo || $index) {
                  <table>
                    <caption class="visually-hidden">
                      {{ sub.titulo ? sec.categoria + ' — ' + sub.titulo : sec.categoria }}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Nutriente</th>
                        <th scope="col">Cantidad</th>
                        <th scope="col">Unidad</th>
                        <th scope="col">{{ sub.esLimite ? 'Límite%' : 'VDR%' }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      @if (sub.titulo) {
                        <tr>
                          <td colspan="4" class="tabla-categoria">
                            <button
                              type="button"
                              class="tabla-categoria-btn"
                              [attr.aria-expanded]="!subColapsadas()[sec.categoria + ':' + sub.titulo]"
                              (click)="toggleSubtabla(sec.categoria + ':' + sub.titulo)"
                            >
                              <span>{{ sub.titulo }}</span>
                              <span class="material-symbols-outlined tabla-sub-chevron" aria-hidden="true">
                                {{
                                  subColapsadas()[sec.categoria + ':' + sub.titulo]
                                    ? 'expand_more'
                                    : 'expand_less'
                                }}
                              </span>
                            </button>
                          </td>
                        </tr>
                      }
                      @for (
                        fila of sub.filas;
                        track fila.tipo === 'subtitulo' ? 's:' + fila.subtitulo : 'n:' + fila.nutriente!.nombre
                      ) {
                        @if (fila.tipo === 'subtitulo') {
                          <tr
                            [class.hidden]="!!(sub.titulo && subColapsadas()[sec.categoria + ':' + sub.titulo])"
                          >
                            <td colspan="4" class="tabla-subcategoria">
                              {{ fila.subtitulo }}
                            </td>
                          </tr>
                        } @else if (fila.nutriente; as n) {
                          <tr
                            [class.hidden]="!!(sub.titulo && subColapsadas()[sec.categoria + ':' + sub.titulo])"
                          >
                            <td class="vdr-nutriente-cell">
                              <div class="vdr-nutriente-cell-wrap">
                                <span class="vdr-nutriente-nombre">{{ n.nombre }}</span>
                                @if (tieneFichaNutriente(n.nombre)) {
                                  <button
                                    type="button"
                                    class="vdr-wiki-jump-btn"
                                    title="Abrir ficha en Wiki de Nutrición"
                                    [attr.aria-label]="'Abrir ficha de ' + n.nombre + ' en Wiki de Nutrición'"
                                    (click)="abrirFichaNutriente(n.nombre)"
                                  >
                                    <span class="material-symbols-outlined" aria-hidden="true">menu_book</span>
                                  </button>
                                }
                              </div>
                            </td>
                            <td (click)="enfocarCelda($event)">
                              <input
                                type="text"
                                [attr.inputmode]="fila.permiteDecimales ? 'decimal' : 'numeric'"
                                enterkeyhint="next"
                                appEditableInput
                                [permitirDecimales]="!!fila.permiteDecimales"
                                [attr.data-nutriente]="n.nombre"
                                [attr.data-decimales]="fila.permiteDecimales ? 'true' : 'false'"
                                [attr.data-limite]="n.esLimite ? 'true' : 'false'"
                                [attr.aria-label]="
                                  (n.esLimite ? 'Límite diario para ' : 'Meta diaria para ') +
                                  n.nombre +
                                  ' en ' +
                                  n.unidad
                                "
                                class="tabla-num-input"
                                placeholder="0.00"
                                autocomplete="off"
                                [value]="vdrInicial()[n.nombre] ?? ''"
                                (input)="onCeldaInput($event, n, !!fila.permiteDecimales)"
                              />
                            </td>
                            <td>{{ n.unidad }}</td>
                            <td [style.color]="estadoVdr(n).color" [title]="estadoVdr(n).title">
                              {{ estadoVdr(n).txt }}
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
        }
      </div>
    </div>
  `,
})
export class VdrPanel {
  readonly ui = inject(UiOverlay);
  private readonly store = inject(NutritionStore);

  private readonly tablaVdrRef = viewChild<ElementRef<HTMLDivElement>>('tablaVdr');

  private readonly decimalesPorNutriente = new Set<string>();
  private ultimoPerfilSyncKey: string | null = null;
  private ultimaEdadSync: number | null = null;

  readonly secciones: VdrSeccion[] = this.construirSecciones();
  readonly gruposEtarios = GRUPOS_ETARIOS_OFICIALES;
  readonly nivelesPal = NIVELES_PAL_OFICIALES;
  readonly fuentesOficiales = FUENTES_OFICIALES_VDR;
  readonly avisoPoblacionSana = LEGAL_VDR_HEALTHY_POPULATION_NOTICE;

  readonly cardsColapsadas = signal<Record<string, boolean>>({});
  readonly subColapsadas = signal<Record<string, boolean>>({});
  readonly refCardColapsada = signal<boolean>(false);

  readonly grupoEtarioSel = signal<GrupoEtarioId>('19-30y');
  readonly sexoSel = signal<SexoBiologico>(SEXO_POR_DEFECTO);
  readonly palSel = signal<NivelActividadPal>(PAL_POR_DEFECTO);
  readonly pesoRefKg = signal<number>(70);
  readonly tallaRefCm = signal<number>(177);
  readonly pesoRefTexto = signal<string>('70');
  readonly tallaRefTexto = signal<string>('177');

  readonly userVdr = computed(() => {
    return this.store.vdr() || VDR_BASE;
  });

  readonly vdrDraft = signal<Record<string, number>>({});
  readonly vdrInicial = signal<Record<string, string | undefined>>({});

  readonly usaPalActual = computed<boolean>(() => {
    const edadPerfil = this.store.usuarioActualObj()?.edad ?? null;
    return usaPalParaCalculo(this.grupoEtarioSel(), edadPerfil);
  });

  readonly palActualInfo = computed(() => {
    const activo = this.palSel();
    return this.nivelesPal.find((p) => p.id === activo) ?? this.nivelesPal[1];
  });

  readonly contextoEdadTexto = computed<string>(() => {
    const perfil = this.store.usuarioActualObj();
    if (perfil && typeof perfil.edad === 'number' && Number.isFinite(perfil.edad)) {
      if (perfil.edad === 0) {
        return 'Perfil activo: < 1 año (elegí 0–6 o 7–12 meses)';
      }
      return `Perfil activo: ${perfil.edad} años`;
    }
    return 'Sin edad en el perfil (referencia 19–30 años)';
  });

  readonly recomendacionPreview = computed(() => {
    const edadPerfil = this.store.usuarioActualObj()?.edad ?? null;
    return generarRecomendacionVdrOficial({
      grupoId: this.grupoEtarioSel(),
      sexo: this.sexoSel(),
      pal: this.palSel(),
      pesoKg: this.pesoRefKg(),
      tallaCm: this.tallaRefCm(),
      edadAnios: edadPerfil,
    });
  });

  readonly excesosUl = computed(() => {
    return detectarExcesosUl(this.vdrDraft(), this.recomendacionPreview().ulConservadores);
  });

  readonly excesosUlLista = computed(() => Object.entries(this.excesosUl()));

  constructor() {
    effect(() => {
      if (this.ui.activePanel() === 'panel') {
        const actual = this.userVdr();
        const textos: Record<string, string> = {};
        for (const [k, v] of Object.entries(actual)) {
          if (typeof v === 'number' && (v > 0 || (v === 0 && esNutrienteLimite(k)))) {
            if (v === 0) {
              textos[k] = '0';
            } else if (this.decimalesPorNutriente.has(k)) {
              textos[k] = Math.min(9999.999, parseFloat(v.toFixed(3))).toString();
            } else {
              textos[k] = Math.min(9999, Math.round(v)).toString();
            }
          }
        }
        this.vdrInicial.set(textos);
        this.vdrDraft.set({ ...actual });

        const perfil = this.store.usuarioActualObj();
        const perfilKey = perfil?.nombre ?? null;
        const edadPerfil = typeof perfil?.edad === 'number' ? perfil.edad : null;

        untracked(() => {
          if (perfilKey !== this.ultimoPerfilSyncKey || edadPerfil !== this.ultimaEdadSync) {
            this.ultimoPerfilSyncKey = perfilKey;
            this.ultimaEdadSync = edadPerfil;
            const grupo = mapearEdadAGrupoEtario(edadPerfil);
            const sexo = this.sexoSel();
            const ref = obtenerAntropometriaReferencia(grupo, sexo);
            const pesoInicial =
              typeof perfil?.peso === 'number' && Number.isFinite(perfil.peso) && perfil.peso >= 2
                ? Math.min(300, parseFloat(perfil.peso.toFixed(1)))
                : ref.pesoKg;
            const tallaInicial =
              typeof perfil?.altura === 'number' &&
              Number.isFinite(perfil.altura) &&
              perfil.altura >= 40
                ? Math.min(240, parseFloat(perfil.altura.toFixed(1)))
                : ref.tallaCm;

            this.grupoEtarioSel.set(grupo);
            this.pesoRefKg.set(pesoInicial);
            this.tallaRefCm.set(tallaInicial);
            this.pesoRefTexto.set(pesoInicial.toString());
            this.tallaRefTexto.set(tallaInicial.toString());
          }
        });
      }
    });
  }

  private construirSecciones(): VdrSeccion[] {
    const res: VdrSeccion[] = [];
    const extraer = (nodo: unknown, permiteDecimales: boolean): VdrFila[] => {
      const filas: VdrFila[] = [];
      if (Array.isArray(nodo)) {
        (nodo as NutrienteInfo[]).forEach((n) => {
          if (permiteDecimales) {
            this.decimalesPorNutriente.add(n.nombre);
          }
          filas.push({ tipo: 'nutriente', nutriente: n, permiteDecimales });
        });
      } else if (nodo && typeof nodo === 'object') {
        for (const [subtitulo, subn] of Object.entries(nodo as Record<string, unknown>)) {
          const subFilas = extraer(subn, permiteDecimales);
          if (subFilas.length > 0) {
            filas.push({ tipo: 'subtitulo', subtitulo });
            filas.push(...subFilas);
          }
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

    for (const [categoria, contenido] of Object.entries(NUTRIENTES)) {
      const subtablas: VdrSubTabla[] = [];
      if (contenido && typeof contenido === 'object' && !Array.isArray(contenido)) {
        for (const [subCat, subCont] of Object.entries(contenido as Record<string, unknown>)) {
          const permiteDecimales = permiteDecimalesEnVdr(categoria, subCat);
          const filas = extraer(subCont, permiteDecimales);
          if (filas.length > 0) {
            subtablas.push({
              titulo: subCat,
              esLimite: categoria === 'Nutrientes no esenciales' && nodoTieneLimites(subCont),
              filas,
            });
          }
        }
      } else {
        const permiteDecimales = permiteDecimalesEnVdr(categoria);
        const filas = extraer(contenido, permiteDecimales);
        if (filas.length > 0) {
          subtablas.push({
            esLimite: categoria === 'Nutrientes no esenciales' && nodoTieneLimites(contenido),
            filas,
          });
        }
      }

      if (subtablas.length > 0) {
        res.push({
          categoria,
          icono: CATEGORIA_ICONO[categoria] || 'tune',
          subtablas,
        });
      }
    }
    return res;
  }

  estadoVdr(n: NutrienteInfo): { txt: string; color: string; title: string } {
    const valor = this.vdrDraft()[n.nombre];
    if (typeof valor !== 'number' || !Number.isFinite(valor)) {
      return { txt: n.esLimite ? '—' : '0.0%', color: 'var(--text-secondary)', title: '' };
    }

    const exceso = this.excesosUl()[n.nombre];
    if (exceso) {
      return {
        txt: `> UL (${exceso.ul})`,
        color: 'var(--yellow)',
        title: `Supera el límite superior conservador (${exceso.ul} ${n.unidad})`,
      };
    }

    if (n.esLimite && valor === 0) {
      return { txt: 'Lím. 0', color: 'var(--green)', title: '' };
    }
    if (valor > 0) {
      return { txt: '100%', color: 'var(--green)', title: '' };
    }
    return { txt: n.esLimite ? '—' : '0.0%', color: 'var(--text-secondary)', title: '' };
  }

  onGrupoChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const val = select.value;
    if (!esGrupoEtarioValido(val)) return;
    this.grupoEtarioSel.set(val);
    const ref = obtenerAntropometriaReferencia(val, this.sexoSel());
    this.pesoRefKg.set(ref.pesoKg);
    this.tallaRefCm.set(ref.tallaCm);
    this.pesoRefTexto.set(ref.pesoKg.toString());
    this.tallaRefTexto.set(ref.tallaCm.toString());
  }

  seleccionarSexo(sexo: SexoBiologico): void {
    if (this.sexoSel() === sexo) return;
    this.sexoSel.set(sexo);
    const ref = obtenerAntropometriaReferencia(this.grupoEtarioSel(), sexo);
    this.pesoRefKg.set(ref.pesoKg);
    this.tallaRefCm.set(ref.tallaCm);
    this.pesoRefTexto.set(ref.pesoKg.toString());
    this.tallaRefTexto.set(ref.tallaCm.toString());
  }

  seleccionarPal(pal: NivelActividadPal): void {
    if (!this.usaPalActual()) return;
    this.palSel.set(pal);
  }

  onPesoRefInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    let texto = (target.value || '').replace(/[^0-9.,]/g, '').replace(',', '.');
    const partes = texto.split('.');
    if (partes.length > 2) texto = partes[0] + '.' + partes.slice(1).join('');
    const [enteros, decimales] = texto.split('.');
    texto =
      decimales !== undefined
        ? `${(enteros || '').slice(0, 3)}.${decimales.slice(0, 1)}`
        : (enteros || '').slice(0, 3);
    if (target.value !== texto) target.value = texto;
    this.pesoRefTexto.set(texto);
    const parsed = parseFloat(texto);
    if (!isNaN(parsed) && parsed >= 2 && parsed <= 300) {
      this.pesoRefKg.set(parsed);
    }
  }

  onTallaRefInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    let texto = (target.value || '').replace(/[^0-9.,]/g, '').replace(',', '.');
    const partes = texto.split('.');
    if (partes.length > 2) texto = partes[0] + '.' + partes.slice(1).join('');
    const [enteros, decimales] = texto.split('.');
    texto =
      decimales !== undefined
        ? `${(enteros || '').slice(0, 3)}.${decimales.slice(0, 1)}`
        : (enteros || '').slice(0, 3);
    if (target.value !== texto) target.value = texto;
    this.tallaRefTexto.set(texto);
    const parsed = parseFloat(texto);
    if (!isNaN(parsed) && parsed >= 40 && parsed <= 240) {
      this.tallaRefCm.set(parsed);
    }
  }

  aplicarRecomendacionOficial(): void {
    const rec = this.recomendacionPreview();
    const cont = this.tablaVdrRef()?.nativeElement;
    const prevDraft = this.vdrDraft();

    const siguienteDraft: Record<string, number> = {};
    const siguienteTextos: Record<string, string | undefined> = {};

    if (typeof prevDraft['Sólidos totales'] === 'number' && prevDraft['Sólidos totales'] > 0) {
      siguienteDraft['Sólidos totales'] = prevDraft['Sólidos totales'];
      siguienteTextos['Sólidos totales'] = Math.min(
        9999,
        Math.round(prevDraft['Sólidos totales']),
      ).toString();
    }

    for (const n of NUTRIENTES_PLANOS) {
      if (n.nombre === 'Sólidos totales') continue;
      const permiteDec = this.decimalesPorNutriente.has(n.nombre);
      if (Object.hasOwn(rec.valores, n.nombre)) {
        const crudo = rec.valores[n.nombre];
        const normalizado = permiteDec
          ? Math.min(9999.999, parseFloat(crudo.toFixed(3)))
          : Math.min(9999, Math.round(crudo));
        siguienteDraft[n.nombre] = normalizado;
        siguienteTextos[n.nombre] = normalizado === 0 ? '0' : normalizado.toString();
      } else {
        siguienteTextos[n.nombre] = '';
      }
    }

    this.vdrDraft.set(siguienteDraft);
    this.vdrInicial.set(siguienteTextos);

    if (cont) {
      cont.querySelectorAll<HTMLInputElement>('input[data-nutriente]').forEach((cel) => {
        const nombre = cel.dataset['nutriente'];
        if (!nombre) return;
        cel.value = siguienteTextos[nombre] ?? '';
      });
    }

    this.ui.mostrarToast(
      `Referencia poblacional (${rec.grupoEtiqueta}, ${rec.eerKcal.toLocaleString('en-US')} kcal/día) cargada. Tocá guardar para confirmar.`,
      3400,
      'info',
    );
  }

  onCeldaInput(event: Event, n: NutrienteInfo, permiteDecimales: boolean): void {
    const target = event.target as HTMLInputElement;
    let texto = target.value || '';

    if (permiteDecimales) {
      texto = texto.replace(/[^0-9.,]/g, '').replace(',', '.');
      const partes = texto.split('.');
      if (partes.length > 2) texto = partes[0] + '.' + partes.slice(1).join('');

      const match = texto.match(/^(\d{0,4})(?:\.(\d{0,3}))?$/);
      if (!match) {
        const [enteros, decimales] = texto.split('.');
        const ent = (enteros || '').slice(0, 4);
        const dec = (decimales || '').slice(0, 3);
        texto = dec ? `${ent}.${dec}` : ent;
      }
    } else {
      texto = texto.replace(/[^0-9]/g, '').slice(0, 4);
    }

    if (target.value !== texto) {
      target.value = texto;
    }

    const limpio = texto.trim();
    const valor = parseFloat(limpio);
    this.vdrDraft.update((prev) => {
      const next = { ...prev };
      if (limpio !== '' && !isNaN(valor) && (valor > 0 || (n.esLimite && valor === 0))) {
        next[n.nombre] = valor;
      } else {
        delete next[n.nombre];
      }
      return next;
    });
  }

  enfocarCelda(event: MouseEvent): void {
    const td = event.currentTarget as HTMLElement;
    const inputEl = td.querySelector<HTMLInputElement>('input');
    if (inputEl && event.target !== inputEl) {
      inputEl.focus();
    }
  }

  toggleRefCard(): void {
    this.refCardColapsada.update((v) => !v);
  }

  expandirRefCard(): void {
    this.refCardColapsada.set(false);
  }

  toggleCard(categoria: string): void {
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: !map[categoria],
    }));
  }

  expandirCard(categoria: string): void {
    this.cardsColapsadas.update((map) => ({
      ...map,
      [categoria]: false,
    }));
  }

  toggleSubtabla(key: string): void {
    this.subColapsadas.update((map) => ({
      ...map,
      [key]: !map[key],
    }));
  }

  tieneFichaNutriente(nombre: string): boolean {
    return resolverFichaNutriente(nombre) !== null;
  }

  abrirFichaNutriente(nombre: string): void {
    this.ui.openNutriWiki(nombre, true);
  }

  abrirLegalVdr(): void {
    this.ui.openLegal('terminos');
  }

  urlFuenteSegura(url: string): string | null {
    return esUrlFuenteVdrSegura(url) ? url : null;
  }

  cerrarVDR(): void {
    this.ui.closePanel('panel');
  }

  guardarVDR(): void {
    setTimeout(() => {
      this.ui.mostrarConfirmacion(
        '¿Querés guardar tus metas diarias de VDR%?',
        () => {
          const cont = this.tablaVdrRef()?.nativeElement;
          const nuevoVdr: Record<string, number> = {};
          if (cont) {
            cont
              .querySelectorAll<HTMLInputElement>('input[data-nutriente]')
              .forEach((cel) => {
                const nombre = cel.dataset['nutriente'];
                const permiteDec = cel.dataset['decimales'] === 'true';
                const esLim = cel.dataset['limite'] === 'true';
                const crudo = (cel.value || '').trim().replace(',', '.');
                if (crudo !== '') {
                  const valor = parseFloat(crudo);
                  if (nombre && !isNaN(valor) && (valor > 0 || (esLim && valor === 0))) {
                    nuevoVdr[nombre] = permiteDec
                      ? Math.min(9999.999, parseFloat(valor.toFixed(3)))
                      : Math.min(9999, Math.round(valor));
                  }
                }
              });
          }

          this.store.actualizarVDR(nuevoVdr);
          this.cerrarVDR();
          this.ui.syncScroll();
          this.ui.mostrarToast('Metas VDR% guardadas correctamente.', 3200, 'exito');
          this.store.enfocarPrimerPeso();
        },
        () => {
          this.ui.mostrarToast('Operación cancelada.', 3200, 'info');
        },
        {
          titulo: 'Guardar VDR%',
          tipo: 'guardar',
          textoAceptar: 'Guardar',
        },
      );
    }, 200);
  }
}
