---
name: food-composition-research
description: Exhaustive, evidence-based food composition research and validation workflow for populating public/assets/data/foods.json across all 70 project nutrients (69 food keys + auto-computed solidos_totales) per 100 g edible portion. Use when asked to research, complete, verify, or add nutritional profiles for foods (e.g., huevo entero crudo, manzana, papa) using the food skill or official databases.
metadata:
  author: calculadora-nutricional
  version: "2.0"
  domain: nutrition-food-composition
---

# Food Composition Research Skill (100 g Edible Portion)

Use this skill whenever populating, completing, or auditing food entries in `public/assets/data/foods.json` against the **70 nutrients** (`69` editable food keys + auto-computed `solidos_totales`) defined in `src/app/data/nutrients.json`—comprising the **58 original nutrients** (`Peso Total`, `Macronutrientes`, `Micronutrientes`) and the **12 `Nutrientes no esenciales`** (`grasas_saturadas`, `grasas_trans`, `colesterol`, `grasas_monoinsaturadas`, `grasas_poliinsaturadas`, `azucares_totales`, `azucares_anadidos`, `fructosa`, `alcohol`, `cafeina`, `purinas`, `oxalatos`)—and the category tree in `CATEGORIAS` / `CATEGORIAS_ESTRUCTURA` (`src/app/data/nutrients.data.ts`).

## Core Rules (Non-Negotiable)

1. **Zero Fabrication Policy:** Never guess, interpolate casually, or invent numbers.
   - **True `0`:** Write `0` ONLY when biochemical absence is established (`fibra_total: 0` in meat, eggs, or oils; `vitamina_b12: 0` in unfortified plant foods; `colesterol: 0` in pure unfortified plant foods; `alcohol: 0` in unfermented whole foods; `cafeina: 0` in non-caffeine whole foods like eggs, meats, plain cereals, fruits, and legumes other than cacao/tea/coffee/mate/guarana) OR validated across official datasets.
   - **Suspicious `0` Tie-Breaker (Foundation vs. SR Legacy):** USDA Foundation Foods sometimes reports `0` when an individual lab assay fell below LOQ or was incomplete (e.g. `cobre`/`manganeso`/`niacina` in egg `748967`, or `vitamina_b7` in raw white rice `2512381`). NEVER accept `0` from Foundation Foods blindly if SR Legacy or Tier 2 reports a positive measurement—cross-check before writing `0`.
   - **Unmeasured / Missing:** If no reliable analytical source measures a nutrient directly for that exact whole food (e.g., `molibdeno` untracked, `l_carnitina` only measured in separated fractions, `purinas` or `oxalatos` unassayed, or `azucares_anadidos` absent in unverified multi-ingredient items), **omit the key** from `composicion`.
2. **Exact Food State, Salt & Edible Portion (`100 g`):** Match raw vs. cooked state strictly (`huevo entero crudo` ≠ `huevo cocido`; `arroz blanco cocido` ≠ `arroz crudo`). Boiling/soaking alters water-soluble compounds (`potasio`, `cloruro`, `vitamina_c`, `purinas`, soluble `oxalatos`), so never copy raw oxalate or purine values into cooked/boiled entries. For cooked/boiled/roasted staples (`pollo_cocido`, `arroz_blanco_cocido`, `papa_hervida`), anchor to **"sin sal agregada / sin grasa agregada"** across BOTH Tier 1 and Tier 2 so `sodio`, `cloruro`, and lipid fractions are never distorted.
3. **No Blind Multi-Database Averaging:** Do **not** average numbers across USDA, Frida, CoFID, and NEVO. Different tables use different moisture baselines, nitrogen conversion factors, carbohydrate definitions (total vs. available), and vitamin metrics (`RAE` vs. `RE`). Always anchor to **one primary Tier 1 profile** (`USDA`), use Tier 2/3 strictly to fill unmeasured gaps after verifying moisture/protein alignment (`±5%`), and use other databases as **cross-checks to catch errors** (portion scaling, LOQ zeros).
4. **Macro, Sub-Fraction & Non-Essential Consistency (No Double-Counting):**
   - `carbohidratos` MUST represent **total carbohydrates (by difference = available carbohydrates + dietary fiber)**, so `carbohidratos >= fibra_total` ALWAYS holds.
   - If filling gaps from EU/UK/LatAm tables that report **available carbohydrates**, compute `carbohidratos = carbohidratos_disponibles + fibra_total`, or retain Tier 1 USDA `carbohidratos`.
   - **Lipid fractions:** `grasas_saturadas + grasas_monoinsaturadas + grasas_poliinsaturadas <= grasas_totales` (glycerol accounts for the minor ~4–5% remainder) and `grasas_trans <= grasas_totales`. Also verify `omega_3_ala + omega_6_la + (ara + epa + dha)/1000 <= grasas_poliinsaturadas` when `grasas_poliinsaturadas` is present.
   - **Sugar fractions:** `azucares_totales <= carbohidratos`, `azucares_anadidos <= azucares_totales`, and `fructosa <= azucares_totales`. (`fructosa` tracks **free monosaccharide fructose**, matching USDA `212`, not fructose bound inside sucrose).
   - **Alcohol energy:** `alcohol` (`g`) contributes **`7 kcal/g`** to `energia`.
