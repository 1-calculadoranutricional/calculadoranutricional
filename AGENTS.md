# AGENTS.md — Calculadora Nutricional

Angular 21 (Zoneless, Signals, `OnPush`, Tailwind CSS v4, Chart.js) nutrition calculator built in Google AI Studio Build.

## 1. Verification Commands
- **Build & Lint (AI Studio Build):** Co-execute `compile_applet` and `lint_applet` before finishing code changes (CLI equivalents: `npm run build`, `npm run lint`).
- **Unit Tests:** `npm test -- --watch=false` (Vitest + jsdom; baseline: 38 passing specs across 6 files).
- **Live Preview:** Run `restart_dev_server` after behavioral or UI runtime changes.

## 2. Workspace Skills (`/.agents/skills/`) — Read Before Acting
AI Studio Build preloads built-in system skills automatically, **not** custom skills under `/.agents/skills/`. Read the relevant `SKILL.md` with `view_file` **before** editing when a task matches:

- **Food & Nutrient Data → `/.agents/skills/food-composition-research/SKILL.md`**
  - *Trigger:* Adding, auditing, or editing foods/nutrients in `public/assets/data/foods.json`, USDA lookups, or 70-nutrient composition rules.
- **UI, HTML, CSS & Client UX → `/.agents/skills/modern-web-guidance/SKILL.md`**
  - *Trigger:* Modals (`<dialog>`), `popover`, `inert`, tables, dark mode (`light-dark()`), forms, accessibility, focus, animations, or client-side web APIs. Run its `npx -y modern-web-guidance@latest` check first.
- **Performance Optimization → `/.agents/skills/performance-bolt/SKILL.md`**
  - *Trigger:* Profiling, rendering/search/chart performance, memory overhead, or running a **Bolt** pass. Read `/.agents/skills/performance-bolt/references/journal.md` first.
- **Security & Data Integrity → `/.agents/skills/security-sentinel/SKILL.md`**
  - *Trigger:* Security hardening/audits, `localStorage` or JSON deserialization, DOM sinks, input bounds, or running a **Sentinel** pass. Read `/.agents/skills/security-sentinel/references/journal.md` first.
  - *Complementing Built-in `securecoder-persona`:* Defer secrets (`process.env`), `/api/*` proxies, DB queries, SSRF, path traversal, and auth to built-in `securecoder-persona`; apply `security-sentinel` for Angular 21 client, DOM, prototype-pollution, and `localStorage` surfaces.
- **OpenWiki Knowledge & Graph Sync → `/.agents/skills/openwiki-sync/SKILL.md`**
  - *Trigger:* Updating `openwiki/`, `.claims/`, `.page-manifest.json`, `.last-update.json`, or `public/assets/data/openwiki-graph.json` after major architecture, nutrition model, component, security, or test changes.

## 3. Non-Obvious Project Invariants
- **70 Nutrients Rule:** `src/app/data/nutrients.json` defines 69 editable food keys plus `solidos_totales` (`peso - agua`, auto-computed at runtime and **never** persisted in `public/assets/data/foods.json`).
- **Prototype & Storage Safety:** Always guard JSON and `localStorage` hydration (`calculadora_nutricional_state_v2`, `calculadora_nutricional_state_v1`, `calculadora_nutricional_custom_foods_v1`) with `Object.hasOwn`, schema/type checks, and blocked prototype keys (`__proto__`, `constructor`, `prototype`).
- **Tables vs. `hidden="until-found"`:** Never apply `hidden="until-found"` (`content-visibility: hidden`) to `<tr>` rows (keep `.hidden` on `<tr>`); use `hidden="until-found"` + `(beforematch)` only on block `<div>` containers.
- **Canvas2D & `light-dark()`:** `Chart.js` cannot parse raw `light-dark(...)` strings; resolve CSS color variables via a connected DOM probe cached per color scheme (`DonutChart`).
- **Drawer & Test Contracts:** `DrawerController` animates `#rightSidebar` and `.right-summary-row strong` with pure-GPU `translateX()` (never resize `width`), and `src/app/app.spec.ts` queries `#panel .btn-guardar-icono` / `#panel2 .btn-guardar-icono` synchronously on initial render.

