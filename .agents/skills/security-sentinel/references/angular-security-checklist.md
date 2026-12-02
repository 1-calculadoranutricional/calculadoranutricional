# Angular 21 & Workspace Security Checklist (`Calculadora Nutricional`)

Use these targeted checks before selecting a security fix or defense-in-depth hardening.

## 1. Quick Workspace Scan Commands

Run from `/app/applet` using `run_command`:

```sh
# 1. Check DOM / Angular XSS bypass sinks
grep -rnE 'innerHTML|outerHTML|insertAdjacentHTML|document\.write|bypassSecurityTrust|eval\(|new Function' src

# 2. Check dynamic URLs, external links, and fetch/storage calls
grep -rnE 'localStorage|sessionStorage|fetch\(|window\.open|target="_blank"|javascript:' src

# 3. Check potential prototype pollution or unsafe JSON deserialization
grep -rnE 'JSON\.parse|Object\.assign\(' src/app

# 4. Check accidental API keys, tokens, or VITE_/NG_APP_ secret exposure
grep -rnE 'AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}|GEMINI_API_KEY|VITE_' src public
```

## 2. Verification Commands

```sh
# Angular compilation + ESLint (co-execute compile_applet and lint_applet tools)
npm run lint

# Full Vitest suite (verifies validation & regression guards)
npm test -- --watch=false

# Modern Web Guidance static scan (ensures safe DOM/HTML patterns)
npx -y modern-web-guidance@latest legacy-scan src --json
```

## 3. Codebase-Specific Security Surfaces

| Surface | Primary Files | Concrete Risks & Guards to Verify |
| :--- | :--- | :--- |
| Deserialization (`localStorage`) | `src/app/services/nutrition-store.ts`, `src/app/services/foods-catalog.ts` | Corrupt/tampered JSON (`datosComidas`, `vdr`, `distribucionVDR`, custom foods), non-finite numbers, negative weights, `__proto__`/`constructor`/`prototype` property pollution |
| Catalog & Custom Food Ingestion | `src/app/data/foods.data.ts`, `src/app/components/custom-food-modal/custom-food-modal.ts` | Prototype-safe `Record` creation (`Object.create(null)` or forbidden-key checks), strict `normalizarAlimento` bounds, length caps on custom names/categories |
| Clipboard & Output Text | `src/app/services/nutrition-store.ts` (`compartirResultados`) | Plain-text generation without HTML injection, guarded clipboard API usage in browser/SSR |
| Shell & External Resources | `src/index.html`, `src/app/components/donut-chart/donut-chart.ts` | HTTPS-only font/resource links, `textContent` / Chart.js Canvas2D safety, no leaked raw errors to UI toasts |
| Dependency Supply Chain | `package.json` | Check `npm audit` only when `package-lock.json` is present; never modify `package.json` directly without `install_applet_package` |
