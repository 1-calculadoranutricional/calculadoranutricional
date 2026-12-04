import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { EmojiCatalog } from './emoji-catalog';

const BITE_AUDIO_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export const MAX_EMOJIS_LLUVIA = 20;

interface EmojiParticula {
  el: HTMLSpanElement;
  y: number;
  velocidad: number;
}

@Injectable({
  providedIn: 'root',
})
export class EmojiRain {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly doc = inject(DOCUMENT);
  private readonly catalog = inject(EmojiCatalog);

  private lluviaActiva = false;
  private lluviaFinalizada = false;
  private emojisGenerados = 0;
  private audioBite: HTMLAudioElement | null = null;
  private emojisActivos: EmojiParticula[] = [];
  private lluviaContainer: HTMLDivElement | null = null;
  private spawnInterval: ReturnType<typeof setInterval> | null = null;
  private animFrameId: number | null = null;

  iniciarLluvia(): void {
    if (!isPlatformBrowser(this.platformId) || this.lluviaActiva || this.lluviaFinalizada) return;
    this.lluviaActiva = true;
    void this.arrancarLluviaAsync();
  }

  private async arrancarLluviaAsync(): Promise<void> {
    await this.catalog.ensureLoaded();
    if (!this.lluviaActiva || this.lluviaFinalizada) return;

    const pool = this.catalog.getFoodEmojis();
    if (pool.length === 0) {
      this.lluviaActiva = false;
      return;
    }

    this.audioBite = new Audio(BITE_AUDIO_DATA_URI);
    this.audioBite.volume = 0.5;

    this.lluviaContainer = this.doc.createElement('div');
    this.lluviaContainer.id = 'lluvia-emojis';
    Object.assign(this.lluviaContainer.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: '1300',
    });
    this.doc.body.appendChild(this.lluviaContainer);

    const crearEmoji = () => {
      if (!this.lluviaContainer || !this.lluviaActiva) return;
      if (this.emojisGenerados >= MAX_EMOJIS_LLUVIA) {
        this.lluviaFinalizada = true;
        this.detenerSpawn();
        return;
      }

      const span = this.doc.createElement('span');
      const fontSize = 48;
      span.innerText = pool[Math.floor(Math.random() * pool.length)];
      span.style.position = 'absolute';
      span.style.top = '0px';
      span.style.fontSize = `${fontSize}px`;
      span.style.filter = 'drop-shadow(0 0 2px rgba(0, 0, 0, 0.7))';
      span.style.willChange = 'transform';
      span.style.pointerEvents = 'auto';

      const maxLeft = Math.max(0, window.innerWidth - fontSize);
      span.style.left = `${Math.random() * maxLeft}px`;

      span.onclick = () => {
        if (this.audioBite) {
          if (!this.audioBite.paused) {
            this.audioBite.pause();
            this.audioBite.currentTime = 0;
          }
          this.audioBite.play()?.catch(() => undefined);
        }
        span.remove();
        this.emojisActivos = this.emojisActivos.filter((e) => e.el !== span);
        if (this.lluviaFinalizada && this.emojisActivos.length === 0) {
          this.detenerLluvia();
        }
      };

      this.lluviaContainer.appendChild(span);
      this.emojisActivos.push({
        el: span,
        y: -fontSize,
        velocidad: 1 + Math.random() * 1,
      });

      this.emojisGenerados += 1;
      if (this.emojisGenerados >= MAX_EMOJIS_LLUVIA) {
        this.lluviaFinalizada = true;
        this.detenerSpawn();
      }
    };

    const animar = () => {
      if (!this.lluviaActiva) return;
      const alturaViewport = window.innerHeight;
      for (let i = this.emojisActivos.length - 1; i >= 0; i--) {
        const e = this.emojisActivos[i];
        e.y += e.velocidad;
        e.el.style.transform = `translate3d(0, ${e.y}px, 0)`;

        if (e.y > alturaViewport + 50) {
          e.el.remove();
          this.emojisActivos.splice(i, 1);
        }
      }
      if (this.lluviaFinalizada && this.emojisActivos.length === 0) {
        this.detenerLluvia();
        return;
      }
      this.animFrameId = requestAnimationFrame(animar);
    };

    this.spawnInterval = setInterval(crearEmoji, 1200);
    animar();
  }

  private detenerSpawn(): void {
    if (this.spawnInterval !== null) {
      clearInterval(this.spawnInterval);
      this.spawnInterval = null;
    }
  }

  detenerLluvia(): void {
    if (!this.lluviaActiva) return;
    this.detenerSpawn();
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.emojisActivos.forEach((e) => e.el.remove());
    this.emojisActivos = [];
    if (this.lluviaContainer) {
      this.lluviaContainer.remove();
      this.lluviaContainer = null;
    }
    this.lluviaActiva = false;
  }

  verificarLluvia(activar: boolean): void {
    if (activar) {
      if (!this.lluviaFinalizada) {
        this.iniciarLluvia();
      }
    } else {
      this.lluviaFinalizada = false;
      this.emojisGenerados = 0;
      this.detenerLluvia();
    }
  }
}