5. **Standardized Nutrient Conventions:**
   - `vitamina_b3`: **preformed niacin (`mg`)** as reported by standard food tables (tryptophan is tracked separately).
   - `vitamina_k`: **phylloquinone (`K1`, `µg`)** baseline unless a validated dataset specifically documents `K1 + K2` in `references/foods-provenance.md`.
   - `mioinositol`: **free / bioavailable myo-inositol (`mg`)** only—exclude phytate-bound `IP6` in grains, legumes, nuts, and seeds.
   - `glutamina`: **NEVER** copy USDA `Glutamic acid` (`Glx`) into `glutamina`. Only populate from non-hydrolytic or validated sequence-based datasets (e.g., Lenders et al., 2009).
   - `purinas`: **total purine bases (`adenine + guanine + hypoxanthine + xanthine`, `mg/100 g` edible/wet weight)** from HPLC tables (e.g., Kaneko et al., 2014). Never confuse with *uric-acid equivalents*.
   - `oxalatos`: **total oxalates (`mg/100 g` edible/cooking-state matched)** from ion-chromatography or enzymatic assays (e.g., Harvard Oxalate Tables, Holmes & Kennedy).
   - `solidos_totales`: NEVER include in `foods.json` (computed automatically as `peso - agua`).
6. **Single Source of Truth for IDs, Units & Categories:** Check `references/nutrient-ids-and-units.md`, `src/app/data/nutrients.json`, and `CATEGORIAS` / `CATEGORIAS_ESTRUCTURA` in `src/app/data/nutrients.data.ts`. Assign both a valid `categoria` and a matching `subcategoria`.

## Execution Workflow

### Step 1: Fetch Primary Profile Directly via USDA API (No Web-Summary Guessing)
Use the skill's direct USDA FoodData Central script (which covers ~55–59 of the 69 food keys including the 10 USDA-mapped non-essential lipids, sugars, alcohol, and caffeine; fails over automatically from `api.nal.usda.gov/fdc/v1` to `fdc.nal.usda.gov/portal-data/external` on HTTP `429` rate limits; converts units dynamically against `nutrients.json`; prints a pre-flight biochemical audit; blocks `Glx` → `glutamina`; and flags suspicious zeros):
```bash
node .agents/skills/food-composition-research/scripts/fetch-usda-fdc.mjs search "<food name in English>"
node .agents/skills/food-composition-research/scripts/fetch-usda-fdc.mjs fetch <primaryFdcId> [fallbackSrFdcId]
```
Review any `SUSPICIOUS ZEROS` reported between Foundation Foods and SR Legacy, and record the exact FDC IDs.

