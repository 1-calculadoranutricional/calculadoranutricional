# Foods Composition Provenance Log (`public/assets/data/foods.json`)

Every food entry researched and completed via `food-composition-research` MUST be logged here with exact database IDs, primary/secondary sources, omitted keys, and clinical/analytical notes.

---

## `huevo_entero_crudo` — Huevo entero crudo (`Huevos`, 100 g edible portion)
- **Last verified:** 2026-12-01
- **Coverage:** `55 / 57` food keys (`52` non-zero + `3` verified zeros + `2` omitted; `solidos_totales` computed as `23.85 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 171287` / NDB `01123` (*"Egg, whole, raw, fresh"*):
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos`, `grasas_totales`, `fibra_total: 0`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx`).
  - Fatty acid isomers (`851` ALA, `675` LA, `620` ARA, `629` EPA `0`, `621` DHA).
  - Vitamins (`vitamina_a` RAE, `vitamina_d`, `vitamina_e`, `vitamina_k` K1, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9` DFE, `vitamina_b12`), `colina`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
  - *Foundation Foods cross-check (`FDC 748967`):* Confirmed `cobre`, `manganeso`, and `vitamina_b3` reported as `0` in `748967` were analytical LOQ/incomplete-batch zeros rather than true absence; SR Legacy `171287` values retained.
- **Tier 2 (Gap Filling):**
  - `yodo` (`49.2 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods (`DB_ID 353`, NDB `01123`; consistent with `FDC 748967` = `49.1 µg`).
  - `cloruro` (`180 mg`) & `vitamina_b7` (`19.5 µg`): UK CoFID / McCance & Widdowson (`12-937`, *"Eggs, chicken, whole, raw"* — UK DH *Nutrient Analysis of Eggs*).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`553 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (`4.4%` of total egg protein derived from gene sequencing data: `0.044 × 12.56 g = 553 mg`).
  - `taurina` (`1.26 mg`): Saito et al. (1997), HPLC with on-column fluorescence derivatization in whole chicken egg (`1.26 ± 0.15 mg/100 g`).
  - `mioinositol` (`9 mg`): Clements & Darnell (1980), *AJCN* Table 1, raw whole eggs (`0.09 mg/g`).
- **Omitted Keys:**
  - `molibdeno`: Not quantified in USDA (`171287`/`748967`), FDA TDS, CoFID, NEVO, or Frida for raw whole chicken egg.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry*) assayed yolk (`0.8 mg/100 g`) and white (`0.3 mg/100 g`) separately without a direct whole-egg homogenate measurement; omitted per no-interpolation rule.
- **Bioavailability / Clinical Notes:**
  - Raw egg white contains active **avidin**, which binds biotin (`19.5 µg`) and reduces intestinal absorption unless cooked.
  - USDA `171287` reports phylloquinone (`K1: 0.3 µg`); egg yolk also contains unquantified menaquinone-4 (`K2`), omitted under the `K1` baseline rule until paired with a validated `K1+K2` assay.

---

## `arroz_blanco_cocido` — Arroz blanco cocido (`Cereales`, 100 g edible portion)
- **Last verified:** 2026-12-01
- **Coverage:** `54 / 57` food keys (`44` non-zero + `10` verified zeros + `3` omitted; `solidos_totales` computed as `31.56 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 169757` / NDB `20445` (*"Rice, white, long-grain, regular, unenriched, cooked without salt"*):
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos` total by difference, `grasas_totales`, `fibra_total`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx`).
  - Fatty acids (`619` `omega_3_ala` with GLA absent, `618` `omega_6_la`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Unenriched/unsalted vitamins (`vitamina_a: 0`, `vitamina_d: 0`, `vitamina_e`, `vitamina_k: 0`, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9` DFE, `vitamina_b12: 0`), `colina`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio`, `potasio`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
  - *Enrichment note:* Unenriched USDA `169757` was chosen over enriched `168878` to reflect natural polished white rice without US synthetic fortification (`vitamina_b1`, `vitamina_b3`, `vitamina_b9` folic acid, `hierro`) and explicitly cooked without salt (`sodio: 1 mg`).
- **Tier 2 (Gap Filling):**
  - `yodo` (`0.2 µg`): USDA, FDA & ODS-NIH Database for the Iodine Content of Common Foods, Release 4 (Oct 2024, `DB_ID 40`, NDB `20051`, *"Rice, white, enriched, cooked"*, `n = 34`, FDA TDS 2016–2020; consistent with UK CoFID `11-862` `Tr`).
  - `cloruro` (`84 mg`) & `vitamina_b7` (`0.4 µg`): UK CoFID 2021 / McCance & Widdowson (`11-862`, *"Rice, white, long grain, boiled in unsalted water"*, 10 samples, LGC *Nutrient survey of flours and grains, 2005*; `Water = 68.2 g` and `Protein = 2.8 g` align within `±5%` with USDA `169757`). Note that cooking water contributes to `cloruro` (`84 mg` boiled vs `46 mg` raw `11-861`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`299 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (PMC3249386 — `11.1%` of total white rice protein derived from gene sequencing data: `0.111 × 2.69 g = 299 mg`; Table 2 raw at `2.7 g` protein = `301 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including cereal grains/rice.
- **Omitted Keys:**
  - `molibdeno`: Untracked in USDA `169757`, UK CoFID `11-862`, and Danish Frida. While NIH ODS cites `13 µg` per ½-cup serving from FDA TDS, a direct per-100 g unenriched TDS mean was not accessible for verification; omitted per Zero Fabrication Policy.
  - `l_carnitina`: No direct analytical assay on cooked white rice homogenate; Demarquoy et al. (2004, *Food Chemistry*) and Seline & Johein (2007, *Food Chemistry*) report raw rice at undetectable/trace (`0–0.1 mg/kg`) levels.
  - `mioinositol`: Clements & Darnell (1980, *AJCN*) reported `15–17 mg/100 g` for cooked white rice using `6 N HCl` acid hydrolysis, which cleaves phytate-bound `IP6` (`~100–300 mg/100 g` dry polished rice) into myo-inositol; omitted per strict free/bioavailable myo-inositol rule.
- **Bioavailability / Analytical Notes:**
  - Unfortified polished white rice has minimal phytic acid (`0.1–0.3%` dry weight) compared with brown rice, and naturally contains `0 µg` vitamin B12, `0 mg` vitamin C, `0 µg` vitamin D, and `0 mg` long-chain PUFAs (`ara`, `epa`, `dha`).

---

## `arroz_blanco_crudo` — Arroz blanco crudo (`Cereales`, 100 g edible portion)
- **Last verified:** 2026-12-01
- **Coverage:** `54 / 57` food keys (`46` non-zero + `8` verified zeros + `3` omitted; `solidos_totales` computed as `88.81 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central Foundation Foods `FDC 2512381` (*"Rice, white, long grain, unenriched, raw"*, published 2023-04-20, `n = 8` analytical samples) + SR Legacy `FDC 169756` / NDB `20444` (*"Rice, white, long-grain, regular, raw, unenriched"*) for gaps:
  - From Foundation `2512381`: `agua` (`11.19 g`), `proteinas` (`7.04 g`), `carbohidratos` (`80.31 g` total by difference), `grasas_totales` (`1.03 g`), `fibra_total` (`0.15 g`, AOAC 991.43 nutrient `291`; note `2512381` also lists `2.771 g` under AOAC 2011.25 resistant-starch-inclusive method `293`), unenriched vitamins (`vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b6`), and minerals (`calcio`, `fosforo`, `magnesio`, `sodio: 0.46 mg`, `potasio`, `hierro: 0.141 mg`, `zinc`, `cobre`, `manganeso`, `selenio`, `molibdeno: 64.18 µg`).
  - From SR Legacy `169756` (`agua = 11.62 g`, `proteinas = 7.13 g`, moisture/protein within `0.43 g` / `1.3%` of `2512381`): `energia` (`365 kcal`, matching `2512381` between Atwater General `358.7` and Specific `369.6 kcal`), all 15 standard proteinogenic amino acids (`501–518` excluding `515` Glutamic acid `Glx`), fatty acids (`851` ALA `0.031 g`, `675` LA `0.146 g`, `ara: 0`, `epa: 0`, `dha: 0`), vitamins (`vitamina_a: 0`, `vitamina_d: 0`, `vitamina_e: 0.11`, `vitamina_k: 0.1` phylloquinone K1, `vitamina_c: 0`, `vitamina_b5: 1.014`, `vitamina_b9: 8` DFE, `vitamina_b12: 0`), and `colina` (`5.8 mg`).
  - *Enrichment note:* Unenriched `2512381`/`169756` selected so `hierro`, `vitamina_b1`, `vitamina_b3`, and `vitamina_b9` reflect unfortified polished dry white rice without added salt (`sodio: 0.46 mg`).
- **Tier 2 (Gap Filling & LOQ Verification):**
  - `cloruro` (`46 mg`) & `vitamina_b7` (`1.6 µg`): UK CoFID 2021 / McCance & Widdowson (`11-861`, *"Rice, white, long grain, raw"*, 10 samples, 9 products, LGC *Nutrient survey of flours and grains, 2005*; `Water = 11.3 g`, `Protein = 6.7 g`, `Sodium = 1 mg` — matches `2512381` within `0.11 g` moisture and `-4.8%` protein).
  - *Biotin suspicious-zero check:* Foundation `2512381` reported `Biotin = 0 µg` (`n = 8`), whereas CoFID `11-861` measured `1.6 µg` (consistent with `arroz_blanco_cocido` `11-862` = `0.4 µg`) and Danish Frida `1252` (*"Ris, polerede, rå"*) measured `3 µg`. Following the Foundation LOQ `0` rule and internal raw-vs-cooked consistency, UK CoFID `11-861` (`1.6 µg`) was retained.
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`781 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* (PMC3249386 — white rice protein contains `11.1%` glutamine from gene-sequencing data: `0.111 × 7.0389 g = 781 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including cereal grains/rice.
- **Omitted Keys:**
  - `yodo`: Absent in USDA `2512381`/`169756` and USDA-FDA-ODS Iodine Database Release 4 (Oct 2024 has cooked `20051 = 0.2 µg` and dry rice baby cereal `= 0 µg`, no raw polished white rice grain entry); UK CoFID `11-861` reports unquantified `Tr`; DTU Frida `1252` (`2.2 µg`) fails the `±5%` protein alignment threshold (`8.4 g` vs `7.04 g`, `+19.3%`) and diverges sharply on `calcio`/`hierro`. Omitted per Zero Fabrication Policy.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry* 86:137–142) and Knüttel-Gustavsen & Harmeyer (2007, *Food Chemistry* 105:793–804) show cereal grains/rice at negligible/undetectable trace levels without an explicit validated quantitative per-100 g raw polished white rice value in the consulted primary records; omitted per Zero Fabrication Policy.
  - `mioinositol`: Clements & Darnell (1980, *AJCN*) used `6 N HCl` acid hydrolysis, which cleaves phytate-bound `IP6` in raw rice into free myo-inositol; omitted per strict free/bioavailable myo-inositol rule.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `11.19 + 7.04 + 80.31 + 1.03 = 99.57 g` (+ `0.425 g` ash = `100.0 g`); `carbohidratos (80.31) >= fibra_total (0.15)`.
  - Fiber-adjusted Atwater = `358.4 kcal` (within `1.8%` of `365 kcal`).

