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
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { ArcElement, Chart, DoughnutController, Tooltip } from 'chart.js';
import { VDR_BASE } from '../../data/nutrients.data';
import { calcularPorcentajesMacrosVDR } from '../../utils/nutrition.utils';

// Tree-shaking: registra solo doughnut, arcos y tooltip en vez de todo chart.js/auto
Chart.register(DoughnutController, ArcElement, Tooltip);

const CHART_LABELS = ['Energía', 'Proteínas', 'Grasas totales', 'Carbohidratos'];
const FALLBACK_COLORS_LIGHT = ['#4285f4', '#ea4335', '#34a853', '#fbbc04'];
const FALLBACK_COLORS_DARK = ['#8ab4f8', '#f28b82', '#81c995', '#fdd663'];
const CHART_COLOR_VARS = ['--blue', '--red', '--green', '--yellow'];

interface LegendItem {
  index: number;
  label: string;
  keyClass: string;
}

const TOP_CORNER_ITEMS: LegendItem[] = [
  { index: 0, label: 'Energía', keyClass: 'key-blue' },
  { index: 1, label: 'Proteínas', keyClass: 'key-red' },
];

const BOTTOM_CORNER_ITEMS: LegendItem[] = [
  { index: 3, label: 'Carbohidratos', keyClass: 'key-yellow' },
  { index: 2, label: 'Grasas totales', keyClass: 'key-green' },
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-donut-chart',
  template: `
    <div class="donut-chart-wrapper">
      <div class="donut-corners-row" role="group" aria-label="Identificadores superiores del gráfico">
        @for (item of topCorners; track item.index) {
          <button
            type="button"
            class="donut-legend-item"
            [class.is-hidden]="hiddenSlices()[item.index]"
            [attr.aria-pressed]="!hiddenSlices()[item.index]"
            (click)="toggleSlice(item.index)"
          >
            <span class="color-key" [class]="item.keyClass" aria-hidden="true"></span>
            <span class="donut-legend-label">{{ item.label }}</span>
          </button>
        }
      </div>
      <div #container class="donut-canvas-wrap">
        <canvas
          #canvasEl
          [id]="'grafico-' + chartKey()"
          role="img"
          [attr.aria-label]="chartAriaLabel()"
        ></canvas>
      </div>
      <div class="donut-corners-row" role="group" aria-label="Identificadores inferiores del gráfico">
        @for (item of bottomCorners; track item.index) {
          <button
            type="button"
            class="donut-legend-item"
            [class.is-hidden]="hiddenSlices()[item.index]"
            [attr.aria-pressed]="!hiddenSlices()[item.index]"
            (click)="toggleSlice(item.index)"
          >
            <span class="color-key" [class]="item.keyClass" aria-hidden="true"></span>
            <span class="donut-legend-label">{{ item.label }}</span>
          </button>
        }
      </div>
    </div>
  `,
})
export class DonutChart {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly chartKey = input.required<string>();
  readonly totales = input.required<Record<string, number | null>>();
  readonly vdr = input<Record<string, number>>(VDR_BASE);
  readonly visible = input<boolean>(true);

  private readonly containerRef = viewChild<ElementRef<HTMLDivElement>>('container');
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('canvasEl');

  private chart: Chart<'doughnut', number[], string> | null = null;
  private activeCanvas: HTMLCanvasElement | null = null;
  private ultimosTotales: Record<string, number | null> = {};
  private ultimoVdr: Record<string, number> = VDR_BASE;
  private contextListenerAttached = false;
  private contextLostTimer: ReturnType<typeof setTimeout> | null = null;
  private colorSchemeMedia: MediaQueryList | null = null;
  private cachedSchemeKey: string | null = null;
  private cachedColors: string[] | null = null;
  private cachedBorderColor: string | null = null;

  readonly topCorners = TOP_CORNER_ITEMS;
  readonly bottomCorners = BOTTOM_CORNER_ITEMS;
  readonly hiddenSlices = signal<Record<number, boolean>>({});
  readonly chartAriaLabel = computed(() => {
    const p = calcularPorcentajesMacrosVDR(this.totales(), this.vdr() || VDR_BASE);
    return `Gráfico nutricional de ${this.chartKey()}: Energía ${p.energia.toFixed(1)}% VDR, Proteínas ${p.proteinas.toFixed(1)}% VDR, Carbohidratos ${p.carbohidratos.toFixed(1)}% VDR, Grasas totales ${p.grasas.toFixed(1)}% VDR.`;
  });

