import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { EmojiCatalog, EmojiCatalogItem } from '../../services/emoji-catalog';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-emoji-picker',
  template: `
    <section
      [class.seccion-card]="!sinTarjeta()"
      [class.emoji-picker-card]="!sinTarjeta()"
      [class.emoji-picker-cardless]="sinTarjeta()"
      [class.emoji-picker-compact]="compact()"
      aria-label="Selector de emoji"
    >
      @if (mostrarEncabezado()) {
        <div class="seccion-card-header">
          <span class="seccion-card-title seccion-card-title-with-icon">
            <span class="material-symbols-outlined seccion-meal-icon google-gradient" aria-hidden="true">
              sentiment_satisfied
            </span>
            <span>Elegir emoji</span>
          </span>
          <span class="seccion-card-count">Tonos: mantener o clic derecho</span>
        </div>
      }
      <div #listaEmojis [attr.id]="listId()" class="lista-emojis-grid"></div>
    </section>
  `,
})
export class EmojiPicker {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalog = inject(EmojiCatalog);

  readonly activo = input.required<boolean>();
  readonly listId = input<string>('lista-emojis');
  readonly compact = input<boolean>(false);
  readonly sinTarjeta = input<boolean>(false);
  readonly mostrarEncabezado = input<boolean>(true);
  readonly emojiSeleccionado = output<string>();

  private readonly listaRef = viewChild<ElementRef<HTMLDivElement>>('listaEmojis');

  private tonePickerEl: HTMLDivElement | null = null;
  private tonePickerOpenTarget: HTMLElement | null = null;
  private outsideHandler: ((ev: PointerEvent) => void) | null = null;
  private escapeHandler: ((ev: KeyboardEvent) => void) | null = null;

  private emojiActivo: HTMLSpanElement | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private haMovido = false;
  private longPressTriggered = false;
  private longPressTimer: ReturnType<typeof setTimeout> | null = null;
  private renderTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly spanTimers = new WeakMap<HTMLSpanElement, ReturnType<typeof setTimeout>>();

