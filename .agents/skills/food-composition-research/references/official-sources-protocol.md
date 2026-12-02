# Official Sources & Analytical Rigor Protocol

Use this tiered strategy when researching 100 g edible-portion composition across all **69 food keys** (`70` total nutrients minus auto-computed `solidos_totales`) for `public/assets/data/foods.json`.

## 1. Why API-First & Why Not Blindly Average Multiple Databases?

- **Why not USDA alone?** USDA FoodData Central covers ~55–59 of the 69 food keys well (including `grasas_saturadas`, `grasas_trans`, `colesterol`, `grasas_monoinsaturadas`, `grasas_poliinsaturadas`, `azucares_totales`, `azucares_anadidos`, `fructosa`, `alcohol`, and `cafeina` where measured), but omits `cloruro`, omits `vitamina_b7` and `yodo` in most SR Legacy items, rarely tracks `molibdeno`, reports `Glutamic acid` (`Glx`) instead of `glutamina`, and does not track `taurina`, `l_carnitina`, `mioinositol`, `purinas`, or `oxalatos`. Therefore, **USDA is the Tier 1 structural anchor**, supplemented by **Tier 2** official national/specialized databases and **Tier 3** analytical papers strictly for missing keys.
- **Why NOT average multiple databases?**
  1. **Carbohydrate mismatch:** USDA uses *total carbohydrates by difference* (includes fiber); UK CoFID, NEVO, BEDCA, and EFSA often report *available carbohydrates* (excludes fiber). Averaging them corrupts `carbohidratos >= fibra_total`.
  2. **Moisture & ash conservation:** Each national table analyzes different regional cultivars/breeds with different moisture (`agua`) and protein factors (`6.25` vs `6.38` dairy / `5.70` wheat). Averaging values from tables with different moisture breaks `agua + proteinas + carbohidratos + grasas + cenizas ≈ 100 g`.
  3. **Different vitamin/conversion definitions:** Older tables report Vitamin A in `µg RE` (1:6 beta-carotene) instead of `µg RAE` (1:12), or mix `K1` with `K2`.
- **Correct cross-check workflow:** Use `fetch-usda-fdc.mjs` as the primary base, use Tier 2/3 only for unmeasured keys (requiring moisture/protein agreement within `±5%` and matching cooked/unsalted state), and inspect secondary tables solely to spot unit scaling errors (`60 g` serving vs `100 g`) or suspicious `0`s.

---

## 2. Source Hierarchy

### Tier 1 — Primary Reference (Direct API Anchor)
Run `scripts/fetch-usda-fdc.mjs` against **USDA FoodData Central (`api.nal.usda.gov/fdc/v1`)** (with automatic failover to `fdc.nal.usda.gov/portal-data/external` if `DEMO_KEY` hits HTTP `429`):
1. **Foundation Foods** (modern multi-sample lab assays, sometimes includes `yodo`, `molibdeno`, `azucares_totales` `269.3`).
2. **SR Legacy** (comprehensive amino acids, fatty acids, lipids, cholesterol, choline, vitamins, and minerals).
3. **FNDDS** (only when Foundation Foods and SR Legacy lack the prepared/cooked food or added sugars `539`; pass `--include-fndds` on search).

- **Suspicious Zero Tie-Breaker:** When Foundation Foods reports `0` for trace minerals or vitamins (`cobre`, `manganeso`, `vitamina_b3` in `748967`, or `vitamina_b7` in `2512381`), verify against SR Legacy or Tier 2. Only accept `0` if cross-checked or biochemical absence is established (e.g., `fibra_total = 0` or `vitamina_c = 0` in egg/meat/oil, `vitamina_b12 = 0` or `colesterol = 0` in pure unfortified plants, `alcohol = 0` in unfermented foods, `cafeina = 0` in non-caffeine foods).
- **Cooked & Unsalted Rule:** For cooked foods (`pollo_cocido`, `arroz_blanco_cocido`, `papa_hervida`), select **"cooked, without salt, without added fat"** consistently across Tier 1 and Tier 2.

### Tier 2 — Official Regional & Specialized Government Databases (Gap-Filling)
Use ONLY for keys absent in Tier 1 (`vitamina_b7`, `yodo`, `molibdeno`, `cloruro`, `fructosa`, `azucares_anadidos`, or missing LCPUFAs):
- **USDA, FDA, and ODS-NIH Database for the Iodine Content of Common Foods** (gold standard for `yodo`).
- **FDA Total Diet Study (TDS)** (reliable for `yodo`, `molibdeno`, `selenio`, `manganeso`).
- **Frida Food Data (`frida.fooddata.dk`, DTU Food, Denmark)** (strong coverage of `yodo`, `vitamina_b7`, `vitamina_k`, `selenio`, individual sugars, amino acids).
- **McCance & Widdowson CoFID (UK)** & **NEVO (`nevo-online.rivm.nl`, Netherlands)** (strong for `cloruro`, `vitamina_b7`, `yodo`, `fructosa`).
  - **CRITICAL UK/EU CARBOHYDRATE RULE:** Never copy available carbs from CoFID/NEVO/BEDCA straight into `carbohidratos`. Always retain Tier 1 total carbs or compute `carbohidratos = disponibles + fibra_total`.
  - **VERIFY `100 g` SCALE ON AGGREGATORS:** Never trust third-party nutrition mirror blogs blindly; some display per-egg (`60 g`) or per-serving numbers (`108 mg` chloride vs `180 mg/100 g`). Confirm `per 100 g` moisture/protein match.
