# Angular 21 & Workspace Profiling Checklist

Use these targeted checks inside this workspace before selecting an optimization.

## 1. Quick Hotspot Scan Commands

Run from `/app/applet` using `run_command`:

```sh
# 1. Check @for loops still tracking $index instead of stable unique keys
grep -rnE '@for\s*\(.*track\s+\$index' src/app

# 2. Check potential forced synchronous reflow reads in components/services
grep -rnE 'offset(Top|Left|Width|Height)|getBoundingClientRect|scrollHeight|clientHeight' src/app

# 3. Check heavy JSON serialization, deep clones, or non-indexed array scans
grep -rnE 'JSON\.(stringify|parse)|\.sort\(|\.filter\(.*\.find\(' src/app

# 4. Check event listeners that may benefit from { passive: true } or rAF coalescing
grep -rnE 'addEventListener\(.(touch|scroll|wheel|pointer)' src/app
```

## 2. Bundle & Production Verification

```sh
# Production build with size budgets (configured in angular.json: 1MB warn / 2MB error)
npm run build

# Full Vitest suite (38 tests across 6 spec files) + pure node:test suites
npm test -- --watch=false
npx --yes tsx --test tests/*.test.ts

# Angular ESLint validation
npm run lint
```

## 3. High-Yield Areas Specific to `Calculadora Nutricional`

| Area | Primary Files | What to Inspect |
| :--- | :--- | :--- |
| Food search & index | `src/app/services/foods-catalog.ts`, `src/app/components/meal-page/meal-page.ts` | Pre-normalized search fields (`normalizarTextoBusqueda`) vs per-keystroke normalization; `poolSugerencias` sorting/filtering |
| Nutrition calculations | `src/app/services/nutrition-store.ts`, `src/app/utils/nutrition.utils.ts` | `mealTotalsCache` array-reference memoization, memoized meal/total `computed()` totals, avoiding unnecessary recalculation when only one meal changed |
| Large 70-nutrient tables | `src/app/components/nutrient-table/nutrient-table.ts`, `manual-editor.ts`, `vdr-panel.ts`, `custom-food-modal.ts` | Stable `@for` `track` keys, avoiding full `NUTRIENTES` tree rebuilds on single-cell edits, `content-visibility: auto` on card blocks |
| Chart & GPU drawers | `src/app/components/donut-chart/donut-chart.ts`, `src/app/services/drawer-controller.ts` | Chart.js in-place `.update()`, theme-color caching, rAF batching on touch drag, `prefers-reduced-motion` fast paths |
| OpenWiki SVG graph & AST reader | `src/app/components/openwiki-modal/openwiki-modal.ts`, `openwiki-graph-fit.ts`, `openwiki-markdown.ts` | Lazy `openwiki-graph.json` load, `rAF` Coulomb+spring loop & Bezier edge particles, `ResizeObserver`, stable `@for` `track` expressions (no `NG0956` re-creation) |
| Emoji catalog, picker & rain | `src/app/services/emoji-catalog.ts`, `src/app/components/emoji-picker/emoji-picker.ts`, `src/app/services/emoji-rain.ts` | Lazy Emojibase fetch/cache (`emojibase_es_18_0_0_local_v1`), horizontal row rendering, strict `MAX_EMOJIS_LLUVIA = 20` DOM particle cap |
| CSS & Paint | `src/styles.css` | Avoiding expensive box-shadows/filters inside scrolling containers, `contain: layout style paint` on off-canvas drawers, `@container` OpenWiki tables |