  private readonly docClickEffectHandler = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.fila-emoji span')) return;
    this.quitarEfectoEmojis();
  };

  private readonly docScrollEffectHandler = () => {
    this.quitarEfectoEmojis();
  };

  private readonly cerrarTonePickerBound = () => {
    this.cerrarTonePicker();
  };

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.doc.addEventListener('click', this.docClickEffectHandler);
      this.doc.addEventListener('scroll', this.docScrollEffectHandler, { passive: true });
      this.doc.addEventListener('touchmove', this.docScrollEffectHandler, { passive: true });
    }

    effect(() => {
      const isActivo = this.activo();
      if (!isPlatformBrowser(this.platformId)) return;

      if (isActivo) {
        if (this.renderTimer !== null) clearTimeout(this.renderTimer);
        this.renderTimer = setTimeout(() => {
          void this.cargarYRenderizar();
        }, 0);
      } else {
        if (this.renderTimer !== null) {
          clearTimeout(this.renderTimer);
          this.renderTimer = null;
        }
        const lista = this.listaRef()?.nativeElement;
        if (lista) lista.replaceChildren();
        this.cerrarTonePicker();
        this.quitarEfectoEmojis();
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.renderTimer !== null) clearTimeout(this.renderTimer);
      if (this.longPressTimer !== null) clearTimeout(this.longPressTimer);
      this.cerrarTonePicker();
      if (this.tonePickerEl) {
        this.tonePickerEl.remove();
        this.tonePickerEl = null;
      }
      if (isPlatformBrowser(this.platformId)) {
        this.doc.removeEventListener('click', this.docClickEffectHandler);
        this.doc.removeEventListener('scroll', this.docScrollEffectHandler);
        this.doc.removeEventListener('touchmove', this.docScrollEffectHandler);
        if (this.escapeHandler) {
          window.removeEventListener('keydown', this.escapeHandler);
        }
      }
    });
  }

  private async cargarYRenderizar(): Promise<void> {
    const lista = this.listaRef()?.nativeElement;
    if (!lista) return;

    if (this.catalog.categorias().length === 0) {
      const cargando = this.doc.createElement('p');
      cargando.className = 'emoji-picker-status';
      cargando.textContent = 'Cargando emojis...';
      lista.replaceChildren(cargando);
    }

    await this.catalog.ensureLoaded();
    if (!this.activo()) return;

    this.renderizarEmojis();
  }

  private renderizarEmojis(): void {
    const lista = this.listaRef()?.nativeElement;
    if (!lista) return;
    lista.replaceChildren();

    const categorias = this.catalog.categorias();
    if (!categorias.length) {
      const vacio = this.doc.createElement('p');
      vacio.className = 'emoji-picker-status';
      vacio.textContent = 'No se pudieron cargar los emojis.';
      lista.appendChild(vacio);
      return;
    }

    const fragment = this.doc.createDocumentFragment();
    let grupoActual: number | null = null;

    categorias.forEach(({ group, groupName, nombre, emojis }) => {
      if (!emojis.length) return;

      if (group !== grupoActual) {
        grupoActual = group;
        const grupoTitulo = this.doc.createElement('p');
        grupoTitulo.className = 'emoji-grupo-titulo';
        grupoTitulo.textContent = groupName;
        fragment.appendChild(grupoTitulo);
      }

      const titulo = this.doc.createElement('p');
      titulo.className = 'emoji-subcategoria-titulo';
      titulo.textContent = nombre;
      fragment.appendChild(titulo);

      const fila = this.doc.createElement('div');
      fila.className = 'fila-emoji sin-scrollbar';

      let renderizados = Math.min(emojis.length, 30);

      emojis.slice(0, 30).forEach((entry) => {
        fila.appendChild(this.crearSpanEmoji(entry));
      });

      const onScroll = () => {
        if (renderizados < emojis.length) {
          const frag = this.doc.createDocumentFragment();
          emojis.slice(renderizados).forEach((entry) => {
            frag.appendChild(this.crearSpanEmoji(entry));
          });
          fila.appendChild(frag);
          renderizados = emojis.length;
        }
      };

      fila.addEventListener('scroll', onScroll, { once: true, passive: true });
      fragment.appendChild(fila);
    });

    lista.appendChild(fragment);
  }

  private crearSpanEmoji(entry: EmojiCatalogItem): HTMLSpanElement {
    const span = this.doc.createElement('span');
    const textNode = this.doc.createTextNode(entry.emoji);
    span.appendChild(textNode);
    span.dataset['emoji'] = entry.emoji;

    span.tabIndex = 0;
    span.setAttribute('role', 'button');
    span.setAttribute('aria-label', entry.label || `Emoji ${entry.emoji}`);
    if (entry.label) {
      span.title = entry.label;
    }

    const validSkins = entry.skins.length > 0 ? this.catalog.getValidSkins(entry) : [];
    const permitePicker = validSkins.length > 0;

    if (permitePicker) {
      span.appendChild(this.crearTriangulo());
    }

    span.addEventListener('click', () => {
      if (this.longPressTriggered) {
        this.longPressTriggered = false;
        return;
      }
      const seleccionado = span.dataset['emoji'] || entry.emoji;
      if (this.catalog.isEmojiSupported(seleccionado)) {
        this.emojiSeleccionado.emit(seleccionado);
      }
      this.cerrarTonePicker();
    });

    const abrirPicker = () => {
      if (permitePicker) {
        this.mostrarTonePicker(entry, validSkins, span, textNode);
      }
    };

    span.addEventListener('contextmenu', (ev) => {
      if (!permitePicker) return;
      ev.preventDefault();
      abrirPicker();
    });

    span.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType === 'touch') {
        this.haMovido = false;
        this.longPressTriggered = false;
        if (permitePicker) {
          const timer = setTimeout(() => {
            if (!this.haMovido) {
              this.longPressTriggered = true;
              abrirPicker();
            }
          }, 450);
          this.spanTimers.set(span, timer);
        }
      }
    });

    const clearSpanTimer = () => {
      const t = this.spanTimers.get(span);
      if (t !== undefined) {
        clearTimeout(t);
        this.spanTimers.delete(span);
      }
    };

    span.addEventListener('pointerup', clearSpanTimer);
    span.addEventListener('pointercancel', clearSpanTimer);
    span.addEventListener('pointerleave', clearSpanTimer);

    span.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (permitePicker) {
          abrirPicker();
        } else {
          const seleccionado = span.dataset['emoji'] || entry.emoji;
          if (this.catalog.isEmojiSupported(seleccionado)) {
            this.emojiSeleccionado.emit(seleccionado);
          }
        }
      }
    });

    span.addEventListener(
      'touchstart',
      (ev) => {
        const t = ev.touches[0];
        this.touchStartX = t.clientX;
        this.touchStartY = t.clientY;
        this.haMovido = false;
        this.longPressTriggered = false;

        this.longPressTimer = setTimeout(() => {
          if (!this.haMovido) this.aplicarEfectoEmoji(span);
        }, 150);
      },
      { passive: true },
    );

    span.addEventListener(
      'touchmove',
      (ev) => {
        const t = ev.touches[0];
        const dx = Math.abs(t.clientX - this.touchStartX);
        const dy = Math.abs(t.clientY - this.touchStartY);
        if (dx > 10 || dy > 10) {
          this.haMovido = true;
          clearSpanTimer();
        }
      },
      { passive: true },
    );

    span.addEventListener('touchend', () => {
      if (this.longPressTimer !== null) {
        clearTimeout(this.longPressTimer);
        this.longPressTimer = null;
      }
    });

    span.addEventListener('touchcancel', () => {
      if (this.longPressTimer !== null) {
        clearTimeout(this.longPressTimer);
        this.longPressTimer = null;
      }
      clearSpanTimer();
    });

    span.addEventListener('mousedown', () => this.aplicarEfectoEmoji(span));

    return span;
  }

  private crearTriangulo(): HTMLElement {
    const tri = this.doc.createElement('i');
    tri.className = 'emoji-triangulo';
    tri.setAttribute('aria-hidden', 'true');
    return tri;
  }

  private aplicarEfectoEmoji(span: HTMLSpanElement): void {
    if (this.emojiActivo && this.emojiActivo !== span) {
      this.emojiActivo.classList.remove('emoji-item-activo');
    }
    span.classList.add('emoji-item-activo');
    this.emojiActivo = span;
  }

  private quitarEfectoEmojis(): void {
    if (this.emojiActivo) {
      this.emojiActivo.classList.remove('emoji-item-activo');
      this.emojiActivo = null;
    }
  }

  private crearTonePicker(): void {
    if (this.tonePickerEl) return;
    const el = this.doc.createElement('div');
    el.className = 'tone-picker';
    el.style.display = 'none';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Tonos de piel');
    el.setAttribute('aria-hidden', 'true');
    this.doc.body.appendChild(el);

    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.escapeHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.cerrarTonePicker();
    };
    window.addEventListener('keydown', this.escapeHandler);

    this.tonePickerEl = el;
  }

  private mostrarTonePicker(
    entry: EmojiCatalogItem,
    validSkins: string[],
    targetEl: HTMLSpanElement,
    textNode: Text,
  ): void {
    this.crearTonePicker();
    if (!this.tonePickerEl) return;
    this.tonePickerEl.replaceChildren();

    const variantes = Array.from(new Set([entry.emoji, ...validSkins]));

    variantes.forEach((variante) => {
      const btn = this.doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tone-btn';
      btn.setAttribute('aria-label', `Seleccionar ${variante}`);
      btn.textContent = variante;

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (this.catalog.isEmojiSupported(variante)) {
          this.emojiSeleccionado.emit(variante);
          targetEl.dataset['emoji'] = variante;
          textNode.nodeValue = variante;
        }
        this.cerrarTonePicker();
      });

      this.tonePickerEl!.appendChild(btn);
    });

    this.posicionarTonePicker(targetEl);
  }

  private posicionarTonePicker(targetEl: HTMLElement): void {
    if (!this.tonePickerEl) return;
    const picker = this.tonePickerEl;
    picker.style.display = 'flex';
    picker.setAttribute('aria-hidden', 'false');
    picker.style.left = '0px';
    picker.style.top = '0px';

    requestAnimationFrame(() => {
      const rect = targetEl.getBoundingClientRect();
      const pickerRect = picker.getBoundingClientRect();
      let left = rect.left + (rect.width - pickerRect.width) / 2;
      let top = rect.top - pickerRect.height - 8;
      if (top < 8) top = rect.bottom + 8;
      if (left < 8) left = 8;
      if (left + pickerRect.width > window.innerWidth - 8) {
        left = window.innerWidth - pickerRect.width - 8;
      }
      if (top + pickerRect.height > window.innerHeight - 8) {
        top = Math.max(8, window.innerHeight - pickerRect.height - 8);
      }
      picker.style.left = `${Math.round(left)}px`;
      picker.style.top = `${Math.round(top)}px`;
    });

    if (this.outsideHandler) {
      this.doc.removeEventListener('pointerdown', this.outsideHandler, true);
      window.removeEventListener('scroll', this.cerrarTonePickerBound, true);
      window.removeEventListener('wheel', this.cerrarTonePickerBound, true);
      window.removeEventListener('touchmove', this.cerrarTonePickerBound, true);
    }

    this.tonePickerOpenTarget = targetEl;
    this.outsideHandler = (ev: PointerEvent) => {
      const path = ev.composedPath ? ev.composedPath() : [];
      if (
        (this.tonePickerEl && path.includes(this.tonePickerEl)) ||
        (this.tonePickerOpenTarget && path.includes(this.tonePickerOpenTarget))
      ) {
        return;
      }
      this.cerrarTonePicker();
    };

    setTimeout(() => {
      if (this.outsideHandler) {
        this.doc.addEventListener('pointerdown', this.outsideHandler, true);
      }
      window.addEventListener('scroll', this.cerrarTonePickerBound, true);
      window.addEventListener('wheel', this.cerrarTonePickerBound, true);
      window.addEventListener('touchmove', this.cerrarTonePickerBound, true);
    }, 0);
  }

  private cerrarTonePicker(): void {
    if (!this.tonePickerEl) return;
    this.tonePickerEl.style.display = 'none';
    this.tonePickerEl.setAttribute('aria-hidden', 'true');
    this.tonePickerOpenTarget = null;

    if (this.outsideHandler) {
      this.doc.removeEventListener('pointerdown', this.outsideHandler, true);
      window.removeEventListener('scroll', this.cerrarTonePickerBound, true);
      window.removeEventListener('wheel', this.cerrarTonePickerBound, true);
      window.removeEventListener('touchmove', this.cerrarTonePickerBound, true);
      this.outsideHandler = null;
    }
  }
}