- **BEDCA (Spain)**, **ARGENFOODS (Argentina)**, **INCAP (Central America)**, **TBCA (Brazil)**: Use for regional Latin American foods absent in USDA.

### Tier 3 — Peer-Reviewed Analytical Literature
Search PubMed (`pubmed.ncbi.nlm.nih.gov`), *Journal of Food Composition and Analysis*, and *Food Chemistry* for:
- **`taurina`:** HPLC assays in animal tissues, seafood, eggs, dairy, and plant foods (e.g., Laidlaw et al., 1990 for plant absence).
- **`l_carnitina`:** Radioenzymatic or LC-MS/MS assays (Demarquoy et al., 2004; Flanagan et al.; Seline & Johein, 2007). Require direct assay of the whole food (do not interpolate yolk + white fractions casually).
- **`mioinositol`:** GC-MS/HPLC (Clements & Darnell, 1980; specialized food assays). **Strict Rule:** Use **free bioavailable myo-inositol** only; do NOT count phytate-bound inositol (`IP6`) in grains, legumes, nuts, or seeds as `mioinositol`.
- **`glutamina`:** **NEVER** copy USDA `Glutamic acid` (`Glx`) into `glutamina`! Only populate `glutamina` from non-hydrolytic assays or validated gene-sequence food protein datasets (e.g., Lenders et al., 2009, *Eur. J. Clin. Nutr.*). Otherwise, **omit `glutamina`**.
- **`purinas`:** Peer-reviewed HPLC purine-base tables (e.g., Kaneko et al., 2014, *Biol. Pharm. Bull.* `37(5):709–721`; Souci-Fachmann-Kraut; Japanese Society of Gout and Uric & Nucleic Acids). Record **total purine bases (`adenine + guanine + hypoxanthine + xanthine`) in `mg/100 g` edible/wet weight**—NEVER use *uric acid equivalents* (`mg uric acid/100 g`) or unadjusted dry-weight figures for hydrated foods. Omit unless verified.
- **`oxalatos`:** Peer-reviewed ion-chromatography (IC), capillary electrophoresis, or enzymatic **total oxalate** assays (e.g., Harvard T.H. Chan School of Public Health Oxalate Database, Holmes & Kennedy 2000, Massey et al., Hönow & Hesse). Match raw vs. boiled/cooked state strictly because boiling leaches soluble oxalates substantially into discarded water. Omit unless verified.

---

## 3. Nutrient-Specific Rules

- **Vitamina A (`vitamina_a`, `µg`):** Use **RAE** (Retinol Activity Equivalents), NOT IU and NOT old RE.
- **Vitamina D (`vitamina_d`, `µg`):** Use `µg` (`D2 + D3`). If only IU is reported, divide by `40`.
- **Vitamina E (`vitamina_e`, `mg`):** Use `mg` of **alpha-tocopherol** (`α-TE`).
- **Vitamina K (`vitamina_k`, `µg`):** Use **phylloquinone (`K1`)** as the consistent cross-food baseline. Only include validated menaquinones (`K2 / MK-n`) when officially quantified for that food and explicitly documented in `references/foods-provenance.md`.
- **Vitamina B3 (`vitamina_b3`, `mg`):** Use **preformed niacin (`mg`)** as reported by USDA/Frida/CoFID (matches `nutrients.json` and avoids double-counting `triptofano`).
- **Vitamina B9 (`vitamina_b9`, `µg`):** Use **DFE / EFD** (Dietary Folate Equivalents).
- **Cloruro (`cloruro`, `mg`):** Prefer direct analytical chloride assays (CoFID/NEVO/Frida). Do not blindly estimate `sodio * 1.54` unless strictly pure NaCl seasoning; omit if unavailable.
- **Fatty Acid Isomers & Lipid Fractions:** Prefer `PUFA 18:3 n-3 c,c,c (ALA)` (`851`) and `PUFA 18:2 n-6 c,c` (`675`) over undifferentiated `619`/`618`. Convert `ara` (`20:4`), `epa` (`20:5 n-3`), and `dha` (`22:6 n-3`) from `g` to `mg`. Keep `grasas_saturadas` (`606`), `grasas_trans` (`605`), `grasas_monoinsaturadas` (`645`), and `grasas_poliinsaturadas` (`646`) in `g/100 g` and `colesterol` (`601`) in `mg/100 g`. Verify `SFA + MUFA + PUFA <= grasas_totales` and `omega_3_ala + omega_6_la + LCPUFAs <= grasas_poliinsaturadas`.
- **Sugars (`azucares_totales`, `azucares_anadidos`, `fructosa`):** Use `269`/`269.3` for total sugars (`<= carbohidratos`), `539` (or FDA Added Sugars definition) for `azucares_anadidos` (`<= azucares_totales`, omitting if unverified on processed items rather than guessing), and `212` for **free fructose** (`<= azucares_totales`).
- **Alcohol (`alcohol`, `g`) & Caffeine (`cafeina`, `mg`):** Use `221` for ethyl alcohol (`7 kcal/g` energy contribution in `energia`) and `262` for caffeine (`mg/100 g`).
