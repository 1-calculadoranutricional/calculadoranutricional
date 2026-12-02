# AGENTS.md — Calculadora Nutricional

Angular 21 (Zoneless, Signals, `OnPush`, Tailwind CSS v4, Chart.js) nutrition calculator built in Google AI Studio Build.

## 1. Verification Commands
- **Build & Lint (AI Studio Build):** Co-execute `compile_applet` and `lint_applet` before finishing code changes (CLI equivalents: `npm run build`, `npm run lint`).
- **Unit Tests:** `npm test -- --watch=false` (Vitest + jsdom; baseline: 26 passing specs).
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
