#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const rootDir = resolve(import.meta.dirname, '../../../..');
const nutrientsPath = resolve(rootDir, 'src/app/data/nutrients.json');
const nutrientsDataPath = resolve(rootDir, 'src/app/data/nutrients.data.ts');
const foodsPath = resolve(rootDir, 'public/assets/data/foods.json');

const nutrientsJson = JSON.parse(readFileSync(nutrientsPath, 'utf8'));
const nutrientsDataTs = readFileSync(nutrientsDataPath, 'utf8');
const foodsJson = JSON.parse(readFileSync(foodsPath, 'utf8'));

// Dynamically extract CATEGORIAS and CATEGORIAS_ESTRUCTURA from src/app/data/nutrients.data.ts (single source of truth)
const catBlockMatch = nutrientsDataTs.match(/export const CATEGORIAS:\s*string\[\]\s*=\s*\[([\s\S]*?)\];/);
const VALID_CATEGORIES = new Set(
  catBlockMatch
    ? [...catBlockMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
    : [],
);

const structBlockMatch = nutrientsDataTs.match(
  /export const CATEGORIAS_ESTRUCTURA:\s*CategoriaGrupo\[\]\s*=\s*\[([\s\S]*?)\];/,
);
const VALID_SUBCATEGORIES = new Map();
if (structBlockMatch) {
  const entryRegex = /categoria:\s*'([^']+)'[\s\S]*?subcategorias:\s*\[([\s\S]*?)\]/g;
  for (const m of structBlockMatch[1].matchAll(entryRegex)) {
    const subs = new Set([...m[2].matchAll(/'([^']+)'/g)].map((s) => s[1]));
    VALID_SUBCATEGORIES.set(m[1], subs);
  }
}

const nutrientMap = new Map();
const canonicalOrder = new Map();
let orderIndex = 0;
function collectNutrients(node) {
  if (Array.isArray(node)) {
    for (const n of node) {
      nutrientMap.set(n.id, n);
      if (n.id !== 'solidos_totales') {
        canonicalOrder.set(n.id, orderIndex++);
      }
    }
  } else if (node && typeof node === 'object') {
    for (const v of Object.values(node)) {
      collectNutrients(v);
    }
  }
}
collectNutrients(nutrientsJson);

const PROTEINOGENIC_AMINO_IDS = [
  'histidina',
  'isoleucina',
  'leucina',
  'lisina',
  'metionina',
  'fenilalanina',
  'treonina',
  'triptofano',
  'valina',
  'arginina',
  'cisteina',
  'glutamina',
  'glicina',
  'prolina',
  'serina',
  'tirosina',
];
const ALL_AMINO_IDS = [...PROTEINOGENIC_AMINO_IDS, 'taurina'];

const MINERAL_MG_IDS = [
  'calcio',
  'fosforo',
  'magnesio',
  'sodio',
  'potasio',
  'cloruro',
  'hierro',
  'zinc',
  'cobre',
  'manganeso',
];
const MINERAL_UG_IDS = ['selenio', 'yodo', 'molibdeno'];

const ANIMAL_NO_FIBER_CATEGORIES = new Set(['Carnes', 'Huevos', 'Pescados y mariscos']);
const PLANT_WHOLE_CATEGORIES = new Set([
  'Frutas',
  'Verduras',
  'Legumbres',
  'Frutos secos y semillas',
  'Tubérculos y raíces',
  'Hongos y algas',
]);

// Suspicious 1000x unit-slippage ceilings for non-supplement whole foods
const TRACE_CEILINGS = {
  vitamina_a: { max: 50000, unit: 'µg' },
  vitamina_d: { max: 500, unit: 'µg' },
  vitamina_k: { max: 10000, unit: 'µg' },
  vitamina_b7: { max: 5000, unit: 'µg' },
  vitamina_b9: { max: 5000, unit: 'µg' },
  vitamina_b12: { max: 500, unit: 'µg' },
  selenio: { max: 5000, unit: 'µg' },
  yodo: { max: 50000, unit: 'µg' },
  molibdeno: { max: 5000, unit: 'µg' },
  cobre: { max: 50, unit: 'mg' },
  manganeso: { max: 100, unit: 'mg' },
};

function normalizeNameKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const targetId = process.argv[2];

if (!Array.isArray(foodsJson)) {
  console.error('ERROR: foods.json must be an array.');
  process.exit(1);
}

