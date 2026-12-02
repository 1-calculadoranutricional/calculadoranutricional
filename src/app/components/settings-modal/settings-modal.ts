import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-modal',
  template: `
    @if (ui.activePanel() === 'settings') {
      <div
        id="settings"
        class="full-page-overlay full-page-overlay-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-settings"
        tabindex="-1"
      >
        <div class="barra">
          <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
          <h2 id="titulo-settings" class="barra-titulo">Ajustes</h2>
        </div>

        <div class="full-page-body">
          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">tune</span>
                <span>Valores Diarios (VDR%)</span>
              </span>
            </div>

            <div class="settings-actions-list">
              <button type="button" class="menu-item" (click)="abrirVdr()">
                <span class="material-symbols-outlined" aria-hidden="true">tune</span>
                <span>Personalizar VDR%</span>
              </button>
              <button type="button" class="menu-item" (click)="abrirDistribucion()">
                <span class="material-symbols-outlined" aria-hidden="true">pie_chart</span>
                <span>Distribución VDR% por comida</span>
              </button>
            </div>
          </section>

          <section class="seccion-card meal-accent-multi">
            <div class="seccion-card-header">
              <span class="seccion-card-title seccion-card-title-with-icon">
                <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">settings</span>
                <span>Acciones de datos</span>
              </span>
            </div>

            <div class="settings-actions-list">
              <button type="button" class="menu-item" (click)="confirmarRestaurarMetas()">
                <span class="material-symbols-outlined" aria-hidden="true">restart_alt</span>
                <span>Restaurar metas VDR% por defecto</span>
              </button>
              <button type="button" class="menu-item menu-item-danger" (click)="confirmarVaciarComidas()">
                <span class="material-symbols-outlined" aria-hidden="true">delete_sweep</span>
                <span>Vaciar todas las comidas</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    }
  `,
})
export class SettingsModal {
  readonly ui = inject(UiOverlay);
  readonly store = inject(NutritionStore);

  cerrar(): void {
    this.ui.closePanel('settings');
  }

  abrirVdr(): void {
    this.ui.openPanel('panel');
  }

  abrirDistribucion(): void {
    this.ui.openPanel('panel2');
  }

  confirmarRestaurarMetas(): void {
    this.ui.mostrarConfirmacion(
      '¿Querés restaurar los VDR% y la distribución por defecto?',
      () => {
        this.store.restaurarMetas();
      },
      undefined,
      {
        titulo: 'Restaurar metas',
        tipo: 'restaurar',
        textoAceptar: 'Restaurar',
      },
    );
  }

  confirmarVaciarComidas(): void {
    this.ui.mostrarConfirmacion(
      '¿Querés eliminar todos los alimentos cargados en las 4 comidas?',
      () => {
        this.store.vaciarComidas();
      },
      undefined,
      {
        titulo: 'Vaciar comidas',
        tipo: 'eliminar',
        textoAceptar: 'Vaciar',
      },
    );
  }
}
