# 70-Nutrient Schema, IDs & Unit Conversions

All keys inside `composicion` in `public/assets/data/foods.json` MUST use the exact `id` and base `unidad` from `src/app/data/nutrients.json` per **100 g edible portion** (`69` food keys + auto-computed `solidos_totales`).

## 1. Peso Total (2 items — 1 food key)
- `agua` — `Agua` (`g`)
- *(Omit `solidos_totales` in `foods.json` — automatically computed as `peso - agua`)*

## 2. Macronutrientes (27 items)

### Principales (4)
- `energia` — `Energía` (`kcal`) *(If only kJ is given: `kJ / 4.184`)*
- `proteinas` — `Proteínas` (`g`)
- `carbohidratos` — `Carbohidratos` (`g`) *(Total carbs by difference = available + fiber)*
- `grasas_totales` — `Grasas totales` (`g`)

### Componentes de proteínas — Aminoácidos esenciales (9)
*(USDA reports in `g/100 g` → multiply by `1000` for `mg`)*
- `histidina` — `Histidina` (`mg`)
- `isoleucina` — `Isoleucina` (`mg`)
- `leucina` — `Leucina` (`mg`)
- `lisina` — `Lisina` (`mg`)
- `metionina` — `Metionina` (`mg`)
- `fenilalanina` — `Fenilalanina` (`mg`)
- `treonina` — `Treonina` (`mg`)
- `triptofano` — `Triptófano` (`mg`)
- `valina` — `Valina` (`mg`)

### Componentes de proteínas — Aminoácidos condicionalmente esenciales (8)
*(USDA reports in `g/100 g` → multiply by `1000` for `mg`)*
- `arginina` — `Arginina` (`mg`)
- `cisteina` — `Cisteína` (`mg`) *(USDA: `Cystine`)*
- `glutamina` — `Glutamina` (`mg`) *(ONLY from non-hydrolytic assays separating Gln from Glu; NEVER use USDA `Glutamic acid`)*
- `glicina` — `Glicina` (`mg`)
- `prolina` — `Prolina` (`mg`)
- `serina` — `Serina` (`mg`)
- `taurina` — `Taurina` (`mg`) *(Tier 3 HPLC assays; true `0` only if analytically confirmed absent)*
- `tirosina` — `Tirosina` (`mg`)

### Componentes de grasas totales — Ácidos grasos esenciales (2)
- `omega_3_ala` — `Omega 3 (ácido alfa-linolénico)` (`g`) *(USDA `PUFA 18:3 n-3 c,c,c`)*
- `omega_6_la` — `Omega 6 (ácido linoleico)` (`g`) *(USDA `PUFA 18:2 n-6 c,c`)*

### Componentes de grasas totales — Ácidos grasos condicionalmente esenciales (3)
*(USDA reports in `g/100 g` → multiply by `1000` for `mg`)*
- `ara` — `ARA (ácido araquidónico)` (`mg`) *(USDA `PUFA 20:4` in animal foods)*
- `epa` — `EPA (ácido eicosapentaenoico)` (`mg`) *(USDA `PUFA 20:5 n-3`)*
- `dha` — `DHA (ácido docosahexaenoico)` (`mg`) *(USDA `PUFA 22:6 n-3`)*

### Componentes de carbohidratos (1)
- `fibra_total` — `Fibra total` (`g`) *(USDA `Fiber, total dietary`; must be `<= carbohidratos`)*

## 3. Micronutrientes (29 items)

### Vitaminas liposolubles (4)
- `vitamina_a` — `Vitamina A` (`µg`) *(RAE)*
- `vitamina_d` — `Vitamina D` (`µg`) *(`IU / 40` if only IU reported)*
- `vitamina_e` — `Vitamina E` (`mg`) *(alpha-tocopherol)*
- `vitamina_k` — `Vitamina K` (`µg`) *(Phylloquinone K1 baseline; K2 only if validated & logged in foods-provenance.md)*