---

## `soja_texturizada` — Soja texturizada (`Legumbres`, 100 g edible dry portion)
- **Last verified:** 2026-12-01
- **Coverage:** `51 / 57` food keys (`44` non-zero + `7` verified zeros + `6` omitted; `solidos_totales` computed as `92.75 g`).
- **Tier 1 (Primary Base):** USDA FoodData Central SR Legacy `FDC 174275` / NDB `16117` (*"Soy flour, defatted"*):
  - *Selection rationale:* Commercial unfortified *soja texturizada* (dry textured vegetable protein / TVP) is extruded 100% defatted soy flour (`agua = 7.25 g`, `proteinas = 51.5 g`, `carbohidratos = 33.9 g`, `fibra_total = 17.5 g`, `grasas_totales = 1.22 g`, `ash = 6.15 g`), and FSANZ AFCD Release 3 (`F009147 Textured vegetable protein/soy granules`) defines dry TVP as a defatted soy flour product with identical proximates (`7.2 g` moisture, `51.5 g` protein, `1.2 g` fat). In contrast, USDA `FDC 174268` / NDB `16106` (*"Meat extender"*, `41.7 g` protein, `13.1 g` ash) is a synthetically fortified blend (`vitamina_b12 = 6.0 µg`, `vitamina_b3 = 22.0 mg`) with fewer measured micronutrients (`43` vs `49` mapped keys).
  - Proximates (`agua`, `energia`, `proteinas`, `carbohidratos` total by difference, `grasas_totales`, `fibra_total`).
  - Essential & conditionally essential amino acids (`501–518`, `g × 1000 → mg`, excluding `515` Glutamic acid `Glx = 9110 mg`).
  - Fatty acids (`619` `omega_3_ala = 0.063 g` with GLA `685` absent, `618` `omega_6_la = 0.47 g`, `ara: 0`, `epa: 0`, `dha: 0`).
  - Unfortified vitamins (`vitamina_a = 2 µg RAE`, `vitamina_d: 0`, `vitamina_e = 0.12 mg`, `vitamina_k = 4.1 µg` phylloquinone K1, `vitamina_c: 0`, `vitamina_b1`, `vitamina_b2`, `vitamina_b3` preformed, `vitamina_b5`, `vitamina_b6`, `vitamina_b9 = 305 µg` DFE, `vitamina_b12: 0`), `colina = 11.3 mg`, and minerals (`calcio`, `fosforo`, `magnesio`, `sodio = 20 mg`, `potasio = 2380 mg`, `hierro`, `zinc`, `cobre`, `manganeso`, `selenio`).