## 4. Boundaries
- **Always:** Keep strict Angular 21 Zoneless patterns (Signals, `OnPush`, Reactive Forms, `@if`/`@for`, `class`/`style` bindings, `<mat-icon>`). Run tests and build/lint checks after code changes.
- **Ask First:** Adding npm dependencies, changing persisted `localStorage` schemas, or adding backend API routes/external integrations.
- **Never:** Import `zone.js`, `FormsModule`/`ngModel`, `@angular/animations`, `@HostBinding`/`@HostListener`, or `bypassSecurityTrust*`; create `.jules/` folders; or modify `package.json`/`tsconfig.json` unasked.

## 5. Skill Evolution & Refinement Protocol (`/.agents/skills/`)
Workspace skills are living engineering contracts—keep them aligned as the codebase evolves, **only** editing a skill when a durable, 100%-verified need arises (never for one-off preferences, activity logs, or checks already enforced by `ng lint`/TypeScript/tests):

- **Trigger Threshold (When to Update):**
  1. **Contract or Baseline Drift:** A source-of-truth rule referenced by a skill changes (`nutrients.json` keys, `localStorage` schemas, `DESIGN.md` tokens, `openwiki/` taxonomy/scripts, or `AGENTS.md` verification baselines).
  2. **Broken Tooling or Checklists:** A skill script (`fetch-usda-fdc.mjs`, `validate-food-entry.mjs`, `sync-and-verify-openwiki.mjs`) or audit checklist fails on edge cases, emits false positives, or misses a guard that allowed a real defect.
  3. **Durable Non-Obvious Learning:** A task uncovers a recurring bug pattern, performance trap, or codebase invariant that future sessions would repeat without explicit guidance.
  4. **Uncovered Recurring Workflow:** A substantial new capability (e.g., backend `/api/*`, new pipeline) enters the codebase with no existing skill coverage.
- **Surgical Placement (Minimum Token Bloat):**
  - **Project-Owned Skills (`food-composition-research`, `performance-bolt`, `security-sentinel`, `openwiki-sync`):** Record learned invariants, regressions, and provenance in `references/` (`journal.md`, checklists, `foods-provenance.md`). Edit `SKILL.md` or `scripts/*.mjs` only when triggers, workflows, boundaries, or automated checks change—and prune stale rules in the same edit so instructions stay concise and imperative.
  - **Upstream-Managed Wrappers (`modern-web-guidance`):** Keep project-specific browser/CSS policies in `AGENTS.md` (§3–§4); modify the wrapper only if its framework-adaptation rules conflict with this Angular/Vite setup.
  - **Registry Parity:** Whenever a skill is added, retired, or changes triggers, update `AGENTS.md` (§2) in the same turn.
- **Verification & Cascade Sync:** Validate any modified skill script directly, confirm YAML `name`/`description` trigger accuracy, run `npm test -- --watch=false` + `compile_applet` + `lint_applet`, and synchronize `openwiki/` via `openwiki-sync` (`--diff` → `--write` → `--check`).

<!-- OPENWIKI:START -->
## FASE 1: Protocolo de Contextualización Conceptual Obligatoria (OpenWiki-First)
Antes de inspeccionar código fuente en profundidad o utilizar herramientas de búsqueda de texto a ciegas, **DEBES** fundamentar tu comprensión conceptual de la arquitectura, reglas bioquímicas y contratos en la base documental de `openwiki/`:

