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

// Dynamically extract CATEGORIAS from src/app/data/nutrients.data.ts (single source of truth)
const catBlockMatch = nutrientsDataTs.match(/export const CATEGORIAS:\s*string\[\]\s*=\s*\[([\s\S]*?)\];/);
const VALID_CATEGORIES = new Set(
  catBlockMatch
    ? [...catBlockMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
    : [],
);

const nutrientMap = new Map();
function collectNutrients(node) {
  if (Array.isArray(node)) {
    for (const n of node) {
      nutrientMap.set(n.id, n);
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

const targetId = process.argv[2];

if (!Array.isArray(foodsJson)) {
  console.error('ERROR: foods.json must be an array.');
  process.exit(1);
}

const seenIds = new Set();
let errors = 0;
let warnings = 0;

for (const [idx, food] of foodsJson.entries()) {
  if (targetId && targetId !== 'all' && food.id !== targetId) {
    continue;
  }

  const label = `${food.nombre || '(sin nombre)'} [${food.id || `#${idx}`}]`;

  if (!food.id || typeof food.id !== 'string') {
    console.error(`ERROR ${label}: missing string id`);
    errors++;
  } else if (seenIds.has(food.id)) {
    console.error(`ERROR ${label}: duplicate id "${food.id}"`);
    errors++;
  } else {
    seenIds.add(food.id);
  }

  if (!food.nombre || typeof food.nombre !== 'string') {
    console.error(`ERROR ${label}: missing nombre`);
    errors++;
  }

  if (food.categoria && VALID_CATEGORIES.size > 0 && !VALID_CATEGORIES.has(food.categoria)) {
    console.warn(`WARN  ${label}: non-standard categoria "${food.categoria}" (not in nutrients.data.ts CATEGORIAS)`);
    warnings++;
  }

  const comp = food.composicion;
  if (!comp || typeof comp !== 'object' || Array.isArray(comp)) {
    console.error(`ERROR ${label}: invalid composicion object`);
    errors++;
    continue;
  }

  for (const [k, v] of Object.entries(comp)) {
    if (!nutrientMap.has(k)) {
      console.error(`ERROR ${label}: unknown nutrient id "${k}"`);
      errors++;
    }
    if (k === 'solidos_totales') {
      console.warn(`WARN  ${label}: "solidos_totales" should be omitted (auto-calculated from peso - agua)`);
      warnings++;
    }
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      console.error(`ERROR ${label}: invalid value "${v}" for "${k}"`);
      errors++;
    }
  }

  const agua = comp.agua ?? 0;
  const prot = comp.proteinas ?? 0;
  const carb = comp.carbohidratos ?? 0;
  const fat = comp.grasas_totales ?? 0;
  const fiber = comp.fibra_total;
  const kcal = comp.energia;

  const macroMass = agua + prot + carb + fat;
  if (macroMass > 105) {
    console.error(
      `ERROR ${label}: mass balance > 105 g (${macroMass.toFixed(2)} g). Check for fiber double-counting or wrong units.`,
    );
    errors++;
  } else if (macroMass > 102) {
    console.warn(
      `WARN  ${label}: mass balance slightly above 102 g (${macroMass.toFixed(2)} g). Verify moisture/macro consistency.`,
    );
    warnings++;
  }

  if (typeof fiber === 'number' && typeof comp.carbohidratos === 'number' && fiber > carb + 0.01) {
    console.error(
      `ERROR ${label}: fibra_total (${fiber} g) > carbohidratos (${carb} g). carbohidratos must be TOTAL carbs (available + fiber).`,
    );
    errors++;
  }

  // Fiber-adjusted Atwater sanity check (available carbs ~4 kcal/g, dietary fiber ~2 kcal/g)
  if (typeof kcal === 'number' && (prot > 0 || carb > 0 || fat > 0)) {
    const fiberG = typeof fiber === 'number' ? Math.min(carb, fiber) : 0;
    const availCarbG = Math.max(0, carb - fiberG);
    const atwater = prot * 4 + availCarbG * 4 + fiberG * 2 + fat * 9;
    const diff = Math.abs(kcal - atwater);
    const maxExpectedDiff = Math.max(15, atwater * 0.2);
    if (diff > maxExpectedDiff) {
      console.warn(
        `WARN  ${label}: energia (${kcal} kcal) differs from fiber-adjusted Atwater (${atwater.toFixed(1)} kcal)`,
      );
      warnings++;
    }
  }

  // Amino acid mass & scale sanity (detect both g entered as mg and mg forgotten as g)
  const aminoSumG =
    ALL_AMINO_IDS.reduce((acc, id) => acc + (typeof comp[id] === 'number' ? comp[id] : 0), 0) / 1000;
  if (aminoSumG > 0 && prot > 0 && aminoSumG > prot * 1.2) {
    console.error(
      `ERROR ${label}: amino acid sum (${aminoSumG.toFixed(2)} g) exceeds 120% of proteinas (${prot} g). Check mg vs g units.`,
    );
    errors++;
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

  const pufaSumG =
    (comp.omega_3_ala ?? 0) +
    (comp.omega_6_la ?? 0) +
    ((comp.ara ?? 0) + (comp.epa ?? 0) + (comp.dha ?? 0)) / 1000;
  if (pufaSumG > 0 && fat >= 0 && pufaSumG > fat + 0.05) {
    console.error(
      `ERROR ${label}: essential/conditional PUFA sum (${pufaSumG.toFixed(2)} g) > grasas_totales (${fat} g). Check mg vs g units.`,
    );
    errors++;
  }

  const filledCount = Object.keys(comp).length;
  console.log(`OK    ${label}: ${filledCount}/57 food nutrient keys present (mass=${macroMass.toFixed(2)} g)`);
}

if (targetId && targetId !== 'all' && !foodsJson.some((f) => f.id === targetId)) {
  console.error(`ERROR: food id "${targetId}" not found in foods.json`);
  process.exit(1);
}

console.log(`\nValidation finished: ${errors} error(s), ${warnings} warning(s).`);
if (errors > 0) process.exit(1);
