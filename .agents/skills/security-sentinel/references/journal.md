# Sentinel's Journal — Critical Security Learnings (`Calculadora Nutricional`)

> Only record codebase-specific vulnerability patterns, security invariants, or fixes with non-obvious constraints.

## 2026-12-02 - Built-in `securecoder-persona` Boundary
**Vulnerability:** Duplicating generic backend/auth rules or Vite-specific templates (`import.meta.env.VITE_*`, `pnpm`, `.jules/`) inside custom project skills creates conflicting guidance in Google AI Studio Build.
**Learning:** AI Studio Build already ships `securecoder-persona` natively for secrets, SQL/NoSQL/command injection, SSRF, path traversal, auth, and full `audit_and_poc.md` reviews. In this client-side Angular 21 app, actual risk concentrates in `localStorage` deserialization, `foods.json` / custom-food ingestion, Angular DOM sinks, and numeric/string bounds.
**Prevention:** Scope `security-sentinel` strictly to Angular 21 client/DOM/deserialization/input-hygiene surfaces, defer backend/auth/API-proxy rules to `securecoder-persona`, and skip cosmetic edits when no real risk exists.

## 2026-12-02 - `localStorage` Meal Deserialization & `Object.hasOwn` Lookup Invariant
**Vulnerability:** `NutritionStore.cargarDesdeStorage()` previously checked only `Array.isArray(...)` on persisted meal arrays, and `nutrients.data.ts` helpers used plain `obj[key]` indexing where keys like `"constructor"` or `"__proto__"` hit `Object.prototype`.
**Learning:** Because `calculadora_nutricional_state_v2` and `calculadora_nutricional_custom_foods_v1` hydrate reactive signals immediately on boot (`sincronizarAlimentosDesdeCatalogo`), malformed array items (`null`, missing `alimento`, non-finite weights) crash initialization, and unguarded JSON object keys can write/resolve prototype properties.
**Prevention:** Always validate persisted items through `sanitizarItemsComida` + `isPlainRecord`, reject `__proto__`/`constructor`/`prototype`, and use `Object.hasOwn` on lookup dictionaries.