  private readonly onColorSchemeChange = () => {
    this.cachedSchemeKey = null;
    this.cachedColors = null;
    this.cachedBorderColor = null;
    if (!this.chart) return;
    const dataset = this.chart.data.datasets[0];
    if (dataset) {
      dataset.backgroundColor = this.getChartColors();
      dataset.borderColor = this.getBorderColor();
    }
    this.chart.update('none');
  };

  constructor() {
    if (isPlatformBrowser(this.platformId) && typeof window.matchMedia === 'function') {
      this.colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
      this.colorSchemeMedia.addEventListener('change', this.onColorSchemeChange);
    }

    effect(() => {
      const isVisible = this.visible();
      const key = this.chartKey();
      const totales = this.totales();
      const vdr = this.vdr() || VDR_BASE;

      if (!isPlatformBrowser(this.platformId)) return;

      if (!isVisible) {
        this.destruirGrafico();
        return;
      }

      if (!this.activeCanvas) {
        this.activeCanvas = this.canvasRef()?.nativeElement ?? null;
      }

      if (this.activeCanvas && key) {
        this.renderGrafico(totales, vdr);
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.colorSchemeMedia) {
        this.colorSchemeMedia.removeEventListener('change', this.onColorSchemeChange);
        this.colorSchemeMedia = null;
      }
      if (this.contextLostTimer !== null) {
        clearTimeout(this.contextLostTimer);
        this.contextLostTimer = null;
      }
      this.destruirGrafico();
    });
  }

