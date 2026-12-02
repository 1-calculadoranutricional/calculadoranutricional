#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const API_KEY = process.env.USDA_FDC_API_KEY || 'DEMO_KEY';
const BASE_URL = 'https://api.nal.usda.gov/fdc/v1';

const rootDir = resolve(import.meta.dirname, '../../../..');
const nutrientsJson = JSON.parse(
  readFileSync(resolve(rootDir, 'src/app/data/nutrients.json'), 'utf8'),
);

const orderedIds = [];
function collectOrder(node) {
  if (Array.isArray(node)) {
    for (const n of node) {
      if (n.id !== 'solidos_totales') orderedIds.push(n.id);
    }
  } else if (node && typeof node === 'object') {
    for (const v of Object.values(node)) collectOrder(v);
  }
}
collectOrder(nutrientsJson);

// Map USDA nutrient.number -> app id + multiplier (into app base unit)
const DIRECT_MAP = {
  '255': { id: 'agua', mult: 1 },
  '208': { id: 'energia', mult: 1 },
  '203': { id: 'proteinas', mult: 1 },
  '205': { id: 'carbohidratos', mult: 1 },
  '204': { id: 'grasas_totales', mult: 1 },
  '291': { id: 'fibra_total', mult: 1 },
  '512': { id: 'histidina', mult: 1000 },
  '503': { id: 'isoleucina', mult: 1000 },
  '504': { id: 'leucina', mult: 1000 },
  '505': { id: 'lisina', mult: 1000 },
  '506': { id: 'metionina', mult: 1000 },
  '508': { id: 'fenilalanina', mult: 1000 },
  '502': { id: 'treonina', mult: 1000 },
  '501': { id: 'triptofano', mult: 1000 },
  '510': { id: 'valina', mult: 1000 },
  '511': { id: 'arginina', mult: 1000 },
  '507': { id: 'cisteina', mult: 1000 }, // SR Legacy Cystine
  '526': { id: 'cisteina', mult: 1000 }, // Foundation Cysteine
  // NEVER map 515 (Glutamic acid / Glx) to glutamina!
  '516': { id: 'glicina', mult: 1000 },
  '517': { id: 'prolina', mult: 1000 },
  '518': { id: 'serina', mult: 1000 },
  '509': { id: 'tirosina', mult: 1000 },
  '851': { id: 'omega_3_ala', mult: 1 }, // PUFA 18:3 n-3 c,c,c (ALA) preferred
  '675': { id: 'omega_6_la', mult: 1 }, // PUFA 18:2 n-6 c,c preferred
  '620': { id: 'ara', mult: 1000 },
  '629': { id: 'epa', mult: 1000 },
  '621': { id: 'dha', mult: 1000 },
  '320': { id: 'vitamina_a', mult: 1 }, // RAE
  '328': { id: 'vitamina_d', mult: 1 }, // µg (D2+D3)
  '323': { id: 'vitamina_e', mult: 1 }, // alpha-tocopherol
  '430': { id: 'vitamina_k', mult: 1 }, // phylloquinone (K1)
  '401': { id: 'vitamina_c', mult: 1 },
  '404': { id: 'vitamina_b1', mult: 1 },
  '405': { id: 'vitamina_b2', mult: 1 },
  '406': { id: 'vitamina_b3', mult: 1 }, // preformed niacin
  '410': { id: 'vitamina_b5', mult: 1 },
  '415': { id: 'vitamina_b6', mult: 1 },
  '435': { id: 'vitamina_b9', mult: 1 }, // DFE preferred
  '418': { id: 'vitamina_b12', mult: 1 },
  '301': { id: 'calcio', mult: 1 },
  '305': { id: 'fosforo', mult: 1 },
  '304': { id: 'magnesio', mult: 1 },
  '307': { id: 'sodio', mult: 1 },
  '306': { id: 'potasio', mult: 1 },
  '303': { id: 'hierro', mult: 1 },
  '309': { id: 'zinc', mult: 1 },
  '312': { id: 'cobre', mult: 1 },
  '315': { id: 'manganeso', mult: 1 },
  '317': { id: 'selenio', mult: 1 },
  '314': { id: 'yodo', mult: 1 },
  '421': { id: 'colina', mult: 1 },
};

function roundClean(num) {
  return Math.round(num * 1e4) / 1e4;
}

