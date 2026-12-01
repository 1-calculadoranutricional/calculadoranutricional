import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { UiOverlay } from '../../services/ui-overlay';

const ICONOS_TIPO: Record<string, string> = {
  guardar: 'save',
  eliminar: 'delete_sweep',
  restaurar: 'restart_alt',
  alerta: 'error',
  info: 'info',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-alert-modal',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    <div
      #modalEl
      id="alerta-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alerta-titulo"
      aria-describedby="alerta-texto"
      [class.hidden]="!ui.confirmacion().visible"
      [class.mostrar]="ui.confirmacion().mostrar"
    >
      <div [class]="'alerta-contenido alerta-tipo-' + ui.confirmacion().tipo">
        <div class="alerta-header">
          <span class="material-symbols-outlined alerta-icono" aria-hidden="true">
            {{ iconoActual() }}
          </span>
          <h4 id="alerta-titulo" class="alerta-titulo">{{ ui.confirmacion().titulo }}</h4>
        </div>

        <p id="alerta-texto" class="alerta-texto" [innerHTML]="mensajeSeguro()"></p>

        <div class="alerta-acciones" [class.una-accion]="ui.confirmacion().soloAviso">
          @if (!ui.confirmacion().soloAviso) {
            <button
              type="button"
              id="alerta-cancelar"
              class="alerta-btn-secundario"
              (click)="ui.cancelarConfirmacion()"
            >
              Cancelar
            </button>
          }
          <button
            type="button"
            id="alerta-aceptar"
            class="alerta-btn-primario"
            [style.color]="ui.confirmacion().colorTexto || null"
            (click)="ui.aceptarConfirmacion()"
          >
            {{ ui.confirmacion().textoAceptar }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AlertModal {
  readonly ui = inject(UiOverlay);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modalRef = viewChild<ElementRef<HTMLDivElement>>('modalEl');

  readonly iconoActual = computed(() => ICONOS_TIPO[this.ui.confirmacion().tipo] || 'info');

  private touchHandler = (e: TouchEvent) => e.preventDefault();
  private clickHandler = (e: MouseEvent) => {
    const modal = this.modalRef()?.nativeElement;
    if (modal && e.target === modal) {
      this.ui.cancelarConfirmacion(true);
    }
  };
  private touchAttached = false;

  constructor() {
    effect(() => {
      const visible = this.ui.confirmacion().visible;
      if (!isPlatformBrowser(this.platformId)) return;
      const modal = this.modalRef()?.nativeElement;
      if (!modal) return;

      if (visible && !this.touchAttached) {
        modal.addEventListener('touchmove', this.touchHandler, { passive: false });
        modal.addEventListener('click', this.clickHandler);
        this.touchAttached = true;
      } else if (!visible && this.touchAttached) {
        modal.removeEventListener('touchmove', this.touchHandler);
        modal.removeEventListener('click', this.clickHandler);
        this.touchAttached = false;
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.touchAttached && isPlatformBrowser(this.platformId)) {
        const modal = this.modalRef()?.nativeElement;
        modal?.removeEventListener('touchmove', this.touchHandler);
        modal?.removeEventListener('click', this.clickHandler);
        this.doc.body.style.overflow = '';
        this.doc.documentElement.style.overflow = '';
      }
    });
  }

  onEscape(): void {
    if (this.ui.confirmacion().visible) {
      this.ui.cancelarConfirmacion(true);
    }
  }

  mensajeSeguro(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.ui.confirmacion().mensaje);
  }
}
