#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const API_KEY = process.env.USDA_FDC_API_KEY || 'DEMO_KEY';
const API_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
const PORTAL_BASE_URL = 'https://fdc.nal.usda.gov/portal-data/external';

const rootDir = resolve(import.meta.dirname, '../../../..');
const nutrientsJson = JSON.parse(
  readFileSync(resolve(rootDir, 'src/app/data/nutrients.json'), 'utf8'),
);

const orderedIds = [];
const targetUnits = new Map();
function collectOrder(node) {
  if (Array.isArray(node)) {
    for (const n of node) {
      if (n.id !== 'solidos_totales') {
        orderedIds.push(n.id);
        targetUnits.set(n.id, n.unidad);
      }
    }
  } else if (node && typeof node === 'object') {
    for (const v of Object.values(node)) collectOrder(v);
  }
}
collectOrder(nutrientsJson);

// Map USDA nutrient.number -> app id (unit conversion handled dynamically via nutrients.json)
const DIRECT_MAP = {
  '255': 'agua',
  '208': 'energia',
  '203': 'proteinas',
  '205': 'carbohidratos',
  '204': 'grasas_totales',
  '291': 'fibra_total',
  '512': 'histidina',
  '503': 'isoleucina',
  '504': 'leucina',
  '505': 'lisina',
  '506': 'metionina',
  '508': 'fenilalanina',
  '502': 'treonina',
  '501': 'triptofano',
  '510': 'valina',
  '511': 'arginina',
  '507': 'cisteina', // SR Legacy Cystine
  '526': 'cisteina', // Foundation Cysteine
  // NEVER map 515 (Glutamic acid / Glx) to glutamina!
  '516': 'glicina',
  '517': 'prolina',
  '518': 'serina',
  '509': 'tirosina',
  '851': 'omega_3_ala', // PUFA 18:3 n-3 c,c,c (ALA) preferred
  '675': 'omega_6_la', // PUFA 18:2 n-6 c,c preferred
  '620': 'ara',
  '629': 'epa',
  '621': 'dha',
  '320': 'vitamina_a', // RAE
  '328': 'vitamina_d', // µg (D2+D3)
  '323': 'vitamina_e', // alpha-tocopherol
  '430': 'vitamina_k', // phylloquinone (K1)
  '401': 'vitamina_c',
  '404': 'vitamina_b1',
  '405': 'vitamina_b2',
  '406': 'vitamina_b3', // preformed niacin
  '410': 'vitamina_b5',
  '415': 'vitamina_b6',
  '435': 'vitamina_b9', // DFE preferred
  '418': 'vitamina_b12',
  '301': 'calcio',
  '305': 'fosforo',
  '304': 'magnesio',
  '307': 'sodio',
  '306': 'potasio',
  '303': 'hierro',
  '309': 'zinc',
  '312': 'cobre',
  '315': 'manganeso',
  '317': 'selenio',
  '314': 'yodo',
  '421': 'colina',
  '606': 'grasas_saturadas',
  '605': 'grasas_trans',
  '601': 'colesterol',
  '645': 'grasas_monoinsaturadas',
  '646': 'grasas_poliinsaturadas',
  '269': 'azucares_totales',
  '539': 'azucares_anadidos',
  '212': 'fructosa',
  '221': 'alcohol',
  '262': 'cafeina',
};

const MASS_FACTOR_G = {
  g: 1,
  mg: 1e-3,
  'µg': 1e-6,
};

function normalizeUnit(raw) {
  const u = String(raw || '').trim().toLowerCase();
  if (u === 'µg' || u === 'μg' || u === 'ug' || u === 'mcg') return 'µg';
  if (u === 'mg') return 'mg';
  if (u === 'g') return 'g';
  if (u === 'kcal') return 'kcal';
  if (u === 'kj') return 'kJ';
  if (u === 'iu') return 'IU';
  return raw || '';
}

function roundClean(num) {
  return Math.round(num * 1e4) / 1e4;
}

function convertToTargetUnit(amount, sourceUnitRaw, targetUnit, contextLabel) {
  const src = normalizeUnit(sourceUnitRaw);
  const dst = normalizeUnit(targetUnit);

  if (!src || src === dst) {
    return { value: roundClean(amount), warning: null };
  }
  if (MASS_FACTOR_G[src] && MASS_FACTOR_G[dst]) {
    const inGrams = amount * MASS_FACTOR_G[src];
    return { value: roundClean(inGrams / MASS_FACTOR_G[dst]), warning: null };
  }
  if (src === 'kJ' && dst === 'kcal') {
    return { value: roundClean(amount / 4.184), warning: null };
  }
  if (src === 'kcal' && dst === 'kJ') {
    return { value: roundClean(amount * 4.184), warning: null };
  }
  return {
    value: null,
    warning: `Skipped ${contextLabel}: incompatible unit "${sourceUnitRaw}" -> expected "${targetUnit}"`,
  };
}

