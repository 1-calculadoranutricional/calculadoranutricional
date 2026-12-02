---
name: food-composition-research
description: Exhaustive, evidence-based food composition research and validation workflow for populating public/assets/data/foods.json across all 58 project nutrients per 100 g edible portion. Use when asked to research, complete, verify, or add nutritional profiles for foods (e.g., huevo entero crudo, manzana, papa) using the food skill or official databases.
metadata:
  author: calculadora-nutricional
  version: "1.1"
  domain: nutrition-food-composition
---

# Food Composition Research Skill (100 g Edible Portion)

Use this skill whenever populating, completing, or auditing food entries in `public/assets/data/foods.json` against the 58 nutrients defined in `src/app/data/nutrients.json` and the categories in `CATEGORIAS` (`src/app/data/nutrients.data.ts`).

## Core Rules (Non-Negotiable)

1. **Zero Fabrication Policy:** Never guess, interpolate casually, or invent numbers.
   - **True `0`:** Write `0` ONLY when biochemical absence is established (`fibra_total: 0` in meat, eggs, or oils; `vitamina_b12: 0` in unfortified plant foods) OR validated across official datasets.
   - **Suspicious `0` Tie-Breaker (Foundation vs. SR Legacy):** USDA Foundation Foods sometimes reports `0` when an individual lab assay fell below LOQ or was incomplete (e.g. `cobre`/`manganeso`/`niacina` in egg `748967`). NEVER accept `0` from Foundation Foods blindly if SR Legacy reports a positive measurement—cross-check with SR Legacy before writing `0`.
   - **Unmeasured / Missing:** If no reliable analytical source measures a nutrient directly for that exact whole food (e.g., `molibdeno` untracked, `l_carnitina` only measured in separated fractions), **omit the key** from `composicion`.
2. **Exact Food State, Salt & Edible Portion (`100 g`):** Match raw vs. cooked state strictly (`huevo entero crudo` ≠ `huevo cocido`; `arroz blanco cocido` ≠ `arroz crudo`). For cooked/boiled/roasted staples (`pollo_cocido`, `arroz_blanco_cocido`, `papa_hervida`), anchor to **"sin sal agregada / sin grasa agregada"** ("without added salt / fat") across BOTH Tier 1 and Tier 2 so `sodio` and `cloruro` are never distorted.
3. **No Blind Multi-Database Averaging:** Do **not** average numbers across USDA, Frida, CoFID, and NEVO. Different tables use different moisture baselines, nitrogen conversion factors, carbohydrate definitions (total vs. available), and vitamin metrics (`RAE` vs. `RE`). Always anchor to **one primary Tier 1 profile** (`USDA`), use Tier 2/3 strictly to fill unmeasured gaps after verifying moisture/protein alignment (`±5%`), and use other databases as **cross-checks to catch errors** (portion scaling, LOQ zeros).
4. **Carbohydrate & Fiber Consistency:**
   - `carbohidratos` MUST represent **total carbohydrates (by difference = available carbohydrates + dietary fiber)**, so `carbohidratos >= fibra_total` ALWAYS holds.
   - If filling gaps from EU/UK/LatAm tables that report **available carbohydrates**, compute `carbohidratos = carbohidratos_disponibles + fibra_total`, or retain Tier 1 USDA `carbohidratos`.
5. **Standardized Nutrient Conventions:**
   - `vitamina_b3`: **preformed niacin (`mg`)** as reported by standard food tables (tryptophan is tracked separately).
   - `vitamina_k`: **phylloquinone (`K1`, `µg`)** baseline unless a validated dataset specifically documents `K1 + K2` in `references/foods-provenance.md`.
   - `mioinositol`: **free / bioavailable myo-inositol (`mg`)** only—exclude phytate-bound `IP6` in grains, legumes, nuts, and seeds.
   - `glutamina`: **NEVER** copy USDA `Glutamic acid` (`Glx`) into `glutamina`. Only populate from non-hydrolytic or validated sequence-based datasets (e.g., Lenders et al., 2009).
   - `solidos_totales`: NEVER include in `foods.json` (computed automatically as `peso - agua`).
6. **Single Source of Truth for IDs, Units & Categories:** Check `references/nutrient-ids-and-units.md`, `src/app/data/nutrients.json`, and `CATEGORIAS` in `src/app/data/nutrients.data.ts`.

## Execution Workflow

### Step 1: Fetch Primary Profile Directly via USDA API (No Web-Summary Guessing)
Use the skill's direct USDA FoodData Central script (which reads raw official JSON, applies exact `g → mg` / `IU → µg` conversions, blocks `Glx` → `glutamina`, and flags suspicious zeros):
```bash
node .agents/skills/food-composition-research/scripts/fetch-usda-fdc.mjs search "<food name in English>"
node .agents/skills/food-composition-research/scripts/fetch-usda-fdc.mjs fetch <primaryFdcId> [fallbackSrFdcId]
```
Review any `SUSPICIOUS ZEROS` reported between Foundation Foods and SR Legacy, and record the exact FDC IDs.

### Step 2: Fill Remaining Gaps via Tier 2 & Tier 3 Sources
Read `references/official-sources-protocol.md` and target ONLY the missing keys printed by `fetch-usda-fdc.mjs`:
- **Tier 2 (Official National / Specialized Tables):** USDA-FDA-ODS Iodine Database (`yodo`), UK CoFID / Danish Frida / Dutch NEVO / FDA TDS (`cloruro`, `vitamina_b7`, `molibdeno`), verifying moisture/protein match (`±5%`) and unsalted/unfat preparation match.
- **Tier 3 (Peer-Reviewed Analytical Papers):** HPLC / LC-MS / radioenzymatic / sequence-validated datasets for `taurina`, `l_carnitina`, free `mioinositol`, and separated `glutamina`. Verify per-100 g edible-portion units (never confuse per-serving values like `60 g` or `µmol` with `mg/100 g`).

### Step 3: Cross-Check Mass, Energy & Scale Sanity
Before editing `public/assets/data/foods.json`, check:
- Mass balance: `agua + proteinas + carbohidratos + grasas_totales` (`~96–101 g`).
- `carbohidratos >= fibra_total`.
- Fiber-adjusted Atwater (`proteinas*4 + (carbohidratos - fibra)*4 + fibra*2 + grasas*9`) matches `energia`.
- Amino acids & PUFAs in `mg` have correct order of magnitude (`>= 10%` and `<= 120%` of `proteinas` for full amino panels).

### Step 4: Update `foods.json`, Provenance Log & Run Automated Checks
1. Update or insert the entry in `public/assets/data/foods.json` keeping `composicion` ordered consistently with `nutrients.json` and assigning a valid category from `CATEGORIAS`.
2. Record full provenance (`fdcId`, Tier 2/3 citations, omitted keys & reasons, clinical bioavailability notes such as raw egg avidin) in `references/foods-provenance.md`.
3. Run the automated validator and unit tests:
   ```bash
   node .agents/skills/food-composition-research/scripts/validate-food-entry.mjs <food_id>
   npm test -- --watch=false
   ```

### Step 5: Report Transparently (Mobile-Friendly Format)
Present the result using clean bullet lists (avoid wide Markdown tables so it reads well on mobile):
- Food name, state, category, and primary FDC/database ID(s).
- Summary of nutrients populated vs. verified zeros vs. omitted keys (explaining *why* each omitted nutrient lacks validated analytical data).
- Sources cited per nutrient group and any key clinical/bioavailability note.
