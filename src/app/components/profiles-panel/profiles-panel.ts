import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  untracked,
  viewChild,
} from '@angular/core';
import Sortable from 'sortablejs';
import { EmojiCatalog } from '../../services/emoji-catalog';
import { EmojiRain } from '../../services/emoji-rain';
import { NutritionStore } from '../../services/nutrition-store';
import { UiOverlay } from '../../services/ui-overlay';
import { dividirNombrePerfil, NombrePerfilPartes } from '../../utils/nutrition.utils';
import {
  computeAnimatedScrollDelta,
  computeProfileDragStep,
  easeInOutQuad,
  PROFILE_DRAG_ANIMATION_MS,
  PROFILE_SCROLL_INTERVAL_MS,
  ProfileDragStepResult,
} from '../../utils/profile-drag.utils';
import { ProfileEditor } from '../profile-editor/profile-editor';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profiles-panel',
  imports: [ProfileEditor],
  template: `
    <div
      id="panel1"
      class="full-page-overlay full-page-overlay-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-panel1"
      tabindex="-1"
      [attr.aria-hidden]="ui.activePanel() !== 'panel1'"
      [inert]="ui.activePanel() !== 'panel1'"
      [class.abierto]="ui.activePanel() === 'panel1'"
    >
      <div class="barra">
        <button type="button" class="icon-button cerrar" aria-label="Cerrar" (click)="cerrar()">×</button>
        <h2 id="titulo-panel1" class="barra-titulo">{{ store.tituloCalculadora() }}</h2>
        <button
          type="button"
          class="icon-button"
          aria-label="Distribución VDR%"
          title="Distribución VDR%"
          (click)="abrirDistribucion()"
        >
          <span class="material-symbols-outlined icon" aria-hidden="true">pie_chart</span>
        </button>
      </div>

      <div class="full-page-body perfiles-panel-body">
        <section class="seccion-card meal-accent-multi">
          <div class="seccion-card-header">
            <span class="seccion-card-title seccion-card-title-with-icon">
              <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
                group
              </span>
              <span>Perfiles</span>
            </span>
            <span class="seccion-card-count">
              {{
                store.perfilesHumanos().length === 1
                  ? '1 perfil'
                  : store.perfilesHumanos().length + ' perfiles'
              }}
            </span>
          </div>

          <div
            #listaUsuarios
            id="lista-usuarios"
            class="sin-scrollbar"
            [class.con-perfiles]="store.perfilesHumanos().length > 0"
          >
            @for (perfil of store.perfilesHumanos(); track perfil.nombre) {
              <div
                class="perfil-card"
                [class.active]="perfil.nombre === store.usuarioActivo()"
                [attr.data-nombre]="perfil.nombre"
                tabindex="0"
                role="button"
                [attr.aria-pressed]="perfil.nombre === store.usuarioActivo()"
                (click)="seleccionarUsuario(perfil.nombre)"
                (keydown.enter)="seleccionarUsuario(perfil.nombre)"
                (keydown.space)="$event.preventDefault(); seleccionarUsuario(perfil.nombre)"
              >
                <div class="perfil-avatar">
                  <span class="emoji" aria-hidden="true">{{ perfil.emoji || '🙂' }}</span>
                  <span class="perfil-nombre">
                    @let partes = dividirNombre(perfil.nombreVisual);
                    <span class="perfil-nombre-linea">{{ partes.nombrePrincipal }}</span>
                    @if (partes.apellido) {
                      {{ ' ' }}<span class="perfil-nombre-linea">{{ partes.apellido }}</span>
                    }
                  </span>
                </div>
              </div>
            }

            <div
              class="perfil-card add"
              tabindex="0"
              role="button"
              (click)="abrirNuevoUsuario()"
              (keydown.enter)="abrirNuevoUsuario()"
              (keydown.space)="$event.preventDefault(); abrirNuevoUsuario()"
            >
              <div class="perfil-avatar add">
                <span class="emoji" aria-hidden="true">+</span>
                <span class="perfil-nombre">Crear perfil</span>
              </div>
            </div>
          </div>

          @if (store.perfilesHumanos().length > 0) {
            <button
              #btnEditar
              type="button"
              id="btn-editar-perfiles"
              class="btn-secundario"
              [class.hidden]="!store.esPerfilHumanoActivo()"
              [style.display]="store.editorUsuario().abierto ? 'none' : null"
              (click)="editarPerfilActivo()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">edit</span>
              <span>Editar perfil</span>
            </button>
          }
        </section>
      </div>

      <app-profile-editor />
    </div>
  `,
})
export class ProfilesPanel {
  readonly store = inject(NutritionStore);
  readonly ui = inject(UiOverlay);
  private readonly rain = inject(EmojiRain);
  private readonly catalog = inject(EmojiCatalog);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly listaUsuariosRef = viewChild<ElementRef<HTMLDivElement>>('listaUsuarios');
  private readonly btnEditarRef = viewChild<ElementRef<HTMLButtonElement>>('btnEditar');

