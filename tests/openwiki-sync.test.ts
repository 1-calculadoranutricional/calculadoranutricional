import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSourceDrift,
  evaluateStrictDriftErrors,
} from '../.agents/skills/openwiki-sync/scripts/strict-drift.mjs';

test('evaluateStrictDriftErrors passes when manifest hashes match and all non-empty src/tests files are covered', () => {
  const drift = analyzeSourceDrift({
    files: ['src/app/app.ts', 'src/app/app.css', 'tests/nutrition-utils.test.ts'],
    fileHashes: new Map([
      ['src/app/app.ts', 'h1'],
      ['src/app/app.css', 'h0'],
      ['tests/nutrition-utils.test.ts', 'h2'],
    ]),
    fileSizes: new Map([
      ['src/app/app.ts', 1200],
      ['src/app/app.css', 0],
      ['tests/nutrition-utils.test.ts', 900],
    ]),
    prevSourceFiles: {
      'src/app/app.ts': 'h1',
      'src/app/app.css': 'h0',
      'tests/nutrition-utils.test.ts': 'h2',
    },
    manifestFingerprint: 'sha256:abc',
    currentFingerprint: 'sha256:abc',
    citedFilesToPages: new Map([
      ['src/app/app.ts', new Set(['architecture/overview.md'])],
      ['tests/nutrition-utils.test.ts', new Set(['testing/unit-testing-and-contracts.md'])],
    ]),
  });

  assert.deepEqual(drift.uncoveredCodeAndTestFiles, []);
  assert.deepEqual(evaluateStrictDriftErrors(drift), []);
});

test('evaluateStrictDriftErrors flags missing sourceFiles manifest map', () => {
  const drift = analyzeSourceDrift({
    files: ['src/app/app.ts'],
    fileHashes: new Map([['src/app/app.ts', 'h1']]),
    fileSizes: new Map([['src/app/app.ts', 500]]),
    prevSourceFiles: null,
    manifestFingerprint: null,
    currentFingerprint: 'sha256:abc',
    citedFilesToPages: new Map([['src/app/app.ts', new Set(['architecture/overview.md'])]]),
  });

  const errors = evaluateStrictDriftErrors(drift);
  assert.ok(errors.some((e) => e.includes('sourceFiles')));
  assert.ok(errors.some((e) => e.includes('Deriva en Wiki de código')));
});

test('evaluateStrictDriftErrors blocks uncovered new src/ or tests/ files while ignoring 0-byte files', () => {
  const drift = analyzeSourceDrift({
    files: ['src/app/services/google-auth.ts', 'src/app/app.css', 'tests/google-auth.test.ts'],
    fileHashes: new Map([
      ['src/app/services/google-auth.ts', 'h-new'],
      ['src/app/app.css', 'h0'],
      ['tests/google-auth.test.ts', 'h-test'],
    ]),
    fileSizes: new Map([
      ['src/app/services/google-auth.ts', 420],
      ['src/app/app.css', 0],
      ['tests/google-auth.test.ts', 310],
    ]),
    prevSourceFiles: {
      'src/app/app.css': 'h0',
    },
    manifestFingerprint: 'sha256:old',
    currentFingerprint: 'sha256:new',
    citedFilesToPages: new Map(),
  });

  assert.deepEqual(drift.uncoveredCodeAndTestFiles, [
    'src/app/services/google-auth.ts',
    'tests/google-auth.test.ts',
  ]);
  const errors = evaluateStrictDriftErrors(drift);
  assert.equal(errors.length, 2);
  assert.ok(errors[0].includes('src/app/services/google-auth.ts'));
  assert.ok(errors[0].includes('tests/google-auth.test.ts'));
  assert.ok(!errors[0].includes('src/app/app.css'));
  assert.ok(errors[1].includes('creados: src/app/services/google-auth.ts, tests/google-auth.test.ts'));
});

test('evaluateStrictDriftErrors lists impacted Wiki de código pages and conditional DESIGN/AGENTS reminders on modified files', () => {
  const drift = analyzeSourceDrift({
    files: ['src/styles.css', 'src/app/services/nutrition-store.ts'],
    fileHashes: new Map([
      ['src/styles.css', 'h-css-new'],
      ['src/app/services/nutrition-store.ts', 'h-store-same'],
    ]),
    fileSizes: new Map([
      ['src/styles.css', 5000],
      ['src/app/services/nutrition-store.ts', 8000],
    ]),
    prevSourceFiles: {
      'src/styles.css': 'h-css-old',
      'src/app/services/nutrition-store.ts': 'h-store-same',
    },
    manifestFingerprint: 'sha256:old',
    currentFingerprint: 'sha256:new',
    citedFilesToPages: new Map([
      ['src/styles.css', new Set(['concepts/theming-and-chart-rendering.md'])],
      ['src/app/services/nutrition-store.ts', new Set(['architecture/state-and-reactivity.md'])],
    ]),
  });

  const errors = evaluateStrictDriftErrors(drift);
  assert.equal(errors.length, 1);
  assert.ok(errors[0].includes('src/styles.css -> [concepts/theming-and-chart-rendering.md]'));
  assert.ok(errors[0].includes('DESIGN.md'));
  assert.ok(errors[0].includes('AGENTS.md'));
});
