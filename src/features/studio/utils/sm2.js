// SM-2 Spaced Repetition Algorithm for Sora Flashcards
export function getDueFlashcards(resources) {
  const now = Date.now();
  return resources.filter(
    (r) => r.notes && r.notes.trim().length > 0 && (!r.sm2 || !r.sm2.nextReview || r.sm2.nextReview <= now)
  );
}

export function computeSM2(prevSm2, quality) {
  // quality: 1 (Again), 3 (Hard), 4 (Good), 5 (Easy)
  const sm2 = prevSm2 ? { ...prevSm2 } : { reps: 0, interval: 0, ef: 2.5, nextReview: 0 };
  if (quality < 3) {
    sm2.reps = 0;
    sm2.interval = 0;
    sm2.nextReview = Date.now() + 60 * 1000; // 1 min
  } else {
    if (sm2.reps === 0) sm2.interval = quality === 5 ? 4 : 1;
    else if (sm2.reps === 1) sm2.interval = quality === 5 ? 6 : 3;
    else sm2.interval = Math.round(sm2.interval * sm2.ef * (quality === 3 ? 0.8 : quality === 5 ? 1.3 : 1));
    sm2.reps += 1;
    sm2.ef = Math.max(1.3, sm2.ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
    sm2.nextReview = Date.now() + sm2.interval * 86400000;
  }
  return sm2;
}
