import { isPlatformBrowser } from '@angular/common';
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
  template: `
    <dialog
      #modalEl
      id="alerta-modal"
      closedby="any"
      aria-labelledby="alerta-titulo"
      aria-describedby="alerta-texto"
      [class.mostrar]="ui.confirmacion().mostrar"
      (cancel)="onDialogCancel($event)"
    >
      <div [class]="'alerta-contenido alerta-tipo-' + ui.confirmacion().tipo">
        <div class="alerta-header">
          <span class="material-symbols-outlined alerta-icono" aria-hidden="true">
            {{ iconoActual() }}
          </span>
          <h1 id="alerta-titulo" class="alerta-titulo">{{ ui.confirmacion().titulo }}</h1>
        </div>

        <p id="alerta-texto" class="alerta-texto">{{ ui.confirmacion().mensaje }}</p>

        @if (ui.confirmacion().accionesOpciones; as opcionesAccion) {
          <div class="alerta-opciones-eleccion" role="group" aria-label="Opciones para guardar">
            @for (opt of opcionesAccion; track opt.id) {
              <button
                type="button"
                [id]="opt.id"
                class="alerta-opcion-btn"
                (click)="ui.seleccionarOpcionConfirmacion(opt)"
              >
                @if (opt.icon) {
                  <span class="material-symbols-outlined alerta-opcion-icono" aria-hidden="true">
                    {{ opt.icon }}
                  </span>
                }
                <span class="alerta-opcion-texto">
                  <span class="alerta-opcion-titulo">{{ opt.label }}</span>
                  @if (opt.description) {
                    <span class="alerta-opcion-desc">{{ opt.description }}</span>
                  }
                </span>
                <span class="material-symbols-outlined alerta-opcion-flecha" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            }
          </div>
        }

        @if (ui.confirmacion().checkboxOpciones; as opciones) {
          <div
            class="compartir-opciones"
            role="group"
            aria-label="Perfiles destinatarios"
            [attr.data-color]="ui.confirmacion().checkboxColor || null"
          >
            @for (opt of opciones; track opt.value) {
              <label class="compartir-opcion">
                <input
                  type="checkbox"
                  [value]="opt.value"
                  [checked]="opt.checked"
                  (change)="ui.toggleConfirmCheckbox(opt.value)"
                />
                @if (opt.emoji) {
                  <span class="compartir-emoji" aria-hidden="true">{{ opt.emoji }}</span>
                }
                <span class="compartir-label">{{ opt.label }}</span>
              </label>
            }
          </div>
        }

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
          @if (!ui.confirmacion().accionesOpciones?.length) {
            <button
              type="button"
              id="alerta-aceptar"
              class="alerta-btn-primario"
              [style.color]="ui.confirmacion().colorTexto || null"
              (click)="ui.aceptarConfirmacion()"
            >
              {{ ui.confirmacion().textoAceptar }}
            </button>
          }
        </div>
      </div>
    </dialog>
  `,
})
export class AlertModal {
  readonly ui = inject(UiOverlay);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly modalRef = viewChild<ElementRef<HTMLDialogElement>>('modalEl');

  readonly iconoActual = computed(
    () => this.ui.confirmacion().icono || ICONOS_TIPO[this.ui.confirmacion().tipo] || 'info',
  );

  private pressedOutside = false;
  private listenersAttached = false;

  private readonly outsideBounds = (e: PointerEvent, dialog: HTMLDialogElement): boolean => {
    const r = dialog.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  private readonly onPointerDown = (e: PointerEvent) => {
    const dialog = this.modalRef()?.nativeElement;
    if (!dialog) return;
    this.pressedOutside = this.outsideBounds(e, dialog);
  };

  private readonly onPointerUp = (e: PointerEvent) => {
    const dialog = this.modalRef()?.nativeElement;
    if (!dialog) return;
    if (this.pressedOutside && this.outsideBounds(e, dialog)) {
      this.ui.cancelarConfirmacion(true);
    }
    this.pressedOutside = false;
  };

  constructor() {
    effect(() => {
      const visible = this.ui.confirmacion().visible;
      if (!isPlatformBrowser(this.platformId)) return;
      const dialog = this.modalRef()?.nativeElement;
      if (!dialog) return;

      if (visible) {
        if (!dialog.open) {
          if (typeof dialog.showModal === 'function') {
            dialog.showModal();
          } else {
            dialog.setAttribute('open', '');
          }
          const targetSelector = this.ui.confirmacion().accionesOpciones?.length
            ? '.alerta-opcion-btn'
            : this.ui.confirmacion().soloAviso
              ? '#alerta-aceptar'
              : '#alerta-cancelar';
          const focusTarget = dialog.querySelector<HTMLButtonElement>(targetSelector);
          focusTarget?.focus({ preventScroll: true });
        }
        if (!('closedBy' in HTMLDialogElement.prototype) && !this.listenersAttached) {
          dialog.addEventListener('pointerdown', this.onPointerDown);
          dialog.addEventListener('pointerup', this.onPointerUp);
          this.listenersAttached = true;
        }
      } else {
        if (dialog.open) {
          if (typeof dialog.close === 'function') {
            dialog.close();
          } else {
            dialog.removeAttribute('open');
          }
        }
        if (this.listenersAttached) {
          dialog.removeEventListener('pointerdown', this.onPointerDown);
          dialog.removeEventListener('pointerup', this.onPointerUp);
          this.listenersAttached = false;
        }
      }
    });

    this.destroyRef.onDestroy(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const dialog = this.modalRef()?.nativeElement;
      if (dialog && this.listenersAttached) {
        dialog.removeEventListener('pointerdown', this.onPointerDown);
        dialog.removeEventListener('pointerup', this.onPointerUp);
      }
      if (dialog?.open && typeof dialog.close === 'function') {
        dialog.close();
      }
    });
  }

  onDialogCancel(event: Event): void {
    event.preventDefault();
    if (this.ui.confirmacion().visible) {
      this.ui.cancelarConfirmacion(true);
    }
  }
}
