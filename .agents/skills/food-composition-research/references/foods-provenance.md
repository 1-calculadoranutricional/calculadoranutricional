# Foods Composition Provenance Log (`public/assets/data/foods.json`)

Every food entry researched and completed via `food-composition-research` MUST be logged here with exact database IDs, primary/secondary sources, omitted keys, and clinical/analytical notes.

---

## `huevo_entero_crudo` — Huevo entero crudo (`Huevos` / `Huevo entero`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `67 / 69` food keys (`58` non-zero + `9` verified zeros + `2` omitted; `solidos_totales` computed as `23.85 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 171287` / NDB `01123` (*"Egg, whole, raw, fresh"*):
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos`, `grasas_totales`, `fibra_total: 0`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx`).
  - Fatty acid isomers (`851` ALA, `675` LA, `620` ARA, `629` EPA `0`, `621` DHA).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas`, `605` `grasas_trans`, `601` `colesterol: 372 mg`, `645` `grasas_monoinsaturadas`, `646` `grasas_poliinsaturadas`, `269` `azucares_totales`, `azucares_anadidos: 0` single-ingredient commodity per FNDDS/FDA, `212` `fructosa: 0`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Vitamins (`vitamina_a` RAE, `vitamina_d`, `vitamina_e`, `vitamina_k` K1, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9` DFE, `vitamina_b12`), `colina`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
  - *Foundation Foods cross-check (`FDC 748967`):* Confirmed `cobre`, `manganeso`, and `vitamina_b3` reported as `0` in `748967` were analytical LOQ/incomplete-batch zeros rather than true absence; SR Legacy `171287` values retained.
- **Tier 2 (Gap Filling):**
  - `yodo` (`49.2 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods (`DB_ID 353`, NDB `01123`; consistent with `FDC 748967` = `49.1 µg`).
  - `cloruro` (`180 mg`) & `vitamina_b7` (`19.5 µg`): UK CoFID / McCance & Widdowson (`12-937`, *"Eggs, chicken, whole, raw"* — UK DH *Nutrient Analysis of Eggs*).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`553 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (`4.4%` of total egg protein derived from gene sequencing data: `0.044 × 12.56 g = 553 mg`).
  - `taurina` (`1.26 mg`): Saito et al. (1997), HPLC with on-column fluorescence derivatization in whole chicken egg (`1.26 ± 0.15 mg/100 g`).
  - `mioinositol` (`9 mg`): Clements & Darnell (1980), *AJCN* Table 1, raw whole eggs (`0.09 mg/g`).
  - `purinas` (`0 mg`): Kaneko et al. (2014), *Biol. Pharm. Bull.* `37(5):709–721`, Table 1 HPLC purine bases in chicken egg (`0.0 mg/100 g`; adenine/guanine/hypoxanthine/xanthine ND).
  - `oxalatos` (`0 mg`): Harvard T.H. Chan / Holmes & Massey clinical oxalate compendiums confirming `0 mg/100 g` oxalic acid in animal eggs.
- **Omitted Keys (2):**
  - `molibdeno`: Not quantified in USDA (`171287`/`748967`), FDA TDS, CoFID, NEVO, or Frida for raw whole chicken egg.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry*) assayed yolk (`0.8 mg/100 g`) and white (`0.3 mg/100 g`) separately without a direct whole-egg homogenate measurement; omitted per no-interpolation rule.
- **Bioavailability / Clinical Notes:**
  - Raw egg white contains active **avidin**, which binds biotin (`19.5 µg`) and reduces intestinal absorption unless cooked.
  - USDA `171287` reports phylloquinone (`K1: 0.3 µg`); egg yolk also contains unquantified menaquinone-4 (`K2`), omitted under the `K1` baseline rule until paired with a validated `K1+K2` assay.

---