  private resolveCssColor(cssVar: string, fallback: string, schemeKey: 'light' | 'dark'): string {
    const styles = getComputedStyle(document.documentElement);
    const raw = styles.getPropertyValue(cssVar).trim();
    if (!raw) return fallback;
    if (!raw.includes('light-dark(') && !raw.includes('var(')) {
      return raw;
    }

    const host = document.body || document.documentElement;
    if (host) {
      const probe = document.createElement('span');
      probe.style.position = 'fixed';
      probe.style.visibility = 'hidden';
      probe.style.pointerEvents = 'none';
      probe.style.color = `var(${cssVar})`;
      host.appendChild(probe);
      try {
        const computed = getComputedStyle(probe).color.trim();
        if (computed && !computed.includes('light-dark(') && !computed.includes('var(')) {
          return computed;
        }
      } finally {
        probe.remove();
      }
    }

    const match = raw.match(/^light-dark\(\s*([^,]+)\s*,\s*([^)]+)\s*\)$/i);
    if (match) {
      return (schemeKey === 'dark' ? match[2] : match[1]).trim() || fallback;
    }
    return fallback;
  }

  private ensureThemeColorsCached(): void {
    const schemeKey: 'light' | 'dark' = this.colorSchemeMedia?.matches ? 'dark' : 'light';
    if (this.cachedSchemeKey === schemeKey && this.cachedColors && this.cachedBorderColor) {
      return;
    }
    this.cachedSchemeKey = schemeKey;
    const fallbacks = schemeKey === 'dark' ? FALLBACK_COLORS_DARK : FALLBACK_COLORS_LIGHT;
    const borderFallback = schemeKey === 'dark' ? '#2c2c2c' : '#ffffff';
    if (!isPlatformBrowser(this.platformId)) {
      this.cachedColors = fallbacks;
      this.cachedBorderColor = borderFallback;
      return;
    }
    this.cachedColors = CHART_COLOR_VARS.map((v, i) =>
      this.resolveCssColor(v, fallbacks[i], schemeKey),
    );
    this.cachedBorderColor = this.resolveCssColor('--card-bg', borderFallback, schemeKey);
  }

  private getBorderColor(): string {
    this.ensureThemeColorsCached();
    return this.cachedBorderColor!;
  }

  private getChartColors(): string[] {
    this.ensureThemeColorsCached();
    return this.cachedColors!;
  }

  private renderGrafico(
    totales: Record<string, number | null>,
    vdr: Record<string, number>,
  ): void {
    const canvas = this.activeCanvas;
    if (!canvas) return;

    if (!this.contextListenerAttached) {
      canvas.addEventListener('contextlost', (e) => {
        e.preventDefault();
        this.handleContextLost();
      });
      this.contextListenerAttached = true;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const p = calcularPorcentajesMacrosVDR(totales, vdr);
    const tieneVdr =
      (vdr['Energía'] || 0) > 0 ||
      (vdr['Proteínas'] || 0) > 0 ||
      (vdr['Grasas totales'] || 0) > 0 ||
      (vdr['Carbohidratos'] || 0) > 0;
    const datos = tieneVdr
      ? [p.energia, p.proteinas, p.grasas, p.carbohidratos]
      : [25, 25, 25, 25];
    const colors = this.getChartColors();
    const borderColor = this.getBorderColor();
    this.ultimosTotales = totales;
    this.ultimoVdr = vdr;

    if (!this.chart) {
      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: CHART_LABELS,
          datasets: [
            {
              data: datos,
              backgroundColor: colors,
              borderColor,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          rotation: -90,
          animation: { duration: 0 },
          plugins: {
            tooltip: {
              callbacks: {
                label: (tooltipCtx) => {
                  const label = tooltipCtx.label || '';
                  const vdrActual = this.ultimoVdr || VDR_BASE;
                  const raw = Number(this.ultimosTotales[label]) || 0;
                  const unit = label === 'Energía' ? 'kcal' : 'g';
                  const rawStr = Number.isInteger(raw) ? String(raw) : raw.toFixed(1);
                  const base = Number(vdrActual[label]) || 0;
                  if (base <= 0) {
                    return ` ${label}: ${rawStr} ${unit} (VDR: —)`;
                  }
                  const pctVdr = Number(tooltipCtx.parsed) || 0;
                  return ` ${label}: ${pctVdr.toFixed(1)}% VDR (${rawStr} ${unit})`;
                },
              },
            },
          },
        },
      });
      this.sincronizarVisibilidad();
    } else {
      this.chart.data.datasets[0].data = datos;
      this.chart.data.datasets[0].backgroundColor = colors;
      this.chart.data.datasets[0].borderColor = borderColor;
      this.chart.options.animation = { duration: 400 };
      this.chart.update();
    }
  }

  toggleSlice(index: number): void {
    const nextHidden = !this.hiddenSlices()[index];
    this.hiddenSlices.update((prev) => ({
      ...prev,
      [index]: nextHidden,
    }));
    if (this.chart) {
      this.chart.toggleDataVisibility(index);
      this.chart.update();
    }
  }

  private sincronizarVisibilidad(): void {
    if (!this.chart) return;
    const ocultos = this.hiddenSlices();
    for (const [idxStr, isHidden] of Object.entries(ocultos)) {
      const idx = Number(idxStr);
      if (isHidden && this.chart.getDataVisibility(idx)) {
        this.chart.toggleDataVisibility(idx);
      }
    }
    this.chart.update('none');
  }

  private handleContextLost(): void {
    const container = this.containerRef()?.nativeElement;
    const viejoCanvas = this.activeCanvas;
    if (!container || !viejoCanvas) return;

    const nuevoCanvas = document.createElement('canvas');
    nuevoCanvas.id = viejoCanvas.id;
    nuevoCanvas.className = viejoCanvas.className;
    nuevoCanvas.style.cssText = viejoCanvas.style.cssText;
    container.replaceChild(nuevoCanvas, viejoCanvas);

    const totalesPrevios = { ...this.ultimosTotales };
    const vdrPrevio = { ...this.ultimoVdr };
    this.destruirGrafico();
    this.activeCanvas = nuevoCanvas;
    this.contextListenerAttached = false;

    this.contextLostTimer = setTimeout(() => {
      if (this.visible()) {
        this.renderGrafico(totalesPrevios, vdrPrevio);
      }
    }, 100);
  }

  private destruirGrafico(): void {
    if (this.chart) {
      try {
        this.chart.destroy();
      } catch {
        // ignorar errores al destruir tras pérdida de contexto
      }
      this.chart = null;
    }
  }
}
