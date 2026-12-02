# Security Summary

**Reviewed Files**: 31
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Local Storage Deserialization | `src/app/services/nutrition-store.ts` | 183 | Saved meal lists (`datosComidas`) loaded from `localStorage` were accepted with only an array check, without verifying item objects, numeric weight/nutrient bounds, or plain-object structure. | Medium | Fixed | Added `sanitizarItemsComida` and `isPlainRecord` checks so malformed entries, negative/infinite numbers, and non-object payloads are discarded safely on load. |
| Prototype-Key Resolution & Pollution | `src/app/data/nutrients.data.ts`, `src/app/data/foods.data.ts`, `src/app/services/nutrition-store.ts` | 269, 57, 250 | Nutrient ID/name lookups and `composicion` / VDR map assignments could match inherited `Object.prototype` properties (`constructor`, `toString`) or accept `__proto__`/`prototype` keys from parsed JSON. | Medium | Fixed | Enforced `Object.hasOwn` on nutrient map lookups and skipped `__proto__`, `constructor`, and `prototype` keys across `normalizarAlimento`, `construirAlimentoPersonalizado`, and storage sanitizers. |
| Input Length Boundaries | `src/app/data/foods.data.ts` | 48, 134 | Custom food builders and JSON normalizers did not enforce a programmatic character limit if client-side HTML `maxlength` was bypassed. | Low | Fixed | Added `MAX_FOOD_STRING_LENGTH` (120 chars) validation and truncation in `construirAlimentoPersonalizado` and `normalizarAlimento`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Template XSS & HTML Rendering | `src/app/components/**` | All user-supplied food names, custom items, alerts, and toasts render via Angular `{{ interpolation }}` and safe attribute bindings; zero `innerHTML`, `document.write`, `eval`, or `bypassSecurityTrust*` calls exist. |
| Secrets & API Boundaries | `src/**`, `public/**` | No hardcoded credentials, API keys, or private environment variables exist in client code or static assets. |
| External Assets & Storage Errors | `src/index.html`, `src/app/services/foods-catalog.ts` | External stylesheets use HTTPS and browser storage/fetch errors fail securely with plain user-friendly messages without exposing stack traces. |

## PoC Verification

### Poisoned `localStorage` Meal State & Prototype Key Injection

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Local Deserialization & Prototype-Key Handling |
| Impact | Medium |
| Affected File | `src/app/services/nutrition-store.ts:183`, `src/app/data/foods.data.ts:57` |
| Test Scenario | Injecting `{"vdr":{"__proto__":999,"Energía":2000},"datosComidas":{"Desayuno":[null,{"peso":-10,"alimento":{"nombre":"Bad","composicion":{"Energía":10}}},{"peso":100,"alimento":{"nombre":"Valid","composicion":{"__proto__":50,"Energía":120}}}]}}` into `localStorage` before initializing `NutritionStore`. |

#### How It Was Fixed
Added strict structural validation (`isPlainRecord`, `sanitizarItemsComida`), forbidden-key filtering (`__proto__`, `constructor`, `prototype`), numeric range checks, and `Object.hasOwn` lookups when restoring saved state and normalizing food records.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Poisoned JSON string arrives in `cargarDesdeStorage()` (`nutrition-store.ts:187`) | Parsed safely as `unknown` and checked with `isPlainRecord` |
| 2 | `vdr` passes through `sanitizarMapaNumerico()`, and `datosComidas.Desayuno` passes through `sanitizarItemsComida()` (`nutrition-store.ts:227`) | `null` entry and negative-weight entry (`peso: -10`) are skipped; `__proto__` keys are ignored in both `vdr` and `composicion` |
| 3 | Final `datosComidas()['Desayuno']` state is initialized | **Handled Safely** — only `"Valid"` (`peso: 100`, `Energía: 120`) remains, with zero app crash and zero `Object.prototype` mutation |

#### Conclusion
**Fix Verified** - Corrupted or tampered `localStorage` entries and prototype-pollution keys are filtered out cleanly before entering reactive store state or nutrition calculations.
