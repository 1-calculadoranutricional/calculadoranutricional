---
type: "Integration"
title: "Ecosistema de skills para agentes y mantenimiento OpenWiki"
description: "Guía de las workspace skills en .agents/skills/, reglas de AGENTS.md y flujo determinista de openwiki-sync en Google AI Studio."
language: "es"
tags: ["agent-skills", "openwiki-sync", "food-research", "performance-bolt", "security-sentinel"]
updated: "2026-12-04"
related: ["security-and-sanitization.md", "../operations/build-lint-and-environment.md", "../quickstart.md"]
sources:
  - id: "openwiki-source-d9c0b0574865431c33fa89ab"
    resource: "repo://.agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs"
  - id: "openwiki-source-3e61945201989b8e96ffaa17"
    resource: "repo://.agents/skills/openwiki-sync/SKILL.md"
  - id: "openwiki-source-8037e2358a2c4f9b2c722a11"
    resource: "repo://AGENTS.md"
  - id: "openwiki-source-530d2ca94136e1189731dc28"
    resource: "repo://src/app/components/openwiki-modal/openwiki-graph-fit.ts"
  - id: "openwiki-source-3503f53380e0b3f2862c0766"
    resource: "repo://src/app/components/openwiki-modal/openwiki-inline-spans.ts"
  - id: "openwiki-source-3527f9d45749368ad36df3c9"
    resource: "repo://src/app/components/openwiki-modal/openwiki-markdown.ts"
  - id: "openwiki-source-a40d3f14098bbfd794fb578b"
    resource: "repo://src/app/components/openwiki-modal/openwiki-modal.ts"
generated:
  by: "openwiki/ai-studio-sync"
  at: "2026-12-05T04:58:27.462Z"
verified:
  - by: "openwiki/ai-studio-sync"
    at: "2026-12-05T04:58:27.462Z"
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

### Protocolo de evolución condicional (`AGENTS.md` §5)

Para mantener al día las workspace skills, [`AGENTS.md`](../../AGENTS.md) y [`DESIGN.md`](../../DESIGN.md) sin inflar tokens ni introducir ruido innecesario, `AGENTS.md` aplica una compuerta estrictamente condicional (**se omite cualquier edición si las reglas vigentes ya cubren el cambio**):

- **Umbral de disparo (100% necesario):** Solo se actualiza un contrato ante deriva verificada de hechos o baselines (`nutrients.json`, `localStorage`, comandos, pruebas o disparadores de skills), cambios reales de tokens/capas/componentes en `src/styles.css` o plantillas (`DESIGN.md`), fallos o falsos positivos en herramientas/checklists, o nuevos invariantes/flujos recurrentes sin cobertura.
- **Ubicación quirúrgica y economía de tokens:** En skills propias (`food-composition-research`, `performance-bolt`, `security-sentinel`, `openwiki-sync`), los hallazgos durables pasan primero a `references/` (`journal.md`, checklists, `foods-provenance.md`), reservando `SKILL.md` y `scripts/*.mjs` para disparadores o validaciones (podando reglas obsoletas). Los wrappers externos (`modern-web-guidance`) delegan políticas locales a `AGENTS.md` §3–§4, y tanto `AGENTS.md` como `DESIGN.md` mantienen únicamente reglas esenciales coherentes con el código fuente.
- **Compuerta de verificación y cascada:** Toda actualización exige validar scripts modificados, ejecutar `npx --yes tsx --test tests/*.test.ts`, `npm test -- --watch=false`, `compile_applet`, `lint_applet` y resincronizar `openwiki/` con `openwiki-sync`.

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
- **Grafo force-directed en vivo, centrado exacto y pantalla completa:** Posiciona el núcleo central (`quickstart` / `index`) con radio mayor (`22 px`) y masa ponderada (`getSimulationNodeMass`), agrupa los 6 dominios en sectores radiales con física `requestAnimationFrame` en vivo (`5600` de repulsión y distancias mínimas ampliadas), aristas curvas Bezier con partículas direccionales, halos luminosos por tipo, arrastre individual de nodos y retención temporal tras soltar (`releaseHoldNodeId` durante 36 frames + gravedad activa `simGravityX` / `simGravityY`) para que los nodos conectados acompañen suavemente el movimiento del núcleo en lugar de quedar congelados. [`openwiki-graph-fit.ts`](../../src/app/components/openwiki-modal/openwiki-graph-fit.ts) (`computeGraphFitView`) calcula el zoom mínimo (`0.22`–`3.5`) y desplazamiento desde la caja delimitadora real de los nodos para que el botón `center_focus_strong` (`resetearVista`) centre el grafo completo incluso en móvil o tras mover el núcleo, y `toggleGraphFullscreen` activa el modo pantalla completa (`.is-graph-fullscreen` + API nativa `requestFullscreen` cuando está disponible, con salida prioritaria mediante `Escape` en `UiOverlay`). Incluye `viewBox` dinámico mediante `ResizeObserver`, etiquetas contextuales sin solapamientos y zoom/paneo táctil multi-touch o por rueda.
- **Carrusel horizontal de dominios y lista de páginas sin solapamientos:** Los filtros de dominio (`Todos`, `Arquitectura`, `Concepto`, etc.) se mantienen en una única fila desplazable (`.ow-domain-carousel`) con botones `.ow-carousel-prev` / `.ow-carousel-next` (`scrollDomainCarousel`), soporte de rueda (`onDomainCarouselWheel`) y centrado automático (`scrollIntoView`). Debajo, cada fila `.ow-page-item` conserva `flex: 0 0 auto` y altura automática para que títulos largos con salto de línea no solapen los metadatos (`Dominio · N claims`).
- **Lector AST sin `innerHTML`, scroll limpio al inicio y tablas responsivas:** [`openwiki-markdown.ts`](../../src/app/components/openwiki-modal/openwiki-markdown.ts) y [`OpenwikiInlineSpans`](../../src/app/components/openwiki-modal/openwiki-inline-spans.ts) parsean encabezados con anclas, tablas (preservando barras escapadas `\|` en `parseTableCells`), código, bloques Mermaid interactivos y navegación interna `.md` bloqueando esquemas inseguros (`javascript:`, `data:`, `vbscript:`). Un `afterRenderEffect` dedicado (combinado con `overflow-anchor: none` en `.ow-reader-pane`) reinicia el scroll lector a `0` tras el renderizado y al activarse la pestaña móvil `Documento`, preservando saltos `#ancla`. Además, `tableHeaderLabel` expone `data-label` por celda sobre contenedores `.ow-table-wrap` con `@container (width < 500px)` en [`src/styles.css`](../../src/styles.css) para transformar tablas anchas en tarjetas apiladas legibles en móvil.
- **Diseño adaptable:** Tres columnas en escritorio (`>= 1100 px`) y selector segmentado (`Grafo` | `Documento` | `Páginas`) en tablet/móvil (`< 1100 px`) reutilizando la paleta `light-dark()` de [`src/styles.css`](../../src/styles.css).

## Enlaces relacionados

- Revisa las exclusiones y scripts en [Compilación y entorno](../operations/build-lint-and-environment.md).
- Consulta las protecciones contra XSS en [Seguridad y sanitización](security-and-sanitization.md).
- Consulta las garantías de validación automatizada en [Pruebas unitarias y contratos DOM](../testing/unit-testing-and-contracts.md).
