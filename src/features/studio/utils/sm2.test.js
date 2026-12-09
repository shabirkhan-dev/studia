import { describe, expect, test } from 'bun:test';
import { computeSM2, getDueFlashcards, normalizeSm2 } from './sm2';

describe('SM-2 spaced repetition', () => {
  test('filters resources with non-empty notes that are due now', () => {
    const now = Date.now();
    const resources = [
      { id: '1', notes: 'Key takeaway' },
      { id: '2', notes: '   ' },
      { id: '3', notes: 'Future card', sm2: { nextReview: now + 86400000 } },
      { id: '4', notes: 'Past due card', sm2: { nextReview: now - 1000 } },
    ];
    const due = getDueFlashcards(resources);
    expect(due.map((r) => r.id)).toEqual(['1', '4']);
  });

  test('resets reps and schedules 1m review when rated Again (1)', () => {
    const res = computeSM2({ reps: 3, interval: 10, ef: 2.5, nextReview: 0 }, 1);
    expect(res.reps).toBe(0);
    expect(res.interval).toBe(0);
    expect(res.nextReview).toBeGreaterThan(Date.now());
  });

  test('advances interval on Good (4) and Easy (5)', () => {
    const firstGood = computeSM2(undefined, 4);
    expect(firstGood.reps).toBe(1);
    expect(firstGood.interval).toBe(1);

    const firstEasy = computeSM2(undefined, 5);
    expect(firstEasy.reps).toBe(1);
    expect(firstEasy.interval).toBe(4);
  });

  test('recovers legacy alias shape (ease/repetitions/dueDate) without NaN', () => {
    const legacy = { ease: 2.6, interval: 5, repetitions: 2, dueDate: '2026-12-10T00:00:00.000Z' };
    const normalized = normalizeSm2(legacy);
    expect(normalized.reps).toBe(2);
    expect(normalized.ef).toBeCloseTo(2.6);
    expect(normalized.interval).toBe(5);
    expect(normalized.nextReview).toBe(Date.parse('2026-12-10T00:00:00.000Z'));

    const advanced = computeSM2(legacy, 4);
    expect(Number.isFinite(advanced.interval)).toBe(true);
    expect(Number.isFinite(advanced.ef)).toBe(true);
    expect(Number.isFinite(advanced.nextReview)).toBe(true);
    expect(advanced.reps).toBe(3);
  });

  test('normalizes missing/garbage SM-2 state to finite defaults', () => {
    expect(normalizeSm2(undefined)).toEqual({ reps: 0, interval: 0, ef: 2.5, nextReview: 0 });
    expect(normalizeSm2({ reps: 'x', ef: 0.5, interval: -3, nextReview: 'soon' }).ef).toBe(1.3);
    expect(normalizeSm2({ reps: 'x' }).reps).toBe(0);
  });
});
