import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EmojiCatalog } from './emoji-catalog';
import { EmojiRain, MAX_EMOJIS_LLUVIA } from './emoji-rain';

describe('EmojiRain', () => {
  let rain: EmojiRain;
  let originalRaf: typeof window.requestAnimationFrame;
  let originalCancelRaf: typeof window.cancelAnimationFrame;

  beforeEach(() => {
    vi.useFakeTimers();
    originalRaf = window.requestAnimationFrame;
    originalCancelRaf = window.cancelAnimationFrame;
    window.requestAnimationFrame = (cb) =>
      setTimeout(() => cb(performance.now()), 16) as unknown as number;
    window.cancelAnimationFrame = (id) => clearTimeout(id);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: EmojiCatalog,
          useValue: {
            ensureLoaded: () => Promise.resolve(),
            getFoodEmojis: () => ['🍎', '🥑', '🥚'],
          },
        },
      ],
    });
    rain = TestBed.inject(EmojiRain);
  });

  afterEach(() => {
    rain.detenerLluvia();
    document.getElementById('lluvia-emojis')?.remove();
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
    vi.useRealTimers();
  });

  it('spawns at most 20 food emojis, deactivates once all fall, and stays inactive until reset', async () => {
    expect(MAX_EMOJIS_LLUVIA).toBe(20);

    rain.verificarLluvia(true);
    await Promise.resolve();

    const container = document.getElementById('lluvia-emojis');
    expect(container).toBeTruthy();

    let totalSpawned = 0;
    const seen = new Set<Element>();
    const collectSeen = () => {
      const spans = container?.querySelectorAll('span') ?? [];
      for (const s of spans) {
        if (!seen.has(s)) {
          seen.add(s);
          totalSpawned += 1;
        }
      }
    };

    // Advance enough time for 25 spawn intervals (30s)
    for (let i = 0; i < 25; i++) {
      vi.advanceTimersByTime(1200);
      collectSeen();
    }

    expect(totalSpawned).toBe(20);

    // Advance animation frames until all 20 emojis fall past viewport and container self-removes
    for (let i = 0; i < 1500 && document.getElementById('lluvia-emojis'); i++) {
      vi.advanceTimersByTime(16);
    }

    expect(document.getElementById('lluvia-emojis')).toBeNull();

    // Calling verificarLluvia(true) again without resetting does not restart rain
    rain.verificarLluvia(true);
    await Promise.resolve();
    expect(document.getElementById('lluvia-emojis')).toBeNull();

    // Resetting with verificarLluvia(false) allows a new 20-emoji rain later
    rain.verificarLluvia(false);
    rain.verificarLluvia(true);
    await Promise.resolve();
    expect(document.getElementById('lluvia-emojis')).toBeTruthy();
  });

  it('deactivates immediately when the 20th emoji is clicked and no active emojis remain', async () => {
    rain.verificarLluvia(true);
    await Promise.resolve();

    const container = document.getElementById('lluvia-emojis');
    expect(container).toBeTruthy();

    for (let i = 0; i < 20; i++) {
      vi.advanceTimersByTime(1200);
      const spans = Array.from(container?.querySelectorAll('span') ?? []);
      for (const span of spans) {
        span.click();
      }
    }

    expect(document.getElementById('lluvia-emojis')).toBeNull();
  });
});
