---
type: "Integration"
title: "Ecosistema de skills para agentes y mantenimiento OpenWiki"
description: "Guía de las workspace skills en .agents/skills/, reglas de AGENTS.md y flujo determinista de openwiki-sync en Google AI Studio."
language: "es"
tags: ["agent-skills", "openwiki-sync", "food-research", "performance-bolt", "security-sentinel"]
updated: "2026-12-02"
related: ["security-and-sanitization.md", "../operations/build-lint-and-environment.md", "../quickstart.md"]
sources:
  - id: "openwiki-source-d9c0b0574865431c33fa89ab"
    resource: "repo://.agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs"
  - id: "openwiki-source-3e61945201989b8e96ffaa17"
    resource: "repo://.agents/skills/openwiki-sync/SKILL.md"
  - id: "openwiki-source-8037e2358a2c4f9b2c722a11"
    resource: "repo://AGENTS.md"
  - id: "openwiki-source-3503f53380e0b3f2862c0766"
    resource: "repo://src/app/components/openwiki-modal/openwiki-inline-spans.ts"
  - id: "openwiki-source-3527f9d45749368ad36df3c9"
    resource: "repo://src/app/components/openwiki-modal/openwiki-markdown.ts"
  - id: "openwiki-source-a40d3f14098bbfd794fb578b"
    resource: "repo://src/app/components/openwiki-modal/openwiki-modal.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-03T21:10:53.478Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-03T21:10:53.478Z"
---

# Ecosistema de skills para agentes y mantenimiento OpenWiki

El repositorio integra un conjunto modular de **Workspace Skills** bajo [`.agents/skills/`](../../.agents/skills/openwiki-sync/SKILL.md) coordinadas desde [`AGENTS.md`](../../AGENTS.md) para que cualquier cambio futuro en código, composición de alimentos, rendimiento, seguridad o documentación siga las invariantes exactas del proyecto.

## Inventario de skills registradas en `AGENTS.md`

| Skill | Ruta | Cuándo activarla |
| --- | --- | --- |
| `food-composition-research` | `.agents/skills/food-composition-research/SKILL.md` | Al añadir o auditar alimentos en `foods.json`, consultar USDA FDC o validar 69 claves |
| `modern-web-guidance` | `.agents/skills/modern-web-guidance/SKILL.md` | Antes de modificar modales `<dialog>`, `popover`, `inert`, `light-dark()`, foco o accesibilidad |
| `performance-bolt` | `.agents/skills/performance-bolt/SKILL.md` | Pases de optimización de renderizado, búsqueda, `DonutChart` o `DrawerController` |
| `security-sentinel` | `.agents/skills/security-sentinel/SKILL.md` | Auditorías de `localStorage`, prototipos, límites numéricos y XSS en Angular cliente |
| `openwiki-sync` | `.agents/skills/openwiki-sync/SKILL.md` | Sincronización incremental de `openwiki/`, `.claims/`, manifiestos y `openwiki-graph.json` |

## Pipeline de sincronización OpenWiki sin CLI externa (`openwiki-sync`)

Dado que el desarrollo se realiza directamente en **Google AI Studio** sin instalar la CLI externa de OpenWiki, [`sync-and-verify-openwiki.mjs`](../../.agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs) implementa localmente con módulos nativos de Node.js todo el ciclo OKF v0.2:

```mermaid
flowchart LR
  Diff["--diff Detectar deriva"] --> Edit["Editar paginas .md y .claims/*.json"]
  Edit --> Write["--write Resolver hashes y grafos"]
  Write --> Graph["public/assets/data/openwiki-graph.json"]
  Write --> Check["--check Gate de verificacion"]
```

1. **`--diff`:** Compara `sourceFingerprint` (excluyendo `.openwikiignore`), hashes de Markdown y estado de todas las citas `repo://<archivo>#L<inicio>-L<fin>`.
2. **`--write`:**
   - Resuelve y relocaliza líneas fuente mediante el formato `repo-lines-v1:<sha256>:<base64url>` con 3 líneas de contexto exterior (o `repo-file-v1:sha256:...` para archivos completos).
   - Proyecta automáticamente `sources:`, `generated:` (conservando `generated.at` si el cuerpo no cambió) y `verified:` en el frontmatter de cada página.
   - Regenera índices deterministas (`index.md` con `Archivos` / `Directorios`, y `okf_version: "0.2"` exclusivamente en la raíz `openwiki/index.md`).
   - Actualiza `.page-manifest.json`, `.last-update.json` (`status: "complete"`, sin inventar `gitHead` cuando no hay `.git`) y exporta `public/assets/data/openwiki-graph.json`.
3. **`--check`:** Valida en modo solo lectura enlaces relativos, anclas Unicode, diagramas Mermaid seguros y correspondencia exacta entre SHA-256 de páginas y sidecars.

## Visualizador integrado en el panel lateral izquierdo (`OpenwikiModal`)

Desde la sección **Documentación → Mapa OpenWiki** de [`LeftSidebar`](../../src/app/components/left-sidebar/left-sidebar.ts), el usuario abre [`OpenwikiModal`](../../src/app/components/openwiki-modal/openwiki-modal.ts) (`#openwiki`):

- **Carga perezosa de datos:** Descarga `/assets/data/openwiki-graph.json` únicamente al abrir el panel por primera vez.
- **Grafo force-directed en vivo y etiquetas contextuales:** Posiciona el núcleo central (`quickstart` / `index`) con radio mayor (`22 px`) respecto al resto de nodos y agrupa los 6 dominios en sectores radiales con física `requestAnimationFrame` en vivo, mayor separación entre nodos (`5600` de repulsión y distancias mínimas ampliadas), aristas curvas Bezier con partículas direccionales, halos luminosos por tipo, arrastre individual de nodos, `viewBox` dinámico mediante `ResizeObserver`, etiquetas contextuales con detección de colisiones para evitar solapamientos en móvil y escritorio, zoom/paneo táctil multi-touch (pinch-to-zoom focal) o por rueda, y filtrado por búsqueda/dominio.
- **Lista de páginas sin solapamientos:** Cada fila `.ow-page-item` mantiene `flex: 0 0 auto` y altura automática para que títulos largos con salto de línea expandan su tarjeta sin colapsar los metadatos (`Dominio · N claims`) sobre el elemento siguiente.
- **Lector AST sin `innerHTML`:** [`openwiki-markdown.ts`](../../src/app/components/openwiki-modal/openwiki-markdown.ts) y [`OpenwikiInlineSpans`](../../src/app/components/openwiki-modal/openwiki-inline-spans.ts) renderizan encabezados con anclas, tablas, código, bloques Mermaid interactivos y navegación interna `.md` bloqueando esquemas inseguros (`javascript:`, `data:`, `vbscript:`).
- **Diseño adaptable:** Tres columnas en escritorio (`>= 1100 px`) y selector segmentado (`Grafo` | `Documento` | `Páginas`) en tablet/móvil (`< 1100 px`) reutilizando la paleta `light-dark()` de [`src/styles.css`](../../src/styles.css).

## Enlaces relacionados

- Revisa las exclusiones y scripts en [Compilación y entorno](../operations/build-lint-and-environment.md).
- Consulta las protecciones contra XSS en [Seguridad y sanitización](security-and-sanitization.md).
- Consulta las garantías de validación automatizada en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