1. **Enrutamiento Conceptual con `view_file`**:
   - Al inicio de cualquier tarea que involucre arquitectura, reactividad, modelos, UI o workflows, ejecuta `view_file` sobre `/openwiki/quickstart.md` o el índice del dominio correspondiente (`openwiki/`):
     - **Arquitectura (`openwiki/architecture/`)**:
       - `overview.md`: Topología de componentes, overlays apilados, `App`, `LeftSidebar`, `RightSidebar` y contratos de montaje en DOM.
       - `state-and-reactivity.md`: Signals núcleo (`NutritionStore`, `FoodsCatalog`, `UiOverlay`), caché por referencia `mealTotalsCache` y reactividad `OnPush`.
     - **Conceptos (`openwiki/concepts/`)**:
       - `nutrients-and-composition-model.md`: Taxonomía de 70 nutrientes (`nutrients.json`), derivación en runtime de `solidos_totales` y perfiles clínicos (`PERFILES_LIMITES`).
       - `food-catalog-and-custom-foods.md`: Catálogo `foods.json` (21 categorías), normalización segura y validación bioquímica por 100 g (`construirAlimentoPersonalizado`).
       - `conversions-and-vdr-evaluation.md`: Funciones puras de conversión métrica, densidad de agua, semáforos VDR/Límite y barras de macros.
       - `theming-and-chart-rendering.md`: Tokens `light-dark()`, sincronización `matchMedia` en `DonutChart` y caché DOM probe para Canvas2D.
     - **Flujos de Trabajo (`openwiki/workflows/`)**:
       - `meal-logging-and-manual-editor.md`: Registro de comidas, teclado virtual, autocalculado Atwater y `ManualEditor`.
       - `total-summary-and-sharing.md`: Consolidación en `TotalPage`, alternancia gráfico/tablas y formateador para portapapeles `compartirResultados`.
       - `vdr-and-distribution-settings.md`: Borrador local en `VdrPanel` (`#panel`), presets clínicos y validación al 100% en `DistributionPanel` (`#panel2`).
       - `mobile-drawers-and-overlays.md`: Drawer táctil GPU de 3 estados en `DrawerController`, `translateX()`, accesibilidad `inert` y `#overlay`.
     - **Operaciones (`openwiki/operations/`)**:
       - `build-lint-and-environment.md`: Compilación browser/SSR, ESLint y constraints del entorno AI Studio (puerto 3000, Vite).
       - `storage-persistence-and-migrations.md`: Esquema `localStorage` v2, migración segura de v1 y defensas contra contaminación de prototipos.
     - **Integraciones (`openwiki/integrations/`)**:
       - `security-and-sanitization.md`: Endurecimiento XSS, deserialización segura y guardas numéricas de 7 dígitos.
       - `agent-skills-and-tooling.md`: Workspace skills (`.agents/skills/`), visualizador force-directed `OpenwikiModal` y sincronización con script OKF v0.2.
     - **Pruebas (`openwiki/testing/`)**:
       - `unit-testing-and-contracts.md`: Suites Vitest + jsdom (`app.spec.ts`, `nutrients.data.spec.ts`, etc.) y contratos DOM síncronos.
2. **Lectura Focalizada y Extracción de Símbolos Ancla**:
   - Utiliza `view_file` para leer **ÚNICAMENTE** la subpágina identificada aplicable a la tarea para no saturar tu ventana de contexto.
   - **Extrae Símbolos Ancla**: Identifica los archivos y funciones en el bloque YAML `sources:` (ej. `nutrition.utils.ts`, `nutrition-store.ts`, `foods.data.ts`, `vdr-panel.ts`). Esos símbolos son tus puntos de entrada exactos para inspeccionar e implementar.
3. **Invariante de Sincronización**:
   - No saltes directamente a lecturas masivas de código sin contextualización previa.
   - Tras cambios de arquitectura, modelos, componentes o tests, ejecuta `/.agents/skills/openwiki-sync/SKILL.md` mediante `node .agents/skills/openwiki-sync/scripts/sync-and-verify-openwiki.mjs --write` seguido de `--check`.
<!-- OPENWIKI:END -->
