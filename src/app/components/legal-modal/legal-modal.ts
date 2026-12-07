import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChildren,
} from '@angular/core';
import {
  isSafeLegalUrl,
  LEGAL_LOCAL_STORAGE_KEYS,
  LEGAL_METADATA,
  LEGAL_NON_AFFILIATION_NOTICE,
  LEGAL_PRIVACY_SECTIONS,
  LEGAL_SOURCES_ATTRIBUTIONS,
  LEGAL_TABS,
  LEGAL_TERMS_SECTIONS,
  LegalTabId,
} from '../../data/legal-documents.data';
import { UiOverlay } from '../../services/ui-overlay';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-legal-modal',
  template: `
    @if (ui.legalModalAbierto()) {
      <div
        id="legal-modal"
        class="full-page-overlay full-page-overlay-modal legal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-legal-modal"
        tabindex="-1"
      >
        <div class="barra">
          <button
            type="button"
            class="icon-button cerrar"
            aria-label="Cerrar"
            (click)="cerrar()"
          >
            ×
          </button>
          <h2 id="titulo-legal-modal" class="barra-titulo">Legal, privacidad y fuentes</h2>
        </div>

        <div class="full-page-body legal-body">
          <section class="seccion-card meal-accent-multi legal-meta-card" aria-label="Información del titular">
            <div class="legal-meta-grid">
              <div class="legal-meta-item">
                <span class="legal-meta-label">Titular responsable</span>
                <strong class="legal-meta-value">{{ metadata.titular }}</strong>
              </div>
              <div class="legal-meta-item">
                <span class="legal-meta-label">Jurisdicción</span>
                <strong class="legal-meta-value">{{ metadata.jurisdiccion }}</strong>
              </div>
              <div class="legal-meta-item">
                <span class="legal-meta-label">Contacto</span>
                <a class="legal-meta-link" [href]="'mailto:' + metadata.email">
                  {{ metadata.email }}
                </a>
              </div>
              <div class="legal-meta-item">
                <span class="legal-meta-label">Modalidad vigente ({{ metadata.fechaActualizacion }})</span>
                <span class="legal-meta-value">{{ metadata.modalidadActual }}</span>
              </div>
            </div>
          </section>

          <div
            class="legal-tablist"
            role="tablist"
            aria-label="Documentación legal, privacidad y fuentes"
          >
            @for (tab of tabs; track tab.id; let idx = $index) {
              <button
                #tabBtn
                type="button"
                role="tab"
                [id]="'legal-tab-' + tab.id"
                class="legal-tab-btn"
                [attr.aria-selected]="ui.legalTab() === tab.id ? 'true' : 'false'"
                [attr.tabindex]="ui.legalTab() === tab.id ? 0 : -1"
                (click)="seleccionarTab(tab.id, $event)"
                (keydown)="onTabKeydown($event, idx)"
              >
                <span class="material-symbols-outlined" aria-hidden="true">{{ tab.icon }}</span>
                <span>{{ tab.label }}</span>
              </button>
            }
          </div>

          <div class="legal-panels">
            <div
              role="tabpanel"
              id="legal-panel-terminos"
              aria-labelledby="legal-tab-terminos"
              [attr.hidden]="ui.legalTab() === 'terminos' ? null : 'until-found'"
              (beforematch)="ui.setLegalTab('terminos')"
            >
              <div class="legal-panel-inner">
                @for (sec of termsSections; track sec.id) {
                  <article class="seccion-card legal-article-card">
                    <h3 class="legal-article-heading">{{ sec.heading }}</h3>
                    @for (p of sec.paragraphs; track p) {
                      <p class="legal-paragraph">{{ p }}</p>
                    }
                    @if (sec.bullets; as bullets) {
                      <ul class="legal-bullet-list">
                        @for (b of bullets; track b) {
                          <li>{{ b }}</li>
                        }
                      </ul>
                    }
                  </article>
                }
              </div>
            </div>

            <div
              role="tabpanel"
              id="legal-panel-privacidad"
              aria-labelledby="legal-tab-privacidad"
              [attr.hidden]="ui.legalTab() === 'privacidad' ? null : 'until-found'"
              (beforematch)="ui.setLegalTab('privacidad')"
            >
              <div class="legal-panel-inner">
                @for (sec of privacySections; track sec.id) {
                  <article class="seccion-card legal-article-card">
                    <h3 class="legal-article-heading">{{ sec.heading }}</h3>
                    @for (p of sec.paragraphs; track p) {
                      <p class="legal-paragraph">{{ p }}</p>
                    }
                    @if (sec.bullets; as bullets) {
                      <ul class="legal-bullet-list">
                        @for (b of bullets; track b) {
                          <li>{{ b }}</li>
                        }
                      </ul>
                    }
                  </article>
                }

                <section class="seccion-card legal-article-card" aria-labelledby="legal-storage-title">
                  <h3 id="legal-storage-title" class="legal-article-heading">
                    Inventario exacto de almacenamiento local (localStorage)
                  </h3>
                  <p class="legal-paragraph">
                    Las siguientes son las únicas 5 claves técnicas utilizadas localmente en tu navegador:
                  </p>
                  <div class="legal-storage-list">
                    @for (item of storageKeys; track item.key) {
                      <div class="legal-storage-item">
                        <div class="legal-storage-header">
                          <code class="legal-code-key">{{ item.key }}</code>
                          <span class="legal-storage-scope">{{ item.scope }}</span>
                        </div>
                        <p class="legal-storage-desc">{{ item.content }}</p>
                        <p class="legal-storage-ret">{{ item.retention }}</p>
                      </div>
                    }
                  </div>
                </section>
              </div>
            </div>

            <div
              role="tabpanel"
              id="legal-panel-fuentes"
              aria-labelledby="legal-tab-fuentes"
              [attr.hidden]="ui.legalTab() === 'fuentes' ? null : 'until-found'"
              (beforematch)="ui.setLegalTab('fuentes')"
            >
              <div class="legal-panel-inner">
                <article class="seccion-card legal-article-card legal-notice-card">
                  <div class="legal-notice-header">
                    <span class="material-symbols-outlined legal-notice-icon" aria-hidden="true">info</span>
                    <h3 class="legal-article-heading">Cláusula de no afiliación y fuentes de usuario</h3>
                  </div>
                  <p class="legal-paragraph">{{ nonAffiliationNotice }}</p>
                  <p class="legal-paragraph">
                    Nota sobre bases comerciales externas: el catálogo incluido en Calculadora Nutricional no
                    consulta ni importa automáticamente datos de OpenFoodFacts ni APIs remotas en tiempo real. Si
                    cargás alimentos propios a partir de rótulos comerciales o fuentes de terceros (como OpenFoodFacts),
                    su verificación corresponde exclusivamente a quien los ingresa.
                  </p>
                </article>

                <section class="seccion-card legal-article-card" aria-labelledby="legal-src-alimentos">
                  <h3 id="legal-src-alimentos" class="legal-article-heading">
                    Bases científicas de composición alimentaria
                  </h3>
                  <div class="legal-sources-list">
                    @for (src of fuentesAlimentos(); track src.id) {
                      <div class="legal-source-item">
                        <div class="legal-source-main">
                          <strong class="legal-source-name">{{ src.name }}</strong>
                          <p class="legal-source-role">{{ src.role }}</p>
                          <span class="legal-source-license">{{ src.license }}</span>
                        </div>
                        @if (safeUrl(src.url); as url) {
                          <a
                            [href]="url"
                            target="_blank"
                            rel="noopener noreferrer"
                            referrerpolicy="no-referrer"
                            class="legal-source-ext-btn"
                            [attr.aria-label]="'Abrir sitio externo de ' + src.name"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">open_in_new</span>
                          </a>
                        }
                      </div>
                    }
                  </div>
                </section>

                <section class="seccion-card legal-article-card" aria-labelledby="legal-src-ref">
                  <h3 id="legal-src-ref" class="legal-article-heading">
                    Referencias poblacionales (VDR%, EER y Wiki de Nutrición)
                  </h3>
                  <div class="legal-sources-list">
                    @for (src of fuentesReferencias(); track src.id) {
                      <div class="legal-source-item">
                        <div class="legal-source-main">
                          <strong class="legal-source-name">{{ src.name }}</strong>
                          <p class="legal-source-role">{{ src.role }}</p>
                          <span class="legal-source-license">{{ src.license }}</span>
                        </div>
                        @if (safeUrl(src.url); as url) {
                          <a
                            [href]="url"
                            target="_blank"
                            rel="noopener noreferrer"
                            referrerpolicy="no-referrer"
                            class="legal-source-ext-btn"
                            [attr.aria-label]="'Abrir sitio externo de ' + src.name"
                          >
                            <span class="material-symbols-outlined" aria-hidden="true">open_in_new</span>
                          </a>
                        }
                      </div>
                    }
                  </div>
                </section>

                <section class="seccion-card legal-article-card" aria-labelledby="legal-src-sw">
                  <h3 id="legal-src-sw" class="legal-article-heading">
                    Software libre y tipografías empaquetadas
                  </h3>
                  <div class="legal-sources-list">
                    @for (src of fuentesSoftware(); track src.id) {
                      <div class="legal-source-item">
                        <div class="legal-source-main">
                          <strong class="legal-source-name">{{ src.name }}</strong>
                          <p class="legal-source-role">{{ src.role }}</p>
                          <span class="legal-source-license">{{ src.license }}</span>
                        </div>
                      </div>
                    }
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class LegalModal {
  readonly ui = inject(UiOverlay);

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  readonly metadata = LEGAL_METADATA;
  readonly tabs = LEGAL_TABS;
  readonly termsSections = LEGAL_TERMS_SECTIONS;
  readonly privacySections = LEGAL_PRIVACY_SECTIONS;
  readonly storageKeys = LEGAL_LOCAL_STORAGE_KEYS;
  readonly nonAffiliationNotice = LEGAL_NON_AFFILIATION_NOTICE;

  readonly fuentesAlimentos = computed(() =>
    LEGAL_SOURCES_ATTRIBUTIONS.filter((s) => s.category === 'alimentos'),
  );
  readonly fuentesReferencias = computed(() =>
    LEGAL_SOURCES_ATTRIBUTIONS.filter((s) => s.category === 'referencias'),
  );
  readonly fuentesSoftware = computed(() =>
    LEGAL_SOURCES_ATTRIBUTIONS.filter((s) => s.category === 'software'),
  );

  safeUrl(url: string | undefined): string | null {
    return isSafeLegalUrl(url) ? url : null;
  }

  cerrar(): void {
    this.ui.closeLegal();
  }

  seleccionarTab(tab: LegalTabId, event?: Event): void {
    this.ui.setLegalTab(tab);
    const btn = event?.currentTarget as HTMLElement | undefined;
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  onTabKeydown(event: KeyboardEvent, index: number): void {
    const count = this.tabs.length;
    let nextIndex = -1;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }
    if (nextIndex < 0) return;

    event.preventDefault();
    const nextTab = this.tabs[nextIndex];
    this.ui.setLegalTab(nextTab.id);
    const targetBtn = this.tabButtons()[nextIndex]?.nativeElement;
    if (targetBtn) {
      targetBtn.focus();
      if (typeof targetBtn.scrollIntoView === 'function') {
        targetBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  }
}
