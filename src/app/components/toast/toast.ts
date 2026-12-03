import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { UiOverlay } from '../../services/ui-overlay';

const ICONOS_TOAST: Record<string, string> = {
  exito: 'check_circle',
  copiado: 'content_copy',
  error: 'error',
  info: 'info',
};

type DocumentWithAriaNotify = Document & {
  ariaNotify?: (text: string, options?: { priority?: 'normal' | 'high' }) => void;
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-toast',
  template: `
    <div class="toast-region" role="region" aria-label="Notificaciones">
      <div
        #toastEl
        id="toast"
        popover="manual"
        [class.mostrar]="ui.toastVisible()"
        (mouseenter)="ui.pausarToastTimer()"
        (mouseleave)="ui.reanudarToastTimer()"
        (focusin)="ui.pausarToastTimer()"
        (focusout)="ui.reanudarToastTimer()"
      >
        <div [class]="'toast-contenido toast-tipo-' + ui.toastTipo()">
          <span class="material-symbols-outlined toast-icono" aria-hidden="true">
            {{ iconoActual() }}
          </span>
          <div class="toast-cuerpo">
            <span class="toast-mensaje">{{ ui.toastMensaje() }}</span>
            @if (ui.toastSubtitulo()) {
              <span class="toast-subtitulo">{{ ui.toastSubtitulo() }}</span>
            }
            @if (ui.toastItems().length > 0) {
              <ul class="toast-lista">
                @for (item of ui.toastItems(); track $index) {
                  <li>{{ item }}</li>
                }
              </ul>
            }
          </div>
          <button
            type="button"
            class="toast-cerrar"
            popovertarget="toast"
            popovertargetaction="hide"
            aria-label="Cerrar notificación"
            (click)="cerrarManual()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </div>
      </div>

      <p class="visually-hidden">Notificaciones del sistema</p>
      <div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {{ anuncioLector() }}
      </div>
    </div>
  `,
})
export class Toast {
  readonly ui = inject(UiOverlay);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);

  private readonly toastRef = viewChild<ElementRef<HTMLDivElement>>('toastEl');

  readonly iconoActual = computed(() => ICONOS_TOAST[this.ui.toastTipo()] || 'info');
  readonly anuncioLector = signal('');
  private lastInvoker: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const visible = this.ui.toastVisible();
      const mensaje = this.ui.toastMensaje();
      const subtitulo = this.ui.toastSubtitulo();
      const items = this.ui.toastItems();
      if (!isPlatformBrowser(this.platformId)) return;

      const el = this.toastRef()?.nativeElement;
      if (el) {
        if (visible) {
          const active = this.doc.activeElement;
          this.lastInvoker = active instanceof HTMLElement ? active : null;
          if (typeof el.showPopover === 'function') {
            try {
              if (!el.matches(':popover-open')) {
                el.showPopover();
              }
            } catch {
              // ignore if already open or unsupported in environment
            }
          }
        } else if (typeof el.hidePopover === 'function') {
          try {
            if (el.matches(':popover-open')) {
              el.hidePopover();
            }
          } catch {
            // ignore if already closed or unsupported
          }
        }
      }

      if (visible && mensaje) {
        const texto = [mensaje, subtitulo, ...items].filter(Boolean).join('. ');
        const docWithNotify = this.doc as DocumentWithAriaNotify;
        if (typeof docWithNotify.ariaNotify === 'function') {
          docWithNotify.ariaNotify(texto, { priority: 'normal' });
          this.anuncioLector.set('');
        } else {
          this.anuncioLector.set('');
          queueMicrotask(() => {
            if (this.ui.toastVisible()) {
              this.anuncioLector.set(texto);
            }
          });
        }
      } else {
        this.anuncioLector.set('');
      }
    });
  }

  cerrarManual(): void {
    const el = this.toastRef()?.nativeElement;
    const focusedInside = isPlatformBrowser(this.platformId) && el?.contains(this.doc.activeElement);
    this.ui.cerrarToastActual();
    if (focusedInside && this.lastInvoker && this.lastInvoker.isConnected) {
      this.lastInvoker.focus({ preventScroll: true });
    }
  }
}
