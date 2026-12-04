import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Directive,
  ElementRef,
  inject,
  input,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';

@Directive({
  selector: '[appEditableInput]',
  host: {
    '(input)': 'onInput()',
    '(paste)': 'onPaste($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class EditableInput implements OnInit {
  private readonly elRef = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);

  readonly maxDigitos = input<number>(7);
  readonly soloEnteros = input<boolean>(false);
  readonly esBuscador = input<boolean>(false);
  readonly permitirDecimales = input<boolean>(false);

  private get inputEl(): HTMLInputElement {
    return this.elRef.nativeElement;
  }

  ngOnInit(): void {
    this.inputEl.setAttribute('data-input-activado', 'true');
  }

  onInput(): void {
    if (this.permitirDecimales()) return;

    const max = this.maxDigitos();
    const el = this.inputEl;

    if (this.esBuscador()) {
      if (el.value.length > max) {
        el.value = el.value.slice(0, max);
      }
      return;
    }

    if (this.soloEnteros() || el.getAttribute('inputmode') === 'decimal') {
      const original = el.value;
      const limpio = original.replace(/[^0-9]/g, '').slice(0, max);
      if (limpio !== original) {
        el.value = limpio;
      }
      return;
    }

    if (el.value.length > max) {
      el.value = el.value.slice(0, max);
    }
  }

  onPaste(e: ClipboardEvent): void {
    if (this.permitirDecimales()) return;
    e.preventDefault();

    const max = this.maxDigitos();
    const el = this.inputEl;
    const texto = e.clipboardData?.getData('text') || '';

    const sanitizado =
      !this.esBuscador() && (this.soloEnteros() || el.getAttribute('inputmode') === 'decimal')
        ? texto.replace(/[^0-9]/g, '').slice(0, max)
        : texto.slice(0, max);

    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const combinado = el.value.slice(0, start) + sanitizado + el.value.slice(end);
    el.value = combinado.slice(0, max);

    if (isPlatformBrowser(this.platformId)) {
      const caret = Math.min(start + sanitizado.length, el.value.length);
      el.setSelectionRange(caret, caret);
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  onKeydown(e: KeyboardEvent): void {
    if (this.esBuscador()) {
      if (e.key === 'Enter') e.preventDefault();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const contenedor =
        this.inputEl.closest(
          '#sidebar-profile-creator, #editor-usuario, #panel1, #panel, #panel2, #meal-page',
        ) || this.doc.body;
      const visibles = Array.from(
        contenedor.querySelectorAll<HTMLInputElement>('input[data-input-activado="true"]'),
      ).filter((x) => !x.disabled && x.offsetParent !== null);
      const idx = visibles.indexOf(this.inputEl);

      const siguiente = e.shiftKey ? visibles[idx - 1] : visibles[idx + 1];
      if (siguiente) {
        siguiente.focus();
      }
    }
  }
}