function getNutrientAmount(fn) {
  if (typeof fn?.amount === 'number' && Number.isFinite(fn.amount)) return fn.amount;
  if (typeof fn?.value === 'number' && Number.isFinite(fn.value)) return fn.value;
  return undefined;
}

function getNutrientUnit(fn) {
  return fn?.nutrient?.unitName || fn?.nutrient?.nutrientUnit?.name || fn?.unitName || '';
}

function getNutrientNumber(fn) {
  return String(fn?.nutrient?.number ?? fn?.nutrientNumber ?? '').trim();
}

function getNutrientName(fn) {
  return fn?.nutrient?.name || fn?.nutrientName || '';
}

function extractMapped(fdcJson) {
  const byNumber = new Map();
  const notes = [];

  for (const fn of fdcJson.foodNutrients || []) {
    const num = getNutrientNumber(fn);
    const amount = getNutrientAmount(fn);
    if (num && amount !== undefined) {
      byNumber.set(num, {
        amount,
        name: getNutrientName(fn),
        unit: getNutrientUnit(fn),
      });
    }
  }

  const mapped = {};
  for (const [num, id] of Object.entries(DIRECT_MAP)) {
    const entry = byNumber.get(num);
    if (entry !== undefined) {
      const dstUnit = targetUnits.get(id) || '';
      const conv = convertToTargetUnit(entry.amount, entry.unit, dstUnit, `${id} (USDA ${num})`);
      if (conv.value !== null) {
        mapped[id] = conv.value;
      } else if (conv.warning) {
        notes.push(conv.warning);
      }
    }
  }

  // Fallbacks only when preferred specific USDA nutrient is absent
  if (mapped.azucares_totales === undefined && byNumber.has('269.3')) {
    const entry = byNumber.get('269.3');
    const conv = convertToTargetUnit(entry.amount, entry.unit, 'g', 'azucares_totales (USDA 269.3)');
    if (conv.value !== null) mapped.azucares_totales = conv.value;
  }
  if (mapped.energia === undefined && byNumber.has('268')) {
    const entry = byNumber.get('268');
    const conv = convertToTargetUnit(entry.amount, entry.unit || 'kJ', 'kcal', 'energia (USDA 268)');
    if (conv.value !== null) mapped.energia = conv.value;
  }
  if (mapped.vitamina_d === undefined && byNumber.has('324')) {
    mapped.vitamina_d = roundClean(byNumber.get('324').amount / 40);
    notes.push('vitamina_d converted from USDA 324 (IU / 40)');
  }
  if (mapped.vitamina_b9 === undefined && byNumber.has('417')) {
    const entry = byNumber.get('417');
    const conv = convertToTargetUnit(entry.amount, entry.unit || 'µg', 'µg', 'vitamina_b9 (USDA 417)');
    if (conv.value !== null) {
      mapped.vitamina_b9 = conv.value;
      notes.push('vitamina_b9 fell back to USDA 417 (Folate, total µg instead of DFE 435)');
    }
  }
  if (mapped.omega_6_la === undefined && byNumber.has('618')) {
    const entry = byNumber.get('618');
    const conv = convertToTargetUnit(entry.amount, entry.unit || 'g', 'g', 'omega_6_la (USDA 618)');
    if (conv.value !== null) {
      mapped.omega_6_la = conv.value;
      notes.push('omega_6_la fell back to undifferentiated 618 (PUFA 18:2)');
    }
  }
  // Undifferentiated 619 (PUFA 18:3) is only safe if 685 (GLA 18:3 n-6) is absent/0
  if (mapped.omega_3_ala === undefined && byNumber.has('619')) {
    const gla = byNumber.get('685')?.amount ?? 0;
    if (gla === 0) {
      const entry = byNumber.get('619');
      const conv = convertToTargetUnit(entry.amount, entry.unit || 'g', 'g', 'omega_3_ala (USDA 619)');
      if (conv.value !== null) {
        mapped.omega_3_ala = conv.value;
        notes.push('omega_3_ala fell back to 619 (PUFA 18:3, no GLA detected)');
      }
    } else {
      notes.push(`SKIPPED 619 fallback because GLA (685) = ${gla} g`);
    }
  }

  // Detect Biotin / Molybdenum / Chloride if present in USDA release
  for (const fn of fdcJson.foodNutrients || []) {
    const nName = getNutrientName(fn);
    const amount = getNutrientAmount(fn);
    const unit = getNutrientUnit(fn);
    if (amount === undefined) continue;

    if (/biotin/i.test(nName) && mapped.vitamina_b7 === undefined) {
      const conv = convertToTargetUnit(amount, unit || 'µg', 'µg', 'vitamina_b7');
      if (conv.value !== null) mapped.vitamina_b7 = conv.value;
    }
    if (/molybdenum/i.test(nName) && mapped.molibdeno === undefined) {
      const conv = convertToTargetUnit(amount, unit || 'µg', 'µg', 'molibdeno');
      if (conv.value !== null) mapped.molibdeno = conv.value;
    }
    if (/chloride/i.test(nName) && mapped.cloruro === undefined) {
      const conv = convertToTargetUnit(amount, unit || 'mg', 'mg', 'cloruro');
      if (conv.value !== null) mapped.cloruro = conv.value;
    }
  }

  if (byNumber.has('515')) {
    const glx = byNumber.get('515');
    notes.push(
      `USDA 515 (Glutamic acid / Glx) = ${glx.amount} ${glx.unit || 'g'} (deliberately NOT mapped to glutamina)`,
    );
  }

  mapped._notes = notes;
  return { mapped, byNumber };
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} from ${url}: ${await res.text()}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function searchUsdaFoods(query, includeFndds = false) {
  const dataTypes = includeFndds
    ? ['Foundation', 'SR Legacy', 'Survey (FNDDS)']
    : ['Foundation', 'SR Legacy'];
  const dtParam = encodeURIComponent(dataTypes.join(','));
  const apiUrl = `${API_BASE_URL}/foods/search?query=${encodeURIComponent(query)}&dataType=${dtParam}&pageSize=15&api_key=${API_KEY}`;

  try {
    const data = await fetchJson(apiUrl);
    return { data, source: 'api.nal.usda.gov/fdc/v1' };
  } catch (err) {
    const portalUrl = `${PORTAL_BASE_URL}/search`;
    const data = await fetchJson(portalUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        generalSearchInput: query,
        includeDataTypes: Object.fromEntries(dataTypes.map((dt) => [dt, true])),
        pageNumber: 1,
        requireAllWords: false,
      }),
    });
    return {
      data,
      source: `fdc.nal.usda.gov/portal-data (failover after ${err.status || err.message})`,
    };
  }
}