- **Tier 3 (Peer-Reviewed Analytical Literature):**
  - `glutamina` (`4687 mg`): Lenders et al. (2009), *European Journal of Clinical Nutrition* `63(12):1433–1439` (`PMC3249386` — gene-sequencing soy protein data reports `9.1%` glutamine of total soy protein: `0.091 × 51.5 g = 4686.5 mg → 4687 mg`).
  - `taurina` (`0 mg`): Laidlaw, Grosvenor & Kopple (1990), *JPEN* `14(2):183–188` (*"The taurine content of common foodstuffs"*), confirmed undetectable (`0`) across all 48 tested plant foods including soy/legumes.
- **Omitted Keys (Zero Fabrication Policy):**
  - `vitamina_b7`: Untracked in USDA `174275`/`174268` and AFCD `F009147`. UK CoFID `11-898` (*Flour, soya*, `14.0 µg`, `Protein 34.3 g, Fat 22.4 g`), `13-115` (*Beans, soya, dried, raw*, `65.0 µg`), AFCD `F000458` (`3.8 µg`), and Staggs et al. (2004, *J. Food Comp. Anal.* `17:767–776`, whole soybeans `19.3 µg`) correspond to full-fat soy flour or whole soybeans (`Protein 31.3–36.5 g, Fat 18.6–22.4 g`), failing the `±5%` composition alignment rule against dry defatted soy flour (`Protein 51.5 g, Fat 1.22 g`).
  - `cloruro`: Untracked in USDA `174275`/`174268` and AFCD `F009147`; UK CoFID `11-898` (`81 mg`) is full-fat soya flour (`Protein 34.3 g, Fat 22.4 g`), and manufacturer TVP datasheets only list `< 100 mg/100 g` bounds without a direct quantitative assay.
  - `yodo`: Absent in USDA `174275`/`174268` and USDA-FDA-ODS Iodine Database Release 4 (Oct 2024 has soy sauce, tofu `0 µg`, soy milk, veggie burger, and infant formula, with no dry soy flour or TVP entry); UK CoFID `11-898` lists `Tr`; AFCD `F009147` (`2.3 µg`) explicitly states it imputed iodine from hydrated firm tofu (`F009176`, `74.5 g` water), failing dry-state alignment.
  - `molibdeno`: Untracked in USDA `174275`/`174268`, UK CoFID, and DTU Frida. Although AFCD `F009147` lists `68 µg`, its Food Details metadata states remaining unanalyzed nutrients (including `Mo`) were imputed from hydrated firm tofu (`F009176`, `74.5 g` moisture, `12.8 g` protein) rather than measured on dry TVP/defatted soy flour (`7.25 g` moisture, `51.5 g` protein). Omitted per Zero Fabrication Policy.
  - `l_carnitina`: Demarquoy et al. (2004, *Food Chemistry* `86:137–142`) and Seline & Johein (2007, *Food Chemistry* `105:793–804`) confirm plant legumes contain negligible/undetectable carnitine, without a validated quantitative per-100 g assay for dry defatted soy flour / TVP.
  - `mioinositol`: Soybeans and defatted soy flour contain abundant phytic acid (`IP6`, ~1–2% dry weight), and acid-hydrolysis protocols cleave `IP6` into free myo-inositol; no validated free/bioavailable-only myo-inositol dataset per `100 g` dry defatted soy flour / TVP was available.
- **Mass & Energy Cross-Checks:**
  - Mass balance: `7.25 + 51.5 + 33.9 + 1.22 = 93.87 g` (+ `6.15 g` ash = `100.02 g`); `carbohidratos (33.9) >= fibra_total (17.5)`.
  - Fiber-adjusted Atwater = `317.6 kcal` (within `2.9%` of USDA `327 kcal`; USDA soybean-specific Atwater factors yield `326.9 kcal`).
