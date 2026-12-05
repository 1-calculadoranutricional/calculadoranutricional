import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { COMIDAS, DISTRIBUCION_VDR_BASE, VDR_BASE } from '../../data/nutrients.data';
import { DrawerController } from '../../services/drawer-controller';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { MealCalendar } from '../meal-calendar/meal-calendar';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MealCalendar],
  selector: 'app-right-sidebar',
  template: `
    <div class="sidebar-content">
      <div class="menu-section menu-calendar-section">
        <div class="menu-section-title">Historial de Comidas</div>
        <app-meal-calendar />
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Valores Diarios (VDR%)</div>
        <button type="button" class="menu-item" (click)="abrirDistribucion()">
          <span class="material-symbols-outlined" aria-hidden="true">pie_chart</span>
          <span>Distribución VDR%</span>
        </button>
        <button type="button" class="menu-item" (click)="abrirVdr()">
          <span class="material-symbols-outlined" aria-hidden="true">tune</span>
          <span>Personalizar VDR%</span>
        </button>
      </div>

      <div class="menu-section">
        <div class="menu-section-title">Alimentos</div>
        <button
          type="button"
          id="btn-crear-alimento"
          class="menu-item"
          (click)="abrirCrearAlimento()"
        >
          <span class="material-symbols-outlined" aria-hidden="true">add_circle</span>
          <span>Crear alimento</span>
        </button>
      </div>

      <div class="menu-section right-summary-box">
        <div class="menu-section-title right-summary-title">Metas activas</div>
        <div class="right-summary-row">
          <span>Fecha</span>
          <strong [title]="store.fechaActiva()">
            {{ store.fechaActivaLegible() }}
          </strong>
        </div>
        <div class="right-summary-row">
          <span>Perfil</span>
          <strong>
            @if (store.esPerfilHumanoActivo() && store.usuarioActualObj()?.emoji; as emoji) {
              {{ emoji }}
            }
            {{ store.tituloCalculadora() }}
          </strong>
        </div>
        <div class="right-summary-row">
          <span>Energía diaria</span>
          <strong>{{ metaEnergia() }} kcal</strong>
        </div>
        @for (c of comidas; track c) {
          <div class="right-summary-row">
            <span>{{ c }}</span>
            <strong>{{ distribucion()[c] || 0 }}%</strong>
          </div>
        }
        <div class="right-summary-row right-summary-total">
          <span>Total</span>
          <strong>{{ totalDistribucion() }}%</strong>
        </div>
      </div>
    </div>
  `,
})
export class RightSidebar {
  private readonly ui = inject(UiOverlay);
  readonly store = inject(NutritionStore);
  private readonly drawer = inject(DrawerController);

  readonly comidas = COMIDAS;

  readonly metaEnergia = computed(() => {
    return Math.round(this.store.vdr()['Energía'] || VDR_BASE['Energía'] || 0);
  });

  readonly distribucion = computed(() => {
    return this.store.distribucionVDR() || DISTRIBUCION_VDR_BASE;
  });

  readonly totalDistribucion = computed(() => {
    const dist = this.distribucion();
    return COMIDAS.reduce((acc, c) => acc + (Number(dist[c]) || 0), 0);
  });

  abrirDistribucion(): void {
    this.drawer.closeAll();
    this.ui.openPanel('panel2');
  }

  abrirVdr(): void {
    this.drawer.closeAll();
    this.ui.openPanel('panel');
  }

  abrirCrearAlimento(): void {
    this.drawer.closeAll();
    this.ui.openPanel('custom-food');
  }
}
