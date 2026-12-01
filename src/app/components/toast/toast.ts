import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { UiOverlay } from '../../services/ui-overlay';

const ICONOS_TOAST: Record<string, string> = {
  exito: 'check_circle',
  copiado: 'content_copy',
  error: 'error',
  info: 'info',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-toast',
  template: `
    <div id="toast" [class.mostrar]="ui.toastVisible()" role="status" aria-live="polite">
      <button
        type="button"
        [class]="'toast-contenido toast-tipo-' + ui.toastTipo()"
        aria-label="Cerrar notificación"
        (click)="ui.cerrarToastActual()"
      >
        <span class="material-symbols-outlined toast-icono" aria-hidden="true">
          {{ iconoActual() }}
        </span>
        <span class="toast-cuerpo">
          <span class="toast-mensaje" [innerHTML]="mensajeSeguro()"></span>
          @if (ui.toastSubtitulo()) {
            <span class="toast-subtitulo">{{ ui.toastSubtitulo() }}</span>
          }
        </span>
        <span class="material-symbols-outlined toast-cerrar" aria-hidden="true">close</span>
      </button>
    </div>
  `,
})
export class Toast {
  readonly ui = inject(UiOverlay);
  private readonly sanitizer = inject(DomSanitizer);

  readonly iconoActual = computed(() => ICONOS_TOAST[this.ui.toastTipo()] || 'info');

  mensajeSeguro(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.ui.toastMensaje());
  }
}