const seenIds = new Set();
const seenNames = new Set();
let errors = 0;
let warnings = 0;

for (const [idx, food] of foodsJson.entries()) {
  const isTarget = !targetId || targetId === 'all' || food.id === targetId;
  const label = `${food.nombre || '(sin nombre)'} [${food.id || `#${idx}`}]`;

  // Catalog-wide uniqueness must always be tracked even when validating a single food id
  if (!food.id || typeof food.id !== 'string') {
    if (isTarget) {
      console.error(`ERROR ${label}: missing string id`);
      errors++;
    }
  } else {
    if (isTarget && !/^[a-z0-9_]+$/.test(food.id)) {
      console.error(`ERROR ${label}: id "${food.id}" must match /^[a-z0-9_]+$/`);
      errors++;
    }
    if (seenIds.has(food.id)) {
      if (isTarget) {
        console.error(`ERROR ${label}: duplicate id "${food.id}"`);
        errors++;
      }
    } else {
      seenIds.add(food.id);
    }
  }

  if (!food.nombre || typeof food.nombre !== 'string' || !food.nombre.trim()) {
    if (isTarget) {
      console.error(`ERROR ${label}: missing nombre`);
      errors++;
    }
  } else {
    const nameKey = normalizeNameKey(food.nombre);
    if (seenNames.has(nameKey)) {
      if (isTarget) {
        console.error(`ERROR ${label}: duplicate normalized nombre "${food.nombre}"`);
        errors++;
      }
    } else {
      seenNames.add(nameKey);
    }
  }

  if (!isTarget) {
    continue;
  }

  if (!food.categoria) {
    console.warn(`WARN  ${label}: missing categoria`);
    warnings++;
  } else if (VALID_CATEGORIES.size > 0 && !VALID_CATEGORIES.has(food.categoria)) {
    console.error(`ERROR ${label}: invalid categoria "${food.categoria}" (not in nutrients.data.ts CATEGORIAS)`);
    errors++;
  }

  if (!food.subcategoria) {
    console.warn(`WARN  ${label}: missing subcategoria`);
    warnings++;
  } else {
    const validSubs = VALID_SUBCATEGORIES.get(food.categoria);
    if (!validSubs || !validSubs.has(food.subcategoria)) {
      console.error(
        `ERROR ${label}: invalid subcategoria "${food.subcategoria}" for categoria "${food.categoria}"`,
      );
      errors++;
    }
  }

  const comp = food.composicion;
  if (!comp || typeof comp !== 'object' || Array.isArray(comp)) {
    console.error(`ERROR ${label}: invalid composicion object`);
    errors++;
    continue;
  }

  let prevOrder = -1;
  let orderWarned = false;
  for (const [k, v] of Object.entries(comp)) {
    if (!nutrientMap.has(k)) {
      console.error(`ERROR ${label}: unknown nutrient id "${k}"`);
      errors++;
    } else if (k === 'solidos_totales') {
      console.warn(`WARN  ${label}: "solidos_totales" should be omitted (auto-calculated from peso - agua)`);
      warnings++;
    } else {
      const ord = canonicalOrder.get(k);
      if (!orderWarned && typeof ord === 'number') {
        if (ord < prevOrder) {
          console.warn(`WARN  ${label}: composicion keys are out of canonical nutrients.json order (at "${k}")`);
          warnings++;
          orderWarned = true;
        }
        prevOrder = ord;
      }
    }

    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      console.error(`ERROR ${label}: invalid value "${v}" for "${k}"`);
      errors++;
    }
  }

  const filledCount = Object.keys(comp).length;
  const agua = comp.agua ?? 0;
  const prot = comp.proteinas ?? 0;
  const carb = comp.carbohidratos ?? 0;
  const fat = comp.grasas_totales ?? 0;
  const alc = comp.alcohol ?? 0;
  const fiber = comp.fibra_total;
  const sugars = comp.azucares_totales;
  const addedSugars = comp.azucares_anadidos;
  const fructose = comp.fructosa;
  const kcal = comp.energia;

  if (agua > 100) {
    console.error(`ERROR ${label}: agua (${agua} g) > 100 g.`);
    errors++;
  }

  const mineralG =
    MINERAL_MG_IDS.reduce((s, id) => s + (typeof comp[id] === 'number' ? comp[id] / 1000 : 0), 0) +
    MINERAL_UG_IDS.reduce((s, id) => s + (typeof comp[id] === 'number' ? comp[id] / 1e6 : 0), 0);

  if (mineralG > 100) {
    console.error(`ERROR ${label}: mineral mass (${mineralG.toFixed(2)} g) > 100 g. Check mg/µg units.`);
    errors++;
  }

  const macroMass = agua + prot + carb + fat + alc;
  const totalMass = macroMass + mineralG;
  if (totalMass > 106) {
    console.error(
      `ERROR ${label}: mass balance > 106 g (${totalMass.toFixed(2)} g total; ${macroMass.toFixed(2)} g macros + ${mineralG.toFixed(2)} g minerals).`,
    );
    errors++;
  } else if (totalMass > 103) {
    console.warn(
      `WARN  ${label}: mass balance slightly above 103 g (${totalMass.toFixed(2)} g total). Verify moisture/macro consistency.`,
    );
    warnings++;
  } else if (filledCount >= 20 && totalMass < 90) {
    console.warn(
      `WARN  ${label}: low total mass for complete profile (${totalMass.toFixed(2)} g < 90 g). Check missing agua/macros or portion scaling.`,
    );
    warnings++;
  }

  // Carbohydrate partitioning
  if (typeof fiber === 'number' && typeof comp.carbohidratos === 'number' && fiber > carb + 0.01) {
    console.error(
      `ERROR ${label}: fibra_total (${fiber} g) > carbohidratos (${carb} g). carbohidratos must be TOTAL carbs (available + fiber).`,
    );
    errors++;
  }
  if (typeof sugars === 'number' && typeof comp.carbohidratos === 'number' && sugars > carb + 0.1) {
    console.error(
      `ERROR ${label}: azucares_totales (${sugars} g) > carbohidratos (${carb} g).`,
    );
    errors++;
  }
  if (typeof addedSugars === 'number' && typeof comp.carbohidratos === 'number' && addedSugars > carb + 0.1) {
    console.error(
      `ERROR ${label}: azucares_anadidos (${addedSugars} g) > carbohidratos (${carb} g).`,
    );
    errors++;
  }
  if (typeof fructose === 'number' && typeof comp.carbohidratos === 'number' && fructose > carb + 0.1) {
    console.error(
      `ERROR ${label}: fructosa (${fructose} g) > carbohidratos (${carb} g).`,
    );
    errors++;
  }
  if (typeof fiber === 'number' && typeof sugars === 'number' && typeof comp.carbohidratos === 'number') {
    const fibPlusSug = fiber + sugars;
    if (fibPlusSug > carb + 2.0) {
      console.error(
        `ERROR ${label}: fibra_total + azucares_totales (${fibPlusSug.toFixed(2)} g) exceeds carbohidratos (${carb} g) by > 2.0 g.`,
      );
      errors++;
    } else if (fibPlusSug > carb + 0.2) {
      console.warn(
        `WARN  ${label}: fibra_total + azucares_totales (${fibPlusSug.toFixed(2)} g) slightly exceeds carbohidratos (${carb} g) (USDA analytical pool difference).`,
      );
      warnings++;
    }
  }
  if (typeof addedSugars === 'number' && typeof sugars === 'number') {
    if (addedSugars > sugars + 0.2) {
      console.error(
        `ERROR ${label}: azucares_anadidos (${addedSugars} g) > azucares_totales (${sugars} g).`,
      );
      errors++;
    } else if (addedSugars > sugars + 0.05) {
      console.warn(
        `WARN  ${label}: azucares_anadidos (${addedSugars} g) > azucares_totales (${sugars} g).`,
      );
      warnings++;
    }
  }
  if (typeof fructose === 'number' && typeof sugars === 'number' && fructose > sugars + 0.05) {
    console.error(
      `ERROR ${label}: fructosa (${fructose} g) > azucares_totales (${sugars} g).`,
    );
    errors++;
  }

  // Fiber- and alcohol-adjusted Atwater sanity check
  if (typeof kcal === 'number' && (prot > 0 || carb > 0 || fat > 0 || alc > 0)) {
    const fiberG = typeof fiber === 'number' ? Math.min(carb, fiber) : 0;
    const availCarbG = Math.max(0, carb - fiberG);
    const atwater = prot * 4 + availCarbG * 4 + fiberG * 2 + fat * 9 + alc * 7;
    const diff = Math.abs(kcal - atwater);
    if (typeof fiber === 'number') {
      if (diff > Math.max(25, atwater * 0.25)) {
        console.error(
          `ERROR ${label}: energia (${kcal} kcal) diverges severely from fiber-adjusted Atwater (${atwater.toFixed(1)} kcal)`,
        );
        errors++;
      } else if (diff > Math.max(10, atwater * 0.1)) {
        console.warn(
          `WARN  ${label}: energia (${kcal} kcal) differs from fiber-adjusted Atwater (${atwater.toFixed(1)} kcal)`,
        );
        warnings++;
      }
    } else {
      if (diff > Math.max(40, atwater * 0.35)) {
        console.error(
          `ERROR ${label}: energia (${kcal} kcal) diverges severely from Atwater (${atwater.toFixed(1)} kcal)`,
        );
        errors++;
      } else if (diff > Math.max(15, atwater * 0.2)) {
        console.warn(
          `WARN  ${label}: energia (${kcal} kcal) differs from Atwater (${atwater.toFixed(1)} kcal)`,
        );
        warnings++;
      }
    }
  }

  // Amino acid mass, ceiling & scale sanity (17 stored AAs exclude Ala, Asp, Glu -> normally 70–82% of protein)
  const aminoSumG =
    ALL_AMINO_IDS.reduce((acc, id) => acc + (typeof comp[id] === 'number' ? comp[id] : 0), 0) / 1000;
  if (aminoSumG > 0.05 && prot <= 0) {
    console.error(
      `ERROR ${label}: amino acid sum (${aminoSumG.toFixed(2)} g) > 0 while proteinas is ${prot} g.`,
    );
    errors++;
  } else if (aminoSumG > 0 && prot > 0) {
    if (aminoSumG > prot * 1.05 + 0.01) {
      console.error(
        `ERROR ${label}: 17-AA sum (${aminoSumG.toFixed(2)} g) exceeds 105% of proteinas (${prot} g).`,
      );
      errors++;
    } else if (aminoSumG > prot * 0.95 + 0.01) {
      console.warn(
        `WARN  ${label}: 17-AA sum (${aminoSumG.toFixed(2)} g) is >95% of proteinas (${prot} g) despite omitting Ala/Asp/Glu.`,
      );
      warnings++;
    }
  }

  if (typeof comp.glutamina === 'number' && prot > 0 && comp.glutamina > prot * 400) {
    console.warn(
      `WARN  ${label}: glutamina (${comp.glutamina} mg) > 40% of proteinas (${prot} g) — verify it is NOT USDA Glx (515).`,
    );
    warnings++;
  }

  if (prot >= 0.5) {
    for (const aaId of ALL_AMINO_IDS) {
      if (typeof comp[aaId] === 'number' && comp[aaId] > prot * 500) {
        console.warn(
          `WARN  ${label}: single amino acid "${aaId}" (${comp[aaId]} mg) > 50% of proteinas (${prot} g).`,
        );
        warnings++;
      }
    }
  }

  const presentProtAminos = PROTEINOGENIC_AMINO_IDS.filter((id) => typeof comp[id] === 'number');
  if (prot > 2 && presentProtAminos.length >= 5) {
    const protAminoSumMg = presentProtAminos.reduce((acc, id) => acc + comp[id], 0);
    if (protAminoSumMg > 0 && protAminoSumMg < prot * 100) {
      console.error(
        `ERROR ${label}: proteinogenic amino acid sum (${protAminoSumMg.toFixed(2)} mg) is <10% of proteinas (${prot} g). Likely entered in g instead of mg.`,
      );
      errors++;
    }
  }

  // Lipid sub-fractions & essential PUFAs
  for (const lipidKey of ['grasas_saturadas', 'grasas_monoinsaturadas', 'grasas_poliinsaturadas', 'grasas_trans']) {
    if (typeof comp[lipidKey] === 'number' && comp[lipidKey] > fat + 0.1) {
      console.error(
        `ERROR ${label}: ${lipidKey} (${comp[lipidKey]} g) > grasas_totales (${fat} g).`,
      );
      errors++;
    }
  }

  const lipidSubSum =
    (comp.grasas_saturadas ?? 0) +
    (comp.grasas_monoinsaturadas ?? 0) +
    (comp.grasas_poliinsaturadas ?? 0);
  if (lipidSubSum > 0 && lipidSubSum > fat + 0.2) {
    console.error(
      `ERROR ${label}: SFA+MUFA+PUFA (${lipidSubSum.toFixed(2)} g) > grasas_totales (${fat} g).`,
    );
    errors++;
  } else if (lipidSubSum + (comp.grasas_trans ?? 0) > fat + 0.5) {
    console.warn(
      `WARN  ${label}: SFA+MUFA+PUFA+trans (${(lipidSubSum + (comp.grasas_trans ?? 0)).toFixed(2)} g) > grasas_totales (${fat} g).`,
    );
    warnings++;
  }

  const pufaSumG =
    (comp.omega_3_ala ?? 0) +
    (comp.omega_6_la ?? 0) +
    ((comp.ara ?? 0) + (comp.epa ?? 0) + (comp.dha ?? 0)) / 1000;
  if (pufaSumG > 0 && pufaSumG > fat + 0.05) {
    console.error(
      `ERROR ${label}: essential/conditional PUFA sum (${pufaSumG.toFixed(2)} g) > grasas_totales (${fat} g). Check mg vs g units.`,
    );
    errors++;
  }
  if (pufaSumG > 0 && typeof comp.grasas_poliinsaturadas === 'number') {
    if (pufaSumG > comp.grasas_poliinsaturadas + 0.5) {
      console.error(
        `ERROR ${label}: essential/conditional PUFA sum (${pufaSumG.toFixed(2)} g) > grasas_poliinsaturadas (${comp.grasas_poliinsaturadas} g) by > 0.5 g.`,
      );
      errors++;
    } else if (pufaSumG > comp.grasas_poliinsaturadas + 0.05) {
      console.warn(
        `WARN  ${label}: essential/conditional PUFA sum (${pufaSumG.toFixed(2)} g) > grasas_poliinsaturadas (${comp.grasas_poliinsaturadas} g).`,
      );
      warnings++;
    }
  }

  // Biological & category plausibility guards
  if (
    ANIMAL_NO_FIBER_CATEGORIES.has(food.categoria) &&
    food.subcategoria !== 'Embutidos y carnes procesadas' &&
    typeof fiber === 'number' &&
    fiber > 0.5
  ) {
    console.error(
      `ERROR ${label}: unprocessed animal category "${food.categoria}" cannot contain fibra_total (${fiber} g).`,
    );
    errors++;
  }
  if (PLANT_WHOLE_CATEGORIES.has(food.categoria)) {
    if ((comp.colesterol ?? 0) > 0) {
      console.warn(
        `WARN  ${label}: plant category "${food.categoria}" has colesterol (${comp.colesterol} mg) > 0.`,
      );
      warnings++;
    }
    if ((comp.taurina ?? 0) > 0) {
      console.warn(
        `WARN  ${label}: plant category "${food.categoria}" has taurina (${comp.taurina} mg) > 0.`,
      );
      warnings++;
    }
    if ((comp.vitamina_b12 ?? 0) > 0) {
      console.warn(
        `WARN  ${label}: plant category "${food.categoria}" has vitamina_b12 (${comp.vitamina_b12} µg) > 0.`,
      );
      warnings++;
    }
  }

  if (food.categoria !== 'Suplementos nutricionales') {
    for (const [k, { max, unit }] of Object.entries(TRACE_CEILINGS)) {
      if (typeof comp[k] === 'number' && comp[k] > max) {
        console.warn(
          `WARN  ${label}: "${k}" (${comp[k]} ${unit}) exceeds ${max} ${unit} — verify no 1000x unit slippage.`,
        );
        warnings++;
      }
    }
  }

  const totalFoodKeys = Math.max(0, nutrientMap.size - 1);
  console.log(
    `OK    ${label}: ${filledCount}/${totalFoodKeys} food nutrient keys present (totalMass=${totalMass.toFixed(2)} g)`,
  );
}

if (targetId && targetId !== 'all' && !foodsJson.some((f) => f.id === targetId)) {
  console.error(`ERROR: food id "${targetId}" not found in foods.json`);
  process.exit(1);
}

console.log(`\nValidation finished: ${errors} error(s), ${warnings} warning(s).`);
if (errors > 0) process.exit(1);
