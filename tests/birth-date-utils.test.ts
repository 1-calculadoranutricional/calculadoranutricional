import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDatePartsToDisplay,
  formatDateToDisplay,
  isValidBirthDate,
  MIN_BIRTH_YEAR,
  parseDisplayDate,
} from '../src/app/utils/birth-date.utils';

const FIXED_TODAY = new Date(2026, 11, 4); // 2026-12-04

test('formatDatePartsToDisplay and formatDateToDisplay format valid birth dates as DD/MM/AAAA', () => {
  assert.equal(formatDatePartsToDisplay(4, 1, 1997), '04/01/1997');
  assert.equal(formatDateToDisplay(new Date(1997, 0, 14), FIXED_TODAY), '14/01/1997');
  assert.equal(formatDateToDisplay(new Date(2026, 11, 4), FIXED_TODAY), '04/12/2026');
  assert.equal(formatDateToDisplay(new Date(2026, 11, 5), FIXED_TODAY), '');
  assert.equal(formatDateToDisplay(new Date(MIN_BIRTH_YEAR - 1, 11, 31), FIXED_TODAY), '');
});

test('isValidBirthDate enforces [1900-01-01, today] inclusive bounds', () => {
  assert.equal(isValidBirthDate(new Date(MIN_BIRTH_YEAR, 0, 1), FIXED_TODAY), true);
  assert.equal(isValidBirthDate(new Date(2026, 11, 4), FIXED_TODAY), true);
  assert.equal(isValidBirthDate(new Date(2026, 11, 5), FIXED_TODAY), false);
  assert.equal(isValidBirthDate(new Date(1899, 11, 31), FIXED_TODAY), false);
  assert.equal(isValidBirthDate(new Date(Number.NaN), FIXED_TODAY), false);
});

test('parseDisplayDate normalizes 1-digit day/month inputs and rejects invalid/leap/future dates', () => {
  const parsed = parseDisplayDate('4/1/2001', FIXED_TODAY);
  assert.ok(parsed);
  assert.equal(parsed.day, 4);
  assert.equal(parsed.month, 1);
  assert.equal(parsed.year, 2001);

  assert.ok(parseDisplayDate('29/02/2024', FIXED_TODAY));
  assert.equal(parseDisplayDate('29/02/2023', FIXED_TODAY), null);
  assert.equal(parseDisplayDate('31/04/2000', FIXED_TODAY), null);
  assert.equal(parseDisplayDate('05/12/2026', FIXED_TODAY), null);
  assert.equal(parseDisplayDate('31/12/1899', FIXED_TODAY), null);
  assert.equal(parseDisplayDate('not-a-date', FIXED_TODAY), null);
});