### Vitaminas hidrosolubles (9)
- `vitamina_c` — `Vitamina C` (`mg`)
- `vitamina_b1` — `Vitamina B1 (tiamina)` (`mg`)
- `vitamina_b2` — `Vitamina B2 (riboflavina)` (`mg`)
- `vitamina_b3` — `Vitamina B3 (niacina)` (`mg`) *(Preformed niacin in food tables)*
- `vitamina_b5` — `Vitamina B5 (ácido pantoténico)` (`mg`)
- `vitamina_b6` — `Vitamina B6 (piridoxina)` (`mg`)
- `vitamina_b7` — `Vitamina B7 (biotina)` (`µg`)
- `vitamina_b9` — `Vitamina B9 (folato)` (`µg`) *(DFE / EFD)*
- `vitamina_b12` — `Vitamina B12 (cobalamina)` (`µg`)

### Minerales — Macrominerales (6)
- `calcio` — `Calcio (Ca)` (`mg`)
- `fosforo` — `Fósforo (P)` (`mg`)
- `magnesio` — `Magnesio (Mg)` (`mg`)
- `sodio` — `Sodio (Na)` (`mg`)
- `potasio` — `Potasio (K)` (`mg`)
- `cloruro` — `Cloruro (Cl)` (`mg`)

### Minerales — Oligoelementos (7)
- `hierro` — `Hierro (Fe)` (`mg`)
- `zinc` — `Zinc (Zn)` (`mg`)
- `cobre` — `Cobre (Cu)` (`mg`)
- `manganeso` — `Manganeso (Mn)` (`mg`)
- `selenio` — `Selenio (Se)` (`µg`)
- `yodo` — `Yodo (I)` (`µg`)
- `molibdeno` — `Molibdeno (Mo)` (`µg`)

### Nutrientes condicionalmente esenciales tipo vitamina (2)
- `l_carnitina` — `L-Carnitina` (`mg`)
- `mioinositol` — `Mioinositol` (`mg`) *(Free/bioavailable myo-inositol only; exclude phytate IP6)*

### Nutriente esencial tipo vitamina (1)
- `colina` — `Colina` (`mg`)

## 4. Nutrientes no esenciales (12 items)

### Lípidos con límite máximo (3)
- `grasas_saturadas` — `Grasas saturadas` (`g`) *(USDA `606`, `Fatty acids, total saturated`)*
- `grasas_trans` — `Grasas trans` (`g`) *(USDA `605`, `Fatty acids, total trans`)*
- `colesterol` — `Colesterol` (`mg`) *(USDA `601`, `Cholesterol`)*

### Grasas insaturadas (referencia saludable) (2)
- `grasas_monoinsaturadas` — `Grasas monoinsaturadas` (`g`) *(USDA `645`, `Fatty acids, total monounsaturated`)*
- `grasas_poliinsaturadas` — `Grasas poliinsaturadas totales` (`g`) *(USDA `646`, `Fatty acids, total polyunsaturated`)*

### Azúcares con límite máximo (3)
- `azucares_totales` — `Azúcares totales` (`g`) *(USDA `269`/`269.3`, `Sugars, total`)*
- `azucares_anadidos` — `Azúcares añadidos` (`g`) *(USDA `539`, `Sugars, added`)*
- `fructosa` — `Fructosa` (`g`) *(USDA `212`, `Fructose`)*

### Alcohol y estimulantes (2)
- `alcohol` — `Alcohol (etanol)` (`g`) *(USDA `221`, `Alcohol, ethyl`; contributes `7 kcal/g`)*
- `cafeina` — `Cafeína` (`mg`) *(USDA `262`, `Caffeine`)*

### Control renal y úrico (2)
- `purinas` — `Purinas` (`mg`) *(Peer-reviewed HPLC purine base tables; omit unless verified)*
- `oxalatos` — `Oxalatos` (`mg`) *(Peer-reviewed total oxalate tables; omit unless verified)*

## 5. Quick Unit Conversions
- `g` → `mg`: multiply by `1000`
- `mg` → `µg`: multiply by `1000`
- `kJ` → `kcal`: divide by `4.184`
- `Vitamina D IU` → `µg`: divide by `40`
- `Vitamina E IU (natural d-alpha-tocopherol)` → `mg`: multiply by `0.67` (synthetic dl-alpha: `0.45`)
- `Retinol IU` → `µg RAE`: multiply by `0.3` (food beta-carotene IU → `µg RAE`: divide by `20`)