  private sortableInstance: Sortable | null = null;
  private trashBin: HTMLDivElement | null = null;
  private dragCard: HTMLElement | null = null;
  private dragNombre: string | null = null;
  private isDragging = false;
  private isOverTrash = false;
  private lastScrollTriggerTime = -PROFILE_SCROLL_INTERVAL_MS;
  private lastBridgeSwapTime = -PROFILE_DRAG_ANIMATION_MS;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private scrollCheckFrame: number | null = null;
  private scrollAnimFrame: number | null = null;
  private wasPanel1Open = false;

  private readonly onPointerMoveBound = (e: PointerEvent | MouseEvent | TouchEvent) =>
    this.onPointerMove(e);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.crearTrashBin();
      this.inicializarSortable();
    });

    afterRenderEffect(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const isOpen = this.ui.activePanel() === 'panel1';
      if (isOpen && !this.wasPanel1Open) {
        void this.catalog.ensureLoaded();
        const lista = this.listaUsuariosRef()?.nativeElement;
        if (lista) {
          lista.scrollLeft = 0;
        }
      }
      this.wasPanel1Open = isOpen;
    });

    effect(() => {
      if (this.ui.activePanel() !== 'panel1' && this.store.editorUsuario().abierto) {
        untracked(() => this.store.cerrarEditorUsuario());
      }
    });

    this.destroyRef.onDestroy(() => {
      this.limpiarDragListeners();
      if (this.sortableInstance) {
        this.sortableInstance.destroy();
        this.sortableInstance = null;
      }
      if (this.trashBin) {
        this.trashBin.remove();
        this.trashBin = null;
      }
    });
  }

  dividirNombre(nombreVisual: string): NombrePerfilPartes {
    return dividirNombrePerfil(nombreVisual);
  }

  cerrar(): void {
    this.ui.closePanel('panel1');
    this.store.cerrarEditorUsuario();
    this.store.verificarLluvia();
  }

  abrirDistribucion(): void {
    this.store.cerrarEditorUsuario();
    this.ui.openPanel('panel2');
    this.rain.detenerLluvia();
  }

  seleccionarUsuario(clave: string): void {
    this.store.seleccionarUsuario(clave);
  }

  abrirNuevoUsuario(): void {
    this.store.abrirMenuNuevoUsuario();
  }

  editarPerfilActivo(): void {
    this.store.abrirEditorPerfilActivo();
  }

  private crearTrashBin(): void {
    if (this.trashBin) return;
    const tb = this.doc.createElement('div');
    tb.id = 'trash-bin';
    tb.textContent = '🗑️';
    tb.setAttribute('aria-hidden', 'true');
    Object.assign(tb.style, {
      display: 'none',
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      fontSize: '3.25rem',
      zIndex: '1650',
      pointerEvents: 'none',
      filter: 'drop-shadow(0 0 1px rgba(0, 0, 0, 0.5))',
      transition: 'transform .12s ease, filter .12s ease',
    });
    this.doc.body.appendChild(tb);
    this.trashBin = tb;
  }

  private toggleAvatarYBtn(opacity: string): void {
    const avatar = this.doc.getElementById('avatar-preview');
    const btnEditar = this.btnEditarRef()?.nativeElement || null;
    [avatar, btnEditar].forEach((el) => {
      if (!el) return;
      el.style.transition = 'opacity 0s ease';
      el.style.opacity = opacity;
    });
  }

  private posicionarTrashBin(): void {
    if (!this.trashBin) return;
    const avatar = this.doc.getElementById('avatar-preview');
    const btnEditar = this.btnEditarRef()?.nativeElement || null;

    let targetEl: HTMLElement | null = null;
    if (avatar && avatar.offsetParent !== null) {
      targetEl = avatar;
    } else if (btnEditar && btnEditar.offsetParent !== null) {
      targetEl = btnEditar;
    }

    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      Object.assign(this.trashBin.style, {
        position: 'fixed',
        top: `${rect.top + rect.height / 2}px`,
        left: `${rect.left + rect.width / 2}px`,
        transform: 'translate(-50%, -50%)',
        display: 'block',
      });
      this.toggleAvatarYBtn('0');
    }
  }

  private inicializarSortable(): void {
    const container = this.listaUsuariosRef()?.nativeElement;
    if (!container || this.sortableInstance) return;

    this.sortableInstance = Sortable.create(container, {
      group: 'usuarios',
      animation: PROFILE_DRAG_ANIMATION_MS,
      draggable: '.perfil-card:not(.add)',
      handle: '.perfil-avatar .emoji',
      filter: '.add',
      forceFallback: true,
      fallbackOnBody: true,
      ghostClass: 'drag-ghost',
      fallbackClass: 'drag-fallback',
      delay: 100,
      touchStartThreshold: 8,
      swapThreshold: 0.45,
      delayOnTouchOnly: true,
      scroll: false,
      onChange: () => {
        this.lastBridgeSwapTime = performance.now();
      },
      onStart: (evt) => {
        this.dragCard = evt.item;
        this.dragNombre = this.dragCard.getAttribute('data-nombre');
        container.classList.add('is-sorting-profiles');
        this.posicionarTrashBin();
        this.isOverTrash = false;
        this.isDragging = true;
        this.lastScrollTriggerTime = -PROFILE_SCROLL_INTERVAL_MS;
        this.lastBridgeSwapTime = -PROFILE_DRAG_ANIMATION_MS;

        const itemRect = evt.item.getBoundingClientRect();
        this.lastPointerX = itemRect.left + itemRect.width / 2;
        this.lastPointerY = itemRect.top + itemRect.height / 2;

        const orig = (evt as unknown as { originalEvent?: Event }).originalEvent;
        if (orig) {
          this.actualizarCoordenadas(orig);
        }

        window.addEventListener('pointermove', this.onPointerMoveBound, {
          capture: true,
          passive: true,
        });
        window.addEventListener('mousemove', this.onPointerMoveBound, { capture: true });
        window.addEventListener('touchmove', this.onPointerMoveBound, {
          capture: true,
          passive: true,
        });
        this.scrollCheckFrame = requestAnimationFrame((now) => this.checkScroll(now));
      },
      onEnd: (evt) => {
        this.isDragging = false;
        this.limpiarDragListeners();
        container.classList.remove('is-sorting-profiles');
        this.lastScrollTriggerTime = -PROFILE_SCROLL_INTERVAL_MS;
        this.lastBridgeSwapTime = -PROFILE_DRAG_ANIMATION_MS;
        this.lastPointerX = 0;
        this.lastPointerY = 0;

        if (this.trashBin) this.trashBin.style.display = 'none';
        this.toggleAvatarYBtn('1');

        const nuevoOrden = Array.from(container.children)
          .filter((el) => el.classList.contains('perfil-card') && !el.classList.contains('add'))
          .map((el) => el.getAttribute('data-nombre'))
          .filter((n): n is string => !!n);

        this.store.actualizarOrdenUsuarios(nuevoOrden);

        if (this.isOverTrash) {
          const nombreArrastrado =
            this.dragNombre || evt.item?.getAttribute('data-nombre') || undefined;
          if (nombreArrastrado) {
            this.store.eliminarUsuario(nombreArrastrado);
          }
        }

        this.dragCard = null;
        this.dragNombre = null;
        this.isOverTrash = false;
      },
    });
  }

  private limpiarDragListeners(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.listaUsuariosRef()?.nativeElement?.classList.remove('is-sorting-profiles');
    window.removeEventListener('pointermove', this.onPointerMoveBound, true);
    window.removeEventListener('mousemove', this.onPointerMoveBound, true);
    window.removeEventListener('touchmove', this.onPointerMoveBound, true);
    if (this.scrollCheckFrame !== null) {
      cancelAnimationFrame(this.scrollCheckFrame);
      this.scrollCheckFrame = null;
    }
    if (this.scrollAnimFrame !== null) {
      cancelAnimationFrame(this.scrollAnimFrame);
      this.scrollAnimFrame = null;
    }
  }

  private getCardScrollStepPx(container: HTMLElement): number {
    const firstCard = container.querySelector<HTMLElement>('.perfil-card:not(.add)');
    const width = firstCard?.offsetWidth || 112;
    const gapRaw = Number.parseFloat(getComputedStyle(container).columnGap || getComputedStyle(container).gap);
    const gap = Number.isFinite(gapRaw) ? gapRaw : 10;
    return width + gap;
  }

  private animateScroll(el: HTMLElement, delta: number, duration: number): void {
    if (this.scrollAnimFrame !== null) {
      cancelAnimationFrame(this.scrollAnimFrame);
      this.scrollAnimFrame = null;
    }
    const start = el.scrollLeft;
    const startTime = performance.now();
    const step = () => {
      if (!this.isDragging) {
        this.scrollAnimFrame = null;
        return;
      }
      const progress = Math.min(Math.max(0, performance.now() - startTime) / duration, 1);
      el.scrollLeft = start + delta * easeInOutQuad(progress);
      if (progress < 1) {
        this.scrollAnimFrame = requestAnimationFrame(step);
      } else {
        this.scrollAnimFrame = null;
      }
    };
    this.scrollAnimFrame = requestAnimationFrame(step);
  }

  private bridgeProfileOrderAtEdge(
    container: HTMLElement,
    step: ProfileDragStepResult,
    now: number,
  ): void {
    if (step.edgeDirection === 0 || !this.dragCard || this.isOverTrash) return;
    if (now - this.lastBridgeSwapTime < PROFILE_DRAG_ANIMATION_MS) return;

    const draggableItems = Array.from(container.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        el.classList.contains('perfil-card') &&
        !el.classList.contains('add'),
    );
    if (
      draggableItems.some((el) => Boolean((el as HTMLElement & { animated?: unknown }).animated))
    ) {
      return;
    }

    const currentIndex = draggableItems.indexOf(this.dragCard);
    if (currentIndex === -1) return;

    const sortableApi = this.sortableInstance as
      | (Sortable & {
          captureAnimationState?: () => void;
          animateAll?: (callback?: () => void) => void;
        })
      | null;

    if (step.edgeDirection === 1 && currentIndex < draggableItems.length - 1) {
      const nextItem = draggableItems[currentIndex + 1];
      sortableApi?.captureAnimationState?.();
      container.insertBefore(nextItem, this.dragCard);
      sortableApi?.animateAll?.();
      this.lastBridgeSwapTime = now;
    } else if (step.edgeDirection === -1 && currentIndex > 0) {
      const prevItem = draggableItems[currentIndex - 1];
      sortableApi?.captureAnimationState?.();
      container.insertBefore(this.dragCard, prevItem);
      sortableApi?.animateAll?.();
      this.lastBridgeSwapTime = now;
    }
  }

  private checkScroll(now = performance.now()): void {
    if (!this.isDragging || !this.dragCard) return;
    const container = this.listaUsuariosRef()?.nativeElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
    const step = computeProfileDragStep({
      pointerX: this.lastPointerX,
      pointerY: this.lastPointerY,
      rect: {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      },
      scrollLeft: container.scrollLeft,
      maxScrollLeft,
      isOverTrash: this.isOverTrash,
    });

    if (this.sortableInstance) {
      this.sortableInstance.option('swapThreshold', step.nearEdge ? 1 : 0.45);
    }

    if (step.scrollDirection !== 0 && now - this.lastScrollTriggerTime >= PROFILE_SCROLL_INTERVAL_MS) {
      const cardStep = this.getCardScrollStepPx(container);
      const delta = computeAnimatedScrollDelta(
        step.scrollDirection,
        container.scrollLeft,
        maxScrollLeft,
        cardStep,
      );
      if (delta !== 0) {
        this.lastScrollTriggerTime = now;
        this.animateScroll(container, delta, PROFILE_DRAG_ANIMATION_MS);
      }
    }

    this.bridgeProfileOrderAtEdge(container, step, now);

    this.scrollCheckFrame = requestAnimationFrame((frameNow) => this.checkScroll(frameNow));
  }

  private actualizarCoordenadas(e: Event): void {
    const touchEvt = e as TouchEvent;
    if ('touches' in touchEvt && touchEvt.touches.length > 0) {
      this.lastPointerX = touchEvt.touches[0].clientX;
      this.lastPointerY = touchEvt.touches[0].clientY;
      return;
    }
    const ptrEvt = e as PointerEvent | MouseEvent;
    if (typeof ptrEvt.clientX === 'number' && typeof ptrEvt.clientY === 'number') {
      this.lastPointerX = ptrEvt.clientX;
      this.lastPointerY = ptrEvt.clientY;
    }
  }

  private onPointerMove(e: PointerEvent | MouseEvent | TouchEvent): void {
    this.actualizarCoordenadas(e);

    if (!this.trashBin) return;
    const rect = this.trashBin.getBoundingClientRect();
    const nowOver =
      this.lastPointerX >= rect.left &&
      this.lastPointerX <= rect.right &&
      this.lastPointerY >= rect.top &&
      this.lastPointerY <= rect.bottom;

    if (nowOver !== this.isOverTrash) {
      this.isOverTrash = nowOver;
      if (this.isOverTrash) {
        this.trashBin.style.transform = 'translate(-50%, -50%) scale(1.05)';
        this.trashBin.style.filter = 'drop-shadow(0 0 1px rgba(0, 0, 0, 0.5))';
      } else {
        this.trashBin.style.transform = 'translate(-50%, -50%) scale(1)';
      }
    }
  }
}