## `huevo_entero_cocido` — Huevo entero cocido (`Huevos` / `Huevo entero`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `65 / 69` food keys (`57` non-zero + `8` verified zeros + `4` omitted; `solidos_totales` computed as `25.38 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 173424` / NDB `01129` (*"Egg, whole, cooked, hard-boiled"*, unsalted):
  - Proximates (`agua: 74.62 g`, `energia: 155 kcal`, `proteinas: 12.58 g`, `carbohidratos: 1.12 g`, `grasas_totales: 10.61 g`, `fibra_total: 0 g`).
  - Essential & conditionally essential amino acids (`histidina`–`tirosina` from USDA `01129`, excluding `515` Glutamic acid `Glx`).
  - Fatty acid isomers (`omega_3_ala: 0.035 g`, `omega_6_la: 1.188 g`, `ara: 149 mg`, `epa: 5 mg`, `dha: 38 mg`).
  - Non-essential lipids, sugars & stimulants (`grasas_saturadas: 3.267 g`, `grasas_trans: 0 g`, `colesterol: 373 mg`, `grasas_monoinsaturadas: 4.077 g`, `grasas_poliinsaturadas: 1.414 g`, `azucares_totales: 1.12 g`, `azucares_anadidos: 0 g` single-ingredient whole commodity per FNDDS/FDA, `fructosa: 0 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - Vitamins (`vitamina_a: 149 µg` RAE, `vitamina_d: 2.2 µg`, `vitamina_e: 1.03 mg`, `vitamina_k: 0.3 µg` K1, `vitamina_c: 0 mg`, `vitamina_b1: 0.066 mg`, `vitamina_b2: 0.513 mg`, `vitamina_b3: 0.064 mg` preformed, `vitamina_b5: 1.398 mg`, `vitamina_b6: 0.121 mg`, `vitamina_b9: 44 µg` DFE, `vitamina_b12: 1.11 µg`), `colina` (`293.8 mg`), and minerals (`calcio: 50 mg`, `fosforo: 172 mg`, `magnesio: 10 mg`, `sodio: 124 mg`, `potasio: 126 mg`, `hierro: 1.19 mg`, `zinc: 1.05 mg`, `cobre: 0.013 mg`, `manganeso: 0.026 mg`, `selenio: 30.8 µg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`51.4 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 336`, NDB `01129`, *"Eggs, hard-boiled"*).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `vitamina_b7` (`21.4 µg`): Staggs et al. (2004), *Journal of Food Composition and Analysis* `17(6):767–776`, Table 1 HPLC/avidin-binding assay on cooked whole egg (`214 ng/g` = `21.4 µg/100 g`).
  - `glutamina` (`554 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (`4.4%` of egg protein derived from gene sequencing data: `0.044 × 12.58 g = 553.52 → 554 mg`).
  - `mioinositol` (`18 mg`): Clements & Darnell (1980), *AJCN* Appendix Table 1, *"Egg, cooked"* (`0.18 mg/g` = `18.0 mg/100 g`).
  - `purinas` (`0 mg`): Kaneko et al. (2014), *Biol. Pharm. Bull.* `37(5):709–721`, Table 1 HPLC purine bases in chicken egg (`0.0 mg/100 g`).
  - `oxalatos` (`0 mg`): Harvard T.H. Chan / Holmes & Massey clinical oxalate compendiums (`0 mg/100 g` in animal eggs).
- **Omitted Keys (4):**
  - `cloruro`: UK CoFID `12-940` (*"Eggs, chicken, whole, boiled"*, `179 mg`) reports `Protein = 14.1 g` vs USDA `173424` `12.58 g` (`+12.1%`, failing the `±5%` protein alignment threshold), and NEVO `84` (`Protein = 12.3 g`) does not expose a direct quantitative chloride value; omitted per Zero Fabrication Policy.
  - `taurina`: Saito et al. (1997) measured raw whole chicken egg (`1.26 mg/100 g`) and Pasantes-Morales et al. (1989) measured uncooked eggs, with no direct HPLC assay published specifically on hard-boiled whole egg; omitted per cooking-state specificity rule.
  - `molibdeno`: Untracked quantitatively per 100 g in USDA `173424`, UK CoFID `12-940`, Danish Frida, and accessible FDA TDS summaries.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry*) assayed raw yolk and white separately without a direct cooked whole-egg homogenate measurement.
- **Bioavailability & Cross-Check Notes:**
  - Cooking denatures raw egg-white **avidin**, making the `21.4 µg` of biotin bioavailable upon digestion.
  - Mass balance: `74.62 + 12.58 + 1.12 + 10.61 = 98.93 g` (+ ~1.08 g ash = `100.01 g`); `carbohidratos (1.12) >= fibra_total (0)`; `SFA (3.267) + MUFA (4.077) + PUFA (1.414) = 8.758 g <= grasas_totales (10.61 g)`; `ALA + LA + LCPUFA = 1.415 g` vs `PUFA 1.414 g`; Atwater = `150.3 kcal` (within `3.0%` of `155 kcal`).

---

## `arroz_blanco_cocido` — Arroz blanco cocido (`Cereales`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `61 / 69` food keys (`48` non-zero + `13` verified zeros + `8` omitted; `solidos_totales` computed as `31.56 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 169757` / NDB `20445` (*"Rice, white, long-grain, regular, unenriched, cooked without salt"*):
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos` total by difference, `grasas_totales`, `fibra_total`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx`).
  - Fatty acids (`619` `omega_3_ala` with GLA absent, `618` `omega_6_la`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 0.077`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.088`, `646` `grasas_poliinsaturadas: 0.076`, `269` `azucares_totales: 0.05`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Unenriched/unsalted vitamins (`vitamina_a: 0`, `vitamina_d: 0`, `vitamina_e`, `vitamina_k: 0`, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9` DFE, `vitamina_b12: 0`), `colina`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
  - *Enrichment note:* Unenriched USDA `169757` was chosen over enriched `168878` to reflect natural polished white rice without US synthetic fortification (`vitamina_b1`, `vitamina_b3`, `vitamina_b9` folic acid, `hierro`) and explicitly cooked without salt (`sodio: 1 mg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0.2 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 40`, NDB `20051`, *"Rice, white, enriched, cooked"*, `n = 34`, FDA TDS 2016–2020; consistent with UK CoFID `11-862` `Tr`).
  - `cloruro` (`84 mg`) & `vitamina_b7` (`0.4 µg`): UK CoFID 2021 / McCance & Widdowson (`11-862`, *"Rice, white, long grain, boiled in unsalted water"*, 10 samples, LGC *Nutrient survey of flours and grains, 2005*; `Water = 68.2 g` and `Protein = 2.8 g` align within `±5%` with USDA `169757`). Note that cooking water contributes to `cloruro` (`84 mg` boiled vs `46 mg` raw `11-861`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`299 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (PMC3249386 — `11.1%` of total white rice protein derived from gene sequencing data: `0.111 × 2.69 g = 299 mg`; Table 2 raw at `2.7 g` protein = `301 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including cereal grains/rice.
- **Omitted Keys (8):**
  - `molibdeno`: Untracked in USDA `169757`, UK CoFID `11-862`, and Danish Frida. While NIH ODS cites `13 µg` per ½-cup serving from FDA TDS, a direct per-100 g unenriched TDS mean was not accessible for verification; omitted per Zero Fabrication Policy.
  - `l_carnitina`: No direct analytical assay on cooked white rice homogenate; Demarquoy et al. (2004, *Food Chemistry*) and Seline & Johein (2007, *Food Chemistry*) report raw rice at undetectable/trace (`0–0.1 mg/kg`) levels.
  - `mioinositol`: Clements & Darnell (1980, *AJCN*) reported `15–17 mg/100 g` for cooked white rice using `6 N HCl` acid hydrolysis, which cleaves phytate-bound `IP6` (`~100–300 mg/100 g` dry polished rice) into myo-inositol; omitted per strict free/bioavailable myo-inositol rule.
  - `grasas_trans`, `azucares_anadidos`, `fructosa`: Not reported in USDA SR Legacy `169757`; omitted per Zero Fabrication Policy.
  - `purinas`, `oxalatos`: Pending Tier 3 peer-reviewed HPLC/IC analytical verification for cooked white rice.
- **Bioavailability / Analytical Notes:**
  - Unfortified polished white rice has minimal phytic acid (`0.1–0.3%` dry weight) compared with brown rice, and naturally contains `0 µg` vitamin B12, `0 mg` vitamin C, `0 µg` vitamin D, and `0 mg` long-chain PUFAs (`ara`, `epa`, `dha`).

---

## `arroz_blanco_crudo` — Arroz blanco crudo (`Cereales`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `61 / 69` food keys (`50` non-zero + `11` verified zeros + `8` omitted; `solidos_totales` computed as `88.81 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central Foundation Foods `FDC 2512381` (*"Rice, white, long grain, unenriched, raw"*, published 2023-04-20, `n = 8` analytical samples) + SR Legacy `FDC 169756` / NDB `20444` (*"Rice, white, long-grain, regular, raw, unenriched"*) for gaps:
  - From Foundation `2512381`: `agua` (`11.19 g`), `proteinas` (`7.04 g`), `carbohidratos` (`80.31 g` total by difference), `grasas_totales` (`1.03 g`), `fibra_total` (`0.15 g`, AOAC 991.43 nutrient `291`; note `2512381` also lists `2.771 g` under AOAC 2011.25 resistant-starch-inclusive method `293`), unenriched vitamins (`vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b6`), and minerals (`calcio`, `fosforo`, `magnesio`, `sodio: 0.46 mg`, `potasio`, `hierro: 0.141 mg`, `zinc`, `cobre`, `manganeso`, `selenio`, `molibdeno: 64.18 µg`).
  - From SR Legacy `169756` (`agua = 11.62 g`, `proteinas = 7.13 g`, moisture/protein within `0.43 g` / `1.3%` of `2512381`): `energia` (`365 kcal`, matching `2512381` between Atwater General `358.7` and Specific `369.6 kcal`), all 15 standard proteinogenic amino acids (`501–518` excluding `515` Glutamic acid `Glx`), fatty acids (`851` ALA `0.031 g`, `675` LA `0.146 g`, `ara: 0`, `epa: 0`, `dha: 0`), non-essential components (`606` `grasas_saturadas: 0.18`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.206`, `646` `grasas_poliinsaturadas: 0.177`, `269` `azucares_totales: 0.12`, `221` `alcohol: 0`, `262` `cafeina: 0`), vitamins (`vitamina_a: 0`, `vitamina_d: 0`, `vitamina_e: 0.11`, `vitamina_k: 0.1` phylloquinone K1, `vitamina_c: 0`, `vitamina_b5: 1.014`, `vitamina_b9: 8` DFE, `vitamina_b12: 0`), and `colina` (`5.8 mg`).
  - *Enrichment note:* Unenriched `2512381`/`169756` selected so `hierro`, `vitamina_b1`, `vitamina_b3`, and `vitamina_b9` reflect unfortified polished dry white rice without added salt (`sodio: 0.46 mg`).
- **Tier 2 (Gap Filling & LOQ Verification):**
  - `cloruro` (`46 mg`) & `vitamina_b7` (`1.6 µg`): UK CoFID 2021 / McCance & Widdowson (`11-861`, *"Rice, white, long grain, raw"*, 10 samples, 9 products, LGC *Nutrient survey of flours and grains, 2005*; `Water = 11.3 g`, `Protein = 6.7 g`, `Sodium = 1 mg` — matches `2512381` within `0.11 g` moisture and `-4.8%` protein).
  - *Biotin suspicious-zero check:* Foundation `2512381` reported `Biotin = 0 µg` (`n = 8`), whereas CoFID `11-861` measured `1.6 µg` (consistent with `arroz_blanco_cocido` `11-862` = `0.4 µg`) and Danish Frida `1252` (*"Ris, polerede, rå"*) measured `3 µg`. Following the Foundation LOQ `0` rule and internal raw-vs-cooked consistency, UK CoFID `11-861` (`1.6 µg`) was retained.
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`781 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (PMC3249386 — white rice protein contains `11.1%` glutamine from gene-sequencing data: `0.111 × 7.0389 g = 781 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including cereal grains/rice.
- **Omitted Keys (8):**
  - `yodo`: Absent in USDA `2512381`/`169756` and USDA-FDA-ODS Iodine Database Release 4 (Oct 2024 has cooked `20051 = 0.2 µg` and dry rice baby cereal `= 0 µg`, no raw polished white rice grain entry); UK CoFID `11-861` reports unquantified `Tr`; DTU Frida `1252` (`2.2 µg`) fails the `±5%` protein alignment threshold (`8.4 g` vs `7.04 g`, `+19.3%`) and diverges sharply on `calcio`/`hierro`. Omitted per Zero Fabrication Policy.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry* 86:137–142) and Knüttel-Gustavsen & Harmeyer (2007, *Food Chemistry* 105:793–804) show cereal grains/rice at negligible/undetectable trace levels without an explicit validated quantitative per-100 g raw polished white rice value in the consulted primary records; omitted per Zero Fabrication Policy.
  - `mioinositol`: Clements & Darnell (1980, *AJCN*) used `6 N HCl` acid hydrolysis, which cleaves phytate-bound `IP6` in raw rice into free myo-inositol; omitted per strict free/bioavailable myo-inositol rule.
  - `grasas_trans`, `azucares_anadidos`, `fructosa`: Not reported in USDA `2512381`/`169756`; omitted per Zero Fabrication Policy.
  - `purinas`, `oxalatos`: Pending Tier 3 peer-reviewed HPLC/IC analytical verification for raw white rice.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `11.19 + 7.04 + 80.31 + 1.03 = 99.57 g` (+ `0.425 g` ash = `100.0 g`); `carbohidratos (80.31) >= fibra_total (0.15)`.
  - Fiber-adjusted Atwater = `358.4 kcal` (within `1.8%` of `365 kcal`).

---

## `soja_texturizada` — Soja texturizada (`Legumbres`, 100 g edible dry portion)
- **Last verified:** 2026-12-02
- **Coverage:** `59 / 69` food keys (`48` non-zero + `11` verified zeros + `10` omitted; `solidos_totales` computed as `92.75 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 174275` / NDB `16117` (*"Soy flour, defatted"*):
  - *Selection rationale:* Commercial unfortified *soja texturizada* (dry textured vegetable protein / TVP) is extruded 100% defatted soy flour (`agua = 7.25 g`, `proteinas = 51.5 g`, `carbohidratos = 33.9 g`, `fibra_total = 17.5 g`, `grasas_totales = 1.22 g`, `ash = 6.15 g`), and FSANZ AFCD Release 3 (`F009147 Textured vegetable protein/soy granules`) defines dry TVP as a defatted soy flour product with identical proximates (`7.2 g` moisture, `51.5 g` protein, `1.2 g` fat). In contrast, USDA `FDC 174268` / NDB `16106` (*"Meat extender"*, `41.7 g` protein, `13.1 g` ash) is a synthetically fortified blend (`vitamina_b12 = 6.0 µg`, `vitamina_b3 = 22.0 mg`) with fewer measured micronutrients (`43` vs `49` mapped keys).
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos` total by difference, `grasas_totales`, `fibra_total`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx = 9110 mg`).
  - Fatty acids (`619` `omega_3_ala = 0.063 g` with GLA `685` absent, `618` `omega_6_la = 0.47 g`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 0.136`, `605` `grasas_trans: 0`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.208`, `646` `grasas_poliinsaturadas: 0.533`, `269` `azucares_totales: 16.42`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Unfortified vitamins (`vitamina_a = 2 µg RAE`, `vitamina_d: 0`, `vitamina_e = 0.12 mg`, `vitamina_k = 4.1 µg` phylloquinone K1, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9 = 305 µg` DFE, `vitamina_b12: 0`), `colina = 11.3 mg`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio = 20 mg`, `potasio = 2380 mg`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`4687 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* `63(12):1433–1439` (`PMC3249386` — gene-sequencing soy protein data reports `9.1%` glutamine of total soy protein: `0.091 × 51.5 g = 4686.5 mg → 4687 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including soy/legumes.
- **Omitted Keys (10 — Zero Fabrication Policy):**
  - `vitamina_b7`: Untracked in USDA `174275`/`174268` and AFCD `F009147`. UK CoFID `11-898` (*Flour, soya*, `14.0 µg`, `Protein 34.3 g, Fat 22.4 g`), `13-115` (*Beans, soya, dried, raw*, `65.0 µg`), AFCD `F000458` (`3.8 µg`), and Staggs et al. (2004, *J. Food Comp. Anal.* `17:767–776`, whole soybeans `19.3 µg`) correspond to full-fat soy flour or whole soybeans (`Protein 31.3–36.5 g, Fat 18.6–22.4 g`), failing the `±5%` composition alignment rule against dry defatted soy flour (`Protein 51.5 g, Fat 1.22 g`).
  - `cloruro`: Untracked in USDA `174275`/`174268` and AFCD `F009147`; UK CoFID `11-898` (`81 mg`) is full-fat soya flour (`Protein 34.3 g, Fat 22.4 g`), and manufacturer TVP datasheets only list `< 100 mg/100 g` bounds without a direct quantitative assay.
  - `yodo`: Absent in USDA `174275`/`174268` and USDA-FDA-ODS Iodine Database Release 4 (Oct 2024 has soy sauce, tofu `0 µg`, soy milk, veggie burger, and infant formula, with no dry soy flour or TVP entry); UK CoFID `11-898` lists `Tr`; AFCD `F009147` (`2.3 µg`) explicitly states it imputed iodine from hydrated firm tofu (`F009176`, `74.5 g` water), failing dry-state alignment.
  - `molibdeno`: Untracked in USDA `174275`/`174268`, UK CoFID, and DTU Frida. Although AFCD `F009147` lists `68 µg`, its Food Details metadata states remaining unanalyzed nutrients (including `Mo`) were imputed from hydrated firm tofu (`F009176`, `74.5 g` moisture, `12.8 g` protein) rather than measured on dry TVP/defatted soy flour (`7.25 g` moisture, `51.5 g` protein). Omitted per Zero Fabrication Policy.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry* `86:137–142`) and Seline & Johein (2007, *Food Chemistry* `105:793–804`) confirm plant legumes contain negligible/undetectable carnitine, without a validated quantitative per-100 g assay for dry defatted soy flour / TVP.
  - `mioinositol`: Soybeans and defatted soy flour contain abundant phytic acid (`IP6`, ~1–2% dry weight), and acid-hydrolysis protocols cleave `IP6` into free myo-inositol; no validated free/bioavailable-only myo-inositol dataset per `100 g` dry defatted soy flour / TVP was available.
  - `azucares_anadidos`, `fructosa`: Not reported in USDA `174275`; omitted per Zero Fabrication Policy.
  - `purinas`, `oxalatos`: Pending Tier 3 peer-reviewed HPLC/IC analytical verification specifically on dry defatted soy flour / TVP.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `7.25 + 51.5 + 33.9 + 1.22 = 93.87 g` (+ `6.15 g` ash = `100.02 g`); `carbohidratos (33.9) >= fibra_total (17.5)`.
  - Fiber-adjusted Atwater = `317.6 kcal` (within `2.9%` of USDA `327 kcal`; USDA soybean-specific Atwater factors yield `326.9 kcal`).

---

## `cereal_infantil_arroz_fortificado_seco` — Cereal infantil de arroz fortificado (seco) (`Alimentos infantiles y fórmulas` / `Cereales infantiles`, 100 g dry edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `60 / 69` food keys (`47` non-zero + `13` verified zeros + `9` omitted; `solidos_totales` computed as `94.87 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 170969` / NDB `03194` (*"Babyfood, cereal, rice, dry fortified"*):
  - Proximates (`agua: 5.13 g`, `energia: 390 kcal`, `proteinas: 6.65 g`, `carbohidratos: 83.1 g`, `grasas_totales: 2.19 g`, `fibra_total: 1.3 g`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx = 1290 mg`).
  - Fatty acids (`851` ALA `0.029 g`, `675` LA `0.363 g`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 0.234`, `605` `grasas_trans: 0`, `601` `colesterol: 0`, `645` `grasas_monoinsaturadas: 0.42`, `646` `grasas_poliinsaturadas: 0.784`, `269` `azucares_totales: 4.85`, `212` `fructosa: 0.1`, `221` `alcohol: 0`, `262` `cafeina: 0`).
  - Fortified vitamins (`vitamina_a: 0`, `vitamina_d: 8.5 µg`, `vitamina_e: 5 mg`, `vitamina_k: 0.5 µg`, `vitamina_c: 2.4 mg`, `vitamina_b1: 1.2 mg`, `vitamina_b2: 1.46 mg`, `vitamina_b3: 23 mg` preformed, `vitamina_b5: 1.6 mg`, `vitamina_b6: 0.885 mg`, `vitamina_b9: 230 µg` DFE, `vitamina_b12: 4.6 µg`), `colina` (`18 mg`), and minerals (`calcio: 860 mg`, `fosforo: 273 mg`, `magnesio: 37 mg`, `sodio: 32 mg`, `potasio: 281 mg`, `hierro: 53 mg`, `zinc: 10.9 mg`, `cobre: 0.231 mg`, `manganeso: 1.4 mg`, `selenio: 5 µg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 483`, `TDS 765`, *"Baby food, cereal, rice, dry"*, `n = 9`, FDA 2019–2020; `Mean = 0 µg/100 g`, `Min = 0, Max = 0`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` confirmed undetectable (`0`) across cereal grains/rice and plant foods (`170969` contains `0 g` lactose and `0 mg` cholesterol, no dairy/animal protein).
- **Omitted Keys (9 — Zero Fabrication Policy):**
  - `glutamina`: Multi-ingredient fortified rice cereal (`Lys/Prot` higher than pure white rice, trace `0.21 g` sucrose); omitted rather than extrapolating pure white rice sequencing percentage.
  - `vitamina_b7`, `cloruro`: UK CoFID `11-158` (*"Baby cereals, rice-based"*, `Protein = 10.9 g`) fails the `±5%` protein alignment rule against `170969` (`Protein = 6.65 g`, `+63.9%`, likely dairy-containing UK formula); omitted.
  - `molibdeno`, `l_carnitina`, `mioinositol`, `purinas`, `oxalatos`: No direct validated assay on fortified dry infant rice cereal (and rice grains contain phytate `IP6`).
  - `azucares_anadidos`: `170969` reports `Sucrose: 0.21 g`, `Glucose: 2.38 g`, `Maltose: 2.16 g`, `Fructose: 0.1 g` (`4.85 g` total sugars from hydrolyzed rice flour/trace sucrose) without explicit `539` added-sugar separation.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `5.13 + 6.65 + 83.1 + 2.19 = 97.07 g` (+ `2.89 g` ash = `99.96 g`); `carbohidratos (83.1) >= fibra_total (1.3)`.
  - Fiber-adjusted Atwater = `376.1 kcal` (within `3.6%` of `390 kcal`).

---

## `formula_lactea_infantil_polvo_etapa_1` — Fórmula láctea infantil en polvo (etapa 1) (`Alimentos infantiles y fórmulas` / `Fórmulas lácteas infantiles`, 100 g dry powder)
- **Last verified:** 2026-12-02
- **Coverage:** `46 / 69` food keys (`42` non-zero + `4` verified zeros + `23` omitted; `solidos_totales` computed as `97.75 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 173561` / NDB `03950` (*"Infant formula, ABBOTT NUTRITION, SIMILAC, ADVANCE, with iron, powder, not reconstituted"*):
  - Proximates (`agua: 2.25 g`, `energia: 522 kcal`, `proteinas: 10.9 g`, `carbohidratos: 54.7 g`, `grasas_totales: 28.9 g`, `fibra_total: 0 g`).
  - Fatty acids (`619` `omega_3_ala: 0.618 g` with GLA absent and `627 = 0`, `618` `omega_6_la: 5.78 g`, `ara: 187 mg`, `epa: 0 mg`, `dha: 96 mg`). *Note:* `ALA + LA + ARA + DHA = 6.681 g` vs reported `646` `6.4 g` (`+0.28 g` minor USDA label rounding/unreconciled total PUFA).
  - Non-essential lipids, sugars & stimulants (`606` `grasas_saturadas: 9.87 g`, `601` `colesterol: 14 mg`, `645` `grasas_monoinsaturadas: 10.5 g`, `646` `grasas_poliinsaturadas: 6.4 g`, `269` `azucares_totales: 54.7 g`, `fructosa: 0 g` since `173561` carbohydrates are 100% lactose `[213] 55.5 g`, `221` `alcohol: 0 g`, `262` `cafeina: 0 mg`).
  - Vitamins (`vitamina_a: 473 µg` RAE, `vitamina_d: 7.9 µg`, `vitamina_e: 5.29 mg`, `vitamina_k: 42.1 µg`, `vitamina_c: 47.3 mg`, `vitamina_b1: 0.526 mg`, `vitamina_b2: 0.789 mg`, `vitamina_b3: 5.52 mg`, `vitamina_b5: 2.37 mg`, `vitamina_b6: 0.316 mg`, `vitamina_b9: 134 µg` DFE, `vitamina_b12: 1.32 µg`), `colina` (`64 mg`), and minerals (`calcio: 410 mg`, `fosforo: 221 mg`, `magnesio: 32 mg`, `sodio: 126 mg`, `potasio: 552 mg`, `hierro: 9.47 mg`, `zinc: 3.94 mg`, `cobre: 0.473 mg`, `manganeso: 0.026 mg`, `selenio: 11.6 µg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`115 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 485`, `TDS 767`, *"Baby food, infant formula, milk-based, powdered"*, `n = 2`, FDA 2019–2020, range `100–130 µg`; Canadian Similac Advance spec lists `76.8 µg/100 g`).
  - `cloruro` (`333 mg`), `vitamina_b7` (`22.5 µg`), `mioinositol` (`122.8 mg`): Official Health Canada regulatory nutrition panel for **Similac® Advance® Powder** (`10.59 g` protein, `511 kcal`, `54.8 g` carbohydrate, `28.66 g` fat — aligns within `-2.8%` protein and `-2.1%` energy of USDA `173561`).
- **Omitted Keys (23 — Zero Fabrication Policy):**
  - `histidina`–`tirosina` (16 amino acids), `taurina`, `l_carnitina`: Absent from USDA `173561` (and other SR Legacy powdered Stage 1 infant formulas); not directly published per 100 g on the matched Health Canada Similac Advance Powder label.
  - `molibdeno`: Untracked in USDA `173561` and manufacturer label.
  - `grasas_trans`: Trace ruminant milkfat trans isomers possible (`colesterol: 14 mg`), unquantified in `173561`.
  - `azucares_anadidos`: Infant formulas are exempt from FDA Added Sugars labeling and pharmaceutical vs intrinsic dairy lactose classification varies.
  - `purinas`, `oxalatos`: Milk-based Stage 1 formulas contain fortified nucleotides (Fukuuchi et al., 2022/2023) without a direct quantitative assay on powdered `173561`, and `oxalatos` lack a direct powdered-formula IC assay.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `2.25 + 10.9 + 54.7 + 28.9 = 96.75 g` (+ `3.26 g` ash = `100.01 g`); `carbohidratos (54.7) >= fibra_total (0)`.
  - Atwater = `522.5 kcal` (matches `522 kcal`).

---

## `pure_infantil_manzana_sin_azucar` — Puré infantil de manzana (envasado, sin azúcar añadido) (`Alimentos infantiles y fórmulas` / `Papillas y purés infantiles`, 100 g edible portion)
- **Last verified:** 2026-12-02
- **Coverage:** `48 / 69` food keys (`37` non-zero + `11` verified zeros + `21` omitted; `solidos_totales` computed as `11.40 g`).
- **Tier 1 (Primary Base & Foundation Cross-Fill):**
  - Primary base: USDA FoodData Central SR Legacy `FDC 173512` / NDB `03116` (*"Babyfood, fruit, applesauce, strained"*): proximates (`agua: 88.6 g`, `energia: 41 kcal`, `proteinas: 0.2 g`, `carbohidratos: 10.8 g`, `grasas_totales: 0.2 g`, `fibra_total: 1.7 g`), fatty acids (`619` `omega_3_ala: 0.012 g`, `618` `omega_6_la: 0.048 g`, `ara: 0`, `epa: 0`, `dha: 0`), vitamins (`vitamina_a: 1 µg` RAE, `vitamina_d: 0`, `vitamina_e: 0.6 mg`, `vitamina_k: 0.5 µg`, `vitamina_c: 38.3 mg`, `vitamina_b1: 0.012 mg`, `vitamina_b2: 0.028 mg`, `vitamina_b3: 0.061 mg`, `vitamina_b5: 0.11 mg`, `vitamina_b6: 0.031 mg`, `vitamina_b9: 2 µg` DFE, `vitamina_b12: 0`), `colina` (`3.4 mg`), minerals (`calcio: 4 mg`, `fosforo: 7 mg`, `magnesio: 3 mg`, `sodio: 0 mg`, `potasio: 71 mg`, `hierro: 0.22 mg`, `zinc: 0.02 mg`, `cobre: 0.038 mg`, `selenio: 0.3 µg`), and non-essentials (`grasas_saturadas: 0.032 g`, `colesterol: 0 mg`, `grasas_monoinsaturadas: 0.008 g`, `grasas_poliinsaturadas: 0.056 g`, `azucares_totales: 9.87 g`, `alcohol: 0 g`, `cafeina: 0 mg`).
  - Foundation Foods `FDC 2346414` (*"Applesauce, unsweetened, with added vitamin C"*, `n = 8` analytical samples; `agua = 87.1 g` within `1.5 g` / `1.7%` and `Sugars = 9.66 g` within `2.1%` of `173512`): `fructosa` (`5.86 g`), `manganeso` (`0.037 mg`), `vitamina_b7` (`0 µg`, `8/8` samples `0`, consistent with UK CoFID `14-320` `Tr`), and `oxalatos` (`0 mg`, `[245] Oxalic acid = 0 mg` across all `8` analytical samples; clinical Holmes/Harvard lists ~`0.8 mg/100 g`).
  - SR Legacy `FDC 167772` & unsweetened product definition: `grasas_trans: 0 g` (unhydrogenated fruit puree) and `azucares_anadidos: 0 g` (no added sugar).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 122`, NDB `03117` / `TDS 225`, *"Baby food, applesauce"*, `n = 15`, `Mean = 0 µg/100 g`, `Min = 0, Max = 0.2 µg`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` confirmed undetectable (`0`) across all 48 tested plant foods.
- **Omitted Keys (21 — Zero Fabrication Policy):**
  - `histidina`–`tirosina` (16 amino acids): Absent in `173512` and `2346414`; SR Legacy `167772` (`proteinas = 0.17 g`) differs by `-15%` from `173512` (`0.2 g`).
  - `cloruro`, `molibdeno`, `l_carnitina`, `mioinositol`: No validated quantitative assay for commercial baby applesauce puree.
  - `purinas`: Apples/applesauce were not assayed in Kaneko et al. (2014) primary HPLC tables.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `88.6 + 0.2 + 10.8 + 0.2 = 99.8 g` (+ `0.2 g` ash = `100.0 g`); `carbohidratos (10.8) >= fibra_total (1.7)`.
  - Fiber-adjusted Atwater = `42.4 kcal` (within `3.4%` of `41 kcal`).

