# Angular 21 & Workspace Security Checklist (`Calculadora Nutricional`)

Use these targeted checks before selecting a security fix or defense-in-depth hardening.

## 1. Quick Workspace Scan Commands

Run from `/app/applet` using `run_command`:

```sh
# 1. Check DOM / Angular XSS bypass sinks
grep -rnE 'innerHTML|outerHTML|insertAdjacentHTML|document\.write|bypassSecurityTrust|eval\(|new Function' src

# 2. Check dynamic URLs, external links, scheme guards, and blocked iFrame dialogs
grep -rnE 'localStorage|sessionStorage|fetch\(|window\.(open|alert|confirm)|target="_blank"|javascript:|vbscript:|data:' src

# 3. Check potential prototype pollution or unsafe JSON deserialization
grep -rnE 'JSON\.parse|Object\.assign\(|__proto__|FORBIDDEN_KEYS' src/app

# 4. Check accidental API keys, tokens, or VITE_/NG_APP_ secret exposure
grep -rnE 'AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}|GEMINI_API_KEY|VITE_' src public
```

## 2. Verification Commands

```sh
# Angular compilation + ESLint (co-execute compile_applet and lint_applet tools)
npm run lint

# Full Vitest + node:test suites (verify validation & regression guards)
npm test -- --watch=false

# Modern Web Guidance static scan (ensures safe DOM/HTML patterns)
npx -y modern-web-guidance@latest legacy-scan src --json
```

## 3. Codebase-Specific Security Surfaces

| Surface | Primary Files | Concrete Risks & Guards to Verify |
| :--- | :--- | :--- |
| Deserialization (`localStorage`) | `src/app/services/nutrition-store.ts`, `src/app/services/foods-catalog.ts`, `src/app/services/emoji-catalog.ts` | Corrupt/tampered JSON (`datosComidas`, `vdr`, `distribucionVDR`, custom foods, `emojibase_es_18_0_0_local_v1`), non-finite/negative numbers, `MAX_ITEMS_POR_COMIDA` (`500`), `__proto__`/`constructor`/`prototype` pollution |
| Profiles & Cross-Profile Bounds | `src/app/services/nutrition-store.ts`, `src/app/utils/profile-logic.ts`, `src/app/components/profiles-panel/profiles-panel.ts`, `src/app/components/emoji-picker/emoji-picker.ts` | Reserved profile keys (`FORBIDDEN_KEYS` → `perfil_` prefix), physiological caps (`edad` 0–150, `peso`/`altura` 0–999), 7-digit ceiling (`MAX_NUTRIENTE_TOTAL = 9_999_999`) when sharing meals, safe `textContent`/`replaceChildren()` DOM updates |
| OpenWiki Markdown & Graph AST | `src/app/components/openwiki-modal/openwiki-markdown.ts`, `src/app/components/openwiki-modal/openwiki-inline-spans.ts`, `src/app/components/openwiki-modal/openwiki-modal.ts` | `isDangerousScheme` blocking `javascript:`, `data:`, `vbscript:`, safe Mermaid parsing, AST-only rendering without `innerHTML`, `rel="noopener noreferrer"` on external links, `/assets/data/openwiki-graph.json` ingestion |
| Catalog & Custom Food Ingestion | `src/app/data/foods.data.ts`, `src/app/components/custom-food-modal/custom-food-modal.ts` | Prototype-safe `Record` checks (`Object.hasOwn` / `FORBIDDEN_KEYS`), strict `normalizarAlimento` bounds, `MAX_PESO_ALIMENTO_G` (`1_000_000` g), length caps on custom names/categories |
| Clipboard, Output & Shell | `src/app/services/nutrition-store.ts` (`compartirResultados`), `src/index.html`, `src/app/components/donut-chart/donut-chart.ts` | Plain-text generation without HTML injection, HTTPS-only font/resource links, Chart.js Canvas2D safety, no `window.alert`/`confirm`/`open` or leaked raw errors |
| Dependency Supply Chain | `package.json` | Check `npm audit` only when `package-lock.json` is present; never modify `package.json` directly without `install_applet_package` |
