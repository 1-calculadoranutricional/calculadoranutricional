import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { isOfficialNutritionUrl } from '../../utils/nutriwiki.utils';
import type { MarkdownInlineSpan } from './openwiki-markdown';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-openwiki-inline-spans',
  template: `
    @for (span of spans(); track $index) {
      @switch (span.kind) {
        @case ('text') {
          <span>{{ span.text }}</span>
        }
        @case ('bold') {
          <strong>{{ span.text }}</strong>
        }
        @case ('italic') {
          <em>{{ span.text }}</em>
        }
        @case ('code') {
          <code class="ow-inline-code">{{ span.text }}</code>
        }
        @case ('wiki-link') {
          <button
            type="button"
            class="ow-wiki-link"
            (click)="wikiNavigate.emit({ nodeId: span.nodeId, anchor: span.anchor })"
          >
            {{ span.text }}
          </button>
        }
        @case ('same-page-anchor') {
          <button
            type="button"
            class="ow-wiki-link"
            (click)="anchorNavigate.emit(span.anchor)"
          >
            {{ span.text }}
          </button>
        }
        @case ('external-link') {
          @if (isExternalAllowed(span.href)) {
            <a
              class="ow-external-link"
              [href]="span.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ span.text }}
            </a>
          } @else {
            <span class="ow-blocked-link">{{ span.text }}</span>
          }
        }
        @case ('repo-link') {
          <span class="ow-repo-ref" [title]="'Archivo fuente: ' + span.path">{{ span.text }}</span>
        }
        @case ('blocked-link') {
          <span class="ow-blocked-link">{{ span.text }}</span>
        }
      }
    }
  `,
})
export class OpenwikiInlineSpans {
  readonly spans = input.required<MarkdownInlineSpan[]>();
  readonly allowedExternalDomains = input<readonly string[] | null>(null);
  readonly wikiNavigate = output<{ nodeId: string; anchor?: string }>();
  readonly anchorNavigate = output<string>();

  isExternalAllowed(href: string): boolean {
    const allowed = this.allowedExternalDomains();
    if (!allowed) return true;
    return isOfficialNutritionUrl(href, allowed);
  }
}
