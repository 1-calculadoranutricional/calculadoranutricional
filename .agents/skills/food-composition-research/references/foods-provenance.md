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