### Step 2: Fill Remaining Gaps via Tier 2 & Tier 3 Sources
Read `references/official-sources-protocol.md` and target ONLY the missing keys printed by `fetch-usda-fdc.mjs`:
- **Tier 2 (Official National / Specialized Tables):** USDA-FDA-ODS Iodine Database (`yodo`), UK CoFID / Danish Frida / Dutch NEVO / FDA TDS (`cloruro`, `vitamina_b7`, `molibdeno`, `fructosa`), FDA/USDA Added Sugars rules (`azucares_anadidos`: `0` for unprocessed single-ingredient whole foods when confirmed; otherwise omit if unverified), verifying moisture/protein match (`±5%`) and unsalted/unfat preparation match.
- **Tier 3 (Peer-Reviewed Analytical Papers):** HPLC / LC-MS / IC / radioenzymatic / sequence-validated datasets for `taurina`, `l_carnitina`, free `mioinositol`, separated `glutamina`, `purinas` (HPLC purine bases), and `oxalatos` (IC/enzymatic total oxalates). Verify per-100 g edible-portion units and exact raw/cooked state (never confuse per-serving values like `60 g`, `µmol`, or uric-acid equivalents with `mg/100 g`).

### Step 3: Cross-Check Mass, Energy, Plausibility & Scale Sanity
Before editing `public/assets/data/foods.json`, check:
- **Conservation of mass (including minerals):** `agua + proteinas + carbohidratos + grasas_totales + alcohol + minerales(g)` must close within `90–103 g` (hard error `> 106 g`; warn `< 90 g` on complete `>= 20`-key profiles).
- **Carbohydrate partition:** `fibra_total <= carbohidratos`, `azucares_totales <= carbohidratos`, `fibra_total + azucares_totales <= carbohidratos` (warn `> +0.2 g` USDA pool variance; error `> +2.0 g`), `azucares_anadidos <= azucares_totales`, `fructosa <= azucares_totales`.
- **Lipid fractions:** Each lipid subfraction `<= grasas_totales`, `SFA + MUFA + PUFA <= grasas_totales` (`+0.2 g`), and `omega_3_ala + omega_6_la + (ara + epa + dha)/1000 <= grasas_poliinsaturadas`.
- **Fiber- and alcohol-adjusted Atwater:** `proteinas*4 + (carbohidratos - fibra)*4 + fibra*2 + grasas*9 + alcohol*7` matches `energia` within `±10%` (hard error `> ±25%` when `fibra_total` is present).
- **17-AA & Glx guard:** Because our schema omits Ala, Asp, and Glu (~22–32% of protein), the 17 stored AAs normally sum to `70–82%` of `proteinas` (warn `> 95%`, hard error `> 105%`, error `< 10%` on full panels, and warn if `glutamina > proteinas * 400 mg`).
- **Biological plausibility & 1000x slippage:** Unprocessed `Carnes`/`Huevos`/`Pescados y mariscos` cannot have `fibra_total > 0.5`; unfortified plant categories warn if `colesterol`, `taurina`, or `vitamina_b12 > 0`; trace vitamins/minerals warn above realistic whole-food ceilings.

### Step 4: Update `foods.json`, Provenance Log & Run Automated Checks
1. Update or insert the entry in `public/assets/data/foods.json` keeping `composicion` ordered consistently with `nutrients.json` and assigning valid `categoria` + `subcategoria` from `CATEGORIAS_ESTRUCTURA`.
2. Record full provenance (`fdcId`, Tier 2/3 citations, omitted keys & reasons, clinical bioavailability notes such as raw egg avidin or oxalate leaching on boiling) in `references/foods-provenance.md`.
3. Run the automated validator and unit tests:
   ```bash
   node .agents/skills/food-composition-research/scripts/validate-food-entry.mjs <food_id>
   npx ng test --watch=false
   ```

### Step 5: Report Transparently (Mobile-Friendly Format)
Present the result using clean bullet lists (avoid wide Markdown tables so it reads well on mobile):
- Food name, state, category/subcategory, and primary FDC/database ID(s).
- Summary of nutrients populated (essential + non-essential out of 69 keys) vs. verified zeros vs. omitted keys (explaining *why* each omitted nutrient lacks validated analytical data).
- Sources cited per nutrient group and any key clinical/bioavailability note.