function extractMapped(fdcJson) {
  const byNumber = new Map();
  for (const fn of fdcJson.foodNutrients || []) {
    const num = fn.nutrient?.number;
    if (num && typeof fn.amount === 'number') {
      byNumber.set(num, { amount: fn.amount, name: fn.nutrient.name, unit: fn.nutrient.unitName });
    }
  }

  const mapped = {};
  for (const [num, { id, mult }] of Object.entries(DIRECT_MAP)) {
    const entry = byNumber.get(num);
    if (entry !== undefined) {
      mapped[id] = roundClean(entry.amount * mult);
    }
  }

  // Fallbacks only when preferred specific USDA nutrient is absent
  if (mapped.energia === undefined && byNumber.has('268')) {
    mapped.energia = roundClean(byNumber.get('268').amount / 4.184);
  }
  if (mapped.vitamina_d === undefined && byNumber.has('324')) {
    mapped.vitamina_d = roundClean(byNumber.get('324').amount / 40);
  }
  if (mapped.vitamina_b9 === undefined && byNumber.has('417')) {
    mapped.vitamina_b9 = roundClean(byNumber.get('417').amount);
  }
  if (mapped.omega_6_la === undefined && byNumber.has('618')) {
    mapped.omega_6_la = roundClean(byNumber.get('618').amount);
    mapped._notes = [...(mapped._notes || []), 'omega_6_la fell back to undifferentiated 618 (PUFA 18:2)'];
  }
  // Undifferentiated 619 (PUFA 18:3) is only safe if 685 (GLA 18:3 n-6) is absent/0
  if (mapped.omega_3_ala === undefined && byNumber.has('619')) {
    const gla = byNumber.get('685')?.amount ?? 0;
    if (gla === 0) {
      mapped.omega_3_ala = roundClean(byNumber.get('619').amount);
      mapped._notes = [...(mapped._notes || []), 'omega_3_ala fell back to 619 (PUFA 18:3, no GLA detected)'];
    } else {
      mapped._notes = [...(mapped._notes || []), `SKIPPED 619 fallback because GLA (685) = ${gla} g`];
    }
  }

  // Detect Biotin / Molybdenum / Chloride if present in future USDA releases
  for (const fn of fdcJson.foodNutrients || []) {
    const nName = fn.nutrient?.name || '';
    if (/biotin/i.test(nName) && typeof fn.amount === 'number') {
      mapped.vitamina_b7 = roundClean(
        fn.nutrient.unitName === 'mg' ? fn.amount * 1000 : fn.amount,
      );
    }
    if (/molybdenum/i.test(nName) && typeof fn.amount === 'number') {
      mapped.molibdeno = roundClean(
        fn.nutrient.unitName === 'mg' ? fn.amount * 1000 : fn.amount,
      );
    }
    if (/chloride/i.test(nName) && typeof fn.amount === 'number') {
      mapped.cloruro = roundClean(
        fn.nutrient.unitName === 'g' ? fn.amount * 1000 : fn.amount,
      );
    }
  }

  return { mapped, byNumber };
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}: ${await res.text()}`);
  }
  return res.json();
}

const [cmd, ...args] = process.argv.slice(2);

if (!cmd || (cmd !== 'search' && cmd !== 'fetch')) {
  console.error('Usage:');
  console.error('  node fetch-usda-fdc.mjs search "<food name in English>"');
  console.error('  node fetch-usda-fdc.mjs fetch <primaryFdcId> [fallbackSrFdcId]');
  process.exit(1);
}

if (cmd === 'search') {
  const query = args.join(' ').trim();
  if (!query) {
    console.error('Missing search query.');
    process.exit(1);
  }
  const url = `${BASE_URL}/foods/search?query=${encodeURIComponent(query)}&dataType=Foundation,SR%20Legacy&pageSize=15&api_key=${API_KEY}`;
  const data = await fetchJson(url);
  for (const f of data.foods || []) {
    const water = f.foodNutrients?.find((n) => n.nutrientNumber === '255')?.value;
    const prot = f.foodNutrients?.find((n) => n.nutrientNumber === '203')?.value;
    console.log(
      `${f.fdcId}\t${f.dataType}\tWater=${water ?? '?'}g\tProt=${prot ?? '?'}g\t${f.description}`,
    );
  }
} else if (cmd === 'fetch') {
  const [primaryId, fallbackId] = args;
  if (!primaryId) {
    console.error('Missing fdcId.');
    process.exit(1);
  }

  const primary = await fetchJson(`${BASE_URL}/food/${primaryId}?api_key=${API_KEY}`);
  const { mapped: pMap } = extractMapped(primary);

  let merged = { ...pMap };
  const provenanceNotes = [...(pMap._notes || [])];
  delete merged._notes;

  const suspiciousZeros = [];
  if (fallbackId) {
    const fallback = await fetchJson(`${BASE_URL}/food/${fallbackId}?api_key=${API_KEY}`);
    const { mapped: fMap } = extractMapped(fallback);

    const pWater = pMap.agua;
    const fWater = fMap.agua;
    if (typeof pWater === 'number' && typeof fWater === 'number' && Math.abs(pWater - fWater) > 5) {
      provenanceNotes.push(
        `WARNING: moisture mismatch primary=${pWater}g vs fallback=${fWater}g (>5g); inspect before merging.`,
      );
    }

    for (const id of orderedIds) {
      if (merged[id] === undefined && fMap[id] !== undefined) {
        merged[id] = fMap[id];
        provenanceNotes.push(`Filled "${id}" from fallback FDC ${fallbackId} (${fMap[id]})`);
      } else if (merged[id] === 0 && typeof fMap[id] === 'number' && fMap[id] > 0) {
        suspiciousZeros.push({ id, primaryZero: 0, fallbackValue: fMap[id] });
      }
    }
  }

  const orderedComposicion = {};
  const missingForTier23 = [];
  for (const id of orderedIds) {
    if (merged[id] !== undefined) {
      orderedComposicion[id] = merged[id];
    } else {
      missingForTier23.push(id);
    }
  }

  console.log(`=== Primary FDC ${primary.fdcId} (${primary.dataType}): ${primary.description} ===`);
  if (fallbackId) console.log(`=== Fallback FDC ${fallbackId} applied for gaps ===`);
  console.log('\n--- Ordered composicion (57-key schema, omitting solidos_totales) ---');
  console.log(JSON.stringify(orderedComposicion, null, 2));

  if (suspiciousZeros.length > 0) {
    console.log('\n--- SUSPICIOUS ZEROS in primary vs positive in fallback (DO NOT accept 0 blindly!) ---');
    for (const sz of suspiciousZeros) {
      console.log(`  - ${sz.id}: primary=0 vs fallback=${sz.fallbackValue}`);
    }
  }

  if (provenanceNotes.length > 0) {
    console.log('\n--- Extraction notes ---');
    for (const note of provenanceNotes) console.log(`  - ${note}`);
  }

  console.log(`\n--- Missing keys for Tier 2/3 research (${missingForTier23.length}) ---`);
  console.log(missingForTier23.join(', '));
}
