// SM-2 Spaced Repetition Algorithm for Sora Flashcards

const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;

/**
 * Canonical SM-2 state is { reps, interval, ef, nextReview }. Older/corrupt
 * persisted states may carry the alias keys { repetitions, ease, dueDate }
 * (written by a past sanitizer bug) — normalize those here so a reload can
 * never turn reps/ef into NaN and freeze every card as perpetually due.
 */
export function normalizeSm2(prevSm2) {
  const raw = prevSm2 && typeof prevSm2 === 'object' ? prevSm2 : {};
  const repsValue = Number(raw.reps ?? raw.repetitions ?? 0);
  const efValue = Number(raw.ef ?? raw.ease ?? DEFAULT_EASE);
  const intervalValue = Number(raw.interval ?? 0);

  let nextReview = Number(raw.nextReview ?? NaN);
  if (!Number.isFinite(nextReview)) {
    const parsedDue = Date.parse(raw.dueDate ?? '');
    nextReview = Number.isFinite(parsedDue) ? parsedDue : 0;
  }

  return {
    reps: Number.isFinite(repsValue) ? Math.max(0, Math.trunc(repsValue)) : 0,
    interval: Number.isFinite(intervalValue) ? Math.max(0, Math.trunc(intervalValue)) : 0,
    ef: Number.isFinite(efValue) ? Math.max(MIN_EASE, efValue) : DEFAULT_EASE,
    nextReview,
  };
}

export function getDueFlashcards(resources) {
  const now = Date.now();
  return resources.filter((r) => {
    if (!r.notes?.trim()) return false;
    if (!r.sm2) return true;
    const { nextReview } = normalizeSm2(r.sm2);
    return !nextReview || nextReview <= now;
  });
}

export function computeSM2(prevSm2, quality) {
  // quality: 1 (Again), 3 (Hard), 4 (Good), 5 (Easy)
  const sm2 = normalizeSm2(prevSm2);
  if (quality < 3) {
    sm2.reps = 0;
    sm2.interval = 0;
    sm2.nextReview = Date.now() + 60 * 1000; // 1 min
  } else {
    if (sm2.reps === 0) sm2.interval = quality === 5 ? 4 : 1;
    else if (sm2.reps === 1) sm2.interval = quality === 5 ? 6 : 3;
    else sm2.interval = Math.round(sm2.interval * sm2.ef * (quality === 3 ? 0.8 : quality === 5 ? 1.3 : 1));
    sm2.reps += 1;
    sm2.ef = Math.max(MIN_EASE, sm2.ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
    sm2.nextReview = Date.now() + sm2.interval * 86400000;
  }
  return sm2;
}
