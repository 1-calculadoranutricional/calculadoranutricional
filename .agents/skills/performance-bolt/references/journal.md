# Bolt's Journal — Critical Learnings (`Calculadora Nutricional`)

> Only record surprising, codebase-specific bottlenecks, failed optimizations, or architectural invariants.

## 2026-12-02 - Never apply `hidden="until-found"` (`content-visibility: hidden`) to `<tr>` elements
**Learning:** Applying `hidden="until-found"` to collapsed `<tr>` rows in `NutrientTable`, `VdrPanel`, `ManualEditor`, and `CustomFoodModal` leaves table rows (such as nutrient descriptions) visibly rendered on screen because CSS `content-visibility: hidden` does not apply containment/hiding to internal table boxes (`display: table-row`).
**Action:** Use `hidden="until-found"` + `(beforematch)` on block containers (`<div>` card bodies and saved-item wrappers), and keep `.hidden` (`display: none !important`) on `<tr>` rows inside tables.

## 2026-12-02 - Resolve `light-dark()` CSS tokens before passing them to Chart.js Canvas2D
**Learning:** When CSS custom properties use `light-dark(#light, #dark)`, `getComputedStyle(document.documentElement).getPropertyValue('--blue')` returns the literal `'light-dark(...)'` expression, which Chart.js / Canvas2D cannot parse—causing chart slices to lose their colors.
**Action:** Resolve custom properties once per color-scheme change via a lightweight connected DOM `color` probe (`getComputedStyle(probe).color`) with explicit hex fallbacks, and cache the resolved colors by `'light' | 'dark'` scheme in `DonutChart`.

## 2026-12-02 - Synchronous panel DOM & Right-Drawer GPU Transform Invariants
**Learning:** `src/app/app.spec.ts` asserts right-drawer resizing uses zero `width` changes (`rightSidebar.style.width === ''`) with 2-stage pure-GPU `translateX()` transforms on `#rightSidebar` and `.right-summary-row strong`, and synchronously queries `#panel .btn-guardar-icono` and `#panel2 .btn-guardar-icono` right after `fixture.detectChanges()`.
**Action:** Never animate drawer `width` or wrap `#panel` / `#panel2` in asynchronous `@defer` boundaries unless tests and focus restoration contracts are explicitly updated alongside them.