async function fetchUsdaFood(fdcId) {
  const apiUrl = `${API_BASE_URL}/food/${fdcId}?api_key=${API_KEY}`;
  try {
    const data = await fetchJson(apiUrl);
    return { data, source: 'api.nal.usda.gov/fdc/v1' };
  } catch (err) {
    const portalUrl = `${PORTAL_BASE_URL}/${fdcId}`;
    const data = await fetchJson(portalUrl);
    return {
      data,
      source: `fdc.nal.usda.gov/portal-data (failover after ${err.status || err.message})`,
    };
  }
}

function findSearchNutrient(food, num) {
  return food.foodNutrients?.find((n) => getNutrientNumber(n) === num);
}

function printPreflightAudit(comp) {
  const agua = comp.agua ?? 0;
  const prot = comp.proteinas ?? 0;
  const carb = comp.carbohidratos ?? 0;
  const fat = comp.grasas_totales ?? 0;
  const fib = comp.fibra_total ?? 0;
  const alc = comp.alcohol ?? 0;

  const mineralMgIds = [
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
  const mineralUgIds = ['selenio', 'yodo', 'molibdeno'];
  const mineralG =
    mineralMgIds.reduce((s, id) => s + (comp[id] ?? 0) / 1000, 0) +
    mineralUgIds.reduce((s, id) => s + (comp[id] ?? 0) / 1e6, 0);

  const totalMass = agua + prot + carb + fat + alc + mineralG;

  const aaIds = [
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
    'glicina',
    'prolina',
    'serina',
    'tirosina',
  ];
  const aaSumG = aaIds.reduce((s, id) => s + (comp[id] ?? 0) / 1000, 0);
  const aaPct = prot > 0 ? (aaSumG / prot) * 100 : 0;

  const fibPlusSug = (comp.fibra_total ?? 0) + (comp.azucares_totales ?? 0);
  const sfaMufaPufa =
    (comp.grasas_saturadas ?? 0) +
    (comp.grasas_monoinsaturadas ?? 0) +
    (comp.grasas_poliinsaturadas ?? 0);
  const pufaSub =
    (comp.omega_3_ala ?? 0) +
    (comp.omega_6_la ?? 0) +
    ((comp.ara ?? 0) + (comp.epa ?? 0) + (comp.dha ?? 0)) / 1000;

  const fibCapped = Math.min(carb, fib);
  const atwater = prot * 4 + Math.max(0, carb - fibCapped) * 4 + fibCapped * 2 + fat * 9 + alc * 7;

  console.log('\n--- Pre-flight Biochemical Audit ---');
  console.log(
    `  Mass (agua+macros+minerals): ${(agua + prot + carb + fat + alc).toFixed(2)} g macros + ${mineralG.toFixed(2)} g minerals = ${totalMass.toFixed(2)} g`,
  );
  if (typeof comp.energia === 'number') {
    const diff = comp.energia - atwater;
    const pct = atwater > 0 ? (diff / atwater) * 100 : 0;
    console.log(
      `  Energy (Atwater fiber-adj):  reported=${comp.energia} kcal vs atwater=${atwater.toFixed(1)} kcal (${diff >= 0 ? '+' : ''}${diff.toFixed(1)} kcal, ${pct.toFixed(1)}%)`,
    );
  }
  if (aaSumG > 0) {
    console.log(`  15-AA USDA sum vs Proteínas: ${aaSumG.toFixed(2)} g / ${prot} g (${aaPct.toFixed(1)}%)`);
  }
  if (comp.carbohidratos !== undefined && (comp.fibra_total !== undefined || comp.azucares_totales !== undefined)) {
    console.log(
      `  Carb partition (fib+sug):    ${fibPlusSug.toFixed(2)} g vs carbohidratos=${carb} g`,
    );
  }
  if (sfaMufaPufa > 0 || pufaSub > 0) {
    console.log(
      `  Lipids (SFA+MUFA+PUFA):      ${sfaMufaPufa.toFixed(2)} g vs grasas_totales=${fat} g | PUFA sub=${pufaSub.toFixed(2)} g vs PUFA=${comp.grasas_poliinsaturadas ?? '?'} g`,
    );
  }
}

const [cmd, ...rawArgs] = process.argv.slice(2);
const includeFndds = rawArgs.includes('--include-fndds');
const args = rawArgs.filter((a) => a !== '--include-fndds');

if (!cmd || (cmd !== 'search' && cmd !== 'fetch')) {
  console.error('Usage:');
  console.error('  node fetch-usda-fdc.mjs search "<food name in English>" [--include-fndds]');
  console.error('  node fetch-usda-fdc.mjs fetch <primaryFdcId> [fallbackSrFdcId]');
  process.exit(1);
}

if (cmd === 'search') {
  const query = args.join(' ').trim();
  if (!query) {
    console.error('Missing search query.');
    process.exit(1);
  }
  const { data, source } = await searchUsdaFoods(query, includeFndds);
  console.log(`# Source: ${source}`);
  for (const f of (data.foods || []).slice(0, 15)) {
    const waterFn = findSearchNutrient(f, '255');
    const protFn = findSearchNutrient(f, '203');
    const water = waterFn ? getNutrientAmount(waterFn) : undefined;
    const prot = protFn ? getNutrientAmount(protFn) : undefined;
    const fType = f.dataType || f.foodClass || 'USDA';
    console.log(
      `${f.fdcId}\t${fType}\tWater=${water ?? '?'}g\tProt=${prot ?? '?'}g\t${f.description}`,
    );
  }
} else if (cmd === 'fetch') {
  const [primaryId, fallbackId] = args;
  if (!primaryId) {
    console.error('Missing fdcId.');
    process.exit(1);
  }

  const { data: primary, source: primarySource } = await fetchUsdaFood(primaryId);
  const { mapped: pMap } = extractMapped(primary);

  let merged = { ...pMap };
  const provenanceNotes = [...(pMap._notes || [])];
  delete merged._notes;

  const suspiciousZeros = [];
  if (fallbackId) {
    const { data: fallback, source: fallbackSource } = await fetchUsdaFood(fallbackId);
    const { mapped: fMap } = extractMapped(fallback);
    if (fallbackSource !== primarySource) {
      provenanceNotes.push(`Fallback fetched via ${fallbackSource}`);
    }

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

  const primaryType = primary.dataType || primary.foodClass || 'USDA';
  console.log(
    `=== Primary FDC ${primary.fdcId} (${primaryType}) [${primarySource}]: ${primary.description} ===`,
  );
  if (fallbackId) console.log(`=== Fallback FDC ${fallbackId} applied for gaps ===`);
  console.log(`\n--- Ordered composicion (${orderedIds.length}-key schema, omitting solidos_totales) ---`);
  console.log(JSON.stringify(orderedComposicion, null, 2));

  printPreflightAudit(orderedComposicion);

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
