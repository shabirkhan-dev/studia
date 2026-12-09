import React, { useEffect, useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { computeSM2, getDueFlashcards, normalizeSm2 } from '@/features/studio/utils/sm2';
import EmptyState from '@/shared/components/empty-state';

export default function SoraFlashcards({ agent: ag }) {
  const { state, t, getCourse, courseName } = useLibrary();
  const { flashcardState, setFlashcardState, rateResourceSM2 } = useUI();
  const [deckMode, setDeckMode] = useState('due'); // 'due' | 'all'
  const [, setDueTick] = useState(0);

  // Re-render when the next card comes due (e.g. an "Again" 1-minute card)
  // instead of showing a stale deck until some unrelated state changes.
  useEffect(() => {
    const now = Date.now();
    const upcoming = state.resources
      .filter((r) => r.notes?.trim() && r.sm2)
      .map((r) => normalizeSm2(r.sm2).nextReview)
      .filter((t) => t > now)
      .sort((a, b) => a - b);
    if (!upcoming.length) return undefined;
    const delay = Math.min(upcoming[0] - now, 60000);
    const id = setTimeout(() => setDueTick((tick) => tick + 1), delay + 50);
    return () => clearTimeout(id);
  }, [state.resources]);

  const allCards = state.resources.filter((r) => r.notes && r.notes.trim().length > 0);
  const dueCards = getDueFlashcards(state.resources);
  const cards = deckMode === 'due' ? dueCards : allCards;

  const idx = cards.length ? flashcardState.index % cards.length : 0;
  const card = cards[idx];
  const c = card ? getCourse(card.courseId) : null;

  // Advertised intervals must match what SM-2 will actually schedule for
  // this card (new cards: Hard 1d / Good 1d / Easy 4d; mature: interval*ef).
  const intervalLabel = (quality) => {
    if (quality < 3) return '1m';
    const interval = computeSM2(card?.sm2, quality).interval;
    return interval <= 0 ? '1m' : `${interval}d`;
  };
  const ratingOptions = [
    { q: 1, time: intervalLabel(1), labelKey: 'again', cls: 'toolbar-pill text-[#f23843]' },
    { q: 3, time: intervalLabel(3), labelKey: 'hard', cls: 'toolbar-pill text-[#f97316]' },
    { q: 4, time: intervalLabel(4), labelKey: 'good', cls: 'toolbar-pill btn-primary' },
    { q: 5, time: intervalLabel(5), labelKey: 'easy', cls: 'toolbar-pill text-[#10b981]' },
  ];

  return (
    <div className="max-w-[680px] w-full mx-auto flex flex-col gap-5 view-animate">
      <div className="surface-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{ background: ag.color }}
          >
            <i className={`hgi hgi-stroke ${ag.icon} ico-lg`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-heading">{ag.name}</h2>
              <span className="role-badge">{t(ag.roleKey)}</span>
            </div>
            <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {t(ag.bioKey)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDeckMode('due');
              setFlashcardState({ index: 0, flipped: false });
            }}
            className="px-2.5 py-1 rounded-full text-[11.5px] font-heading border-0 cursor-pointer"
            style={{
              background: deckMode === 'due' ? '#0386fc' : 'var(--badge-bg)',
              color: deckMode === 'due' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            {t('dueShort')} (<bdi className="num">{dueCards.length}</bdi>)
          </button>
          <button
            type="button"
            onClick={() => {
              setDeckMode('all');
              setFlashcardState({ index: 0, flipped: false });
            }}
            className="px-2.5 py-1 rounded-full text-[11.5px] font-heading border-0 cursor-pointer"
            style={{
              background: deckMode === 'all' ? '#0386fc' : 'var(--badge-bg)',
              color: deckMode === 'all' ? '#fff' : 'var(--text-secondary)',
            }}
          >
            {t('allShort')} (<bdi className="num">{allCards.length}</bdi>)
          </button>
        </div>
      </div>

      {card ? (
        <div
          id="fc-card"
          className="flashcard surface-card p-7 flex flex-col justify-between text-center"
          onClick={(e) => {
            if (e.target.closest('button')) return;
            setFlashcardState((prev) => ({ ...prev, flipped: !prev.flipped }));
          }}
        >
          <div className="flex items-center justify-between text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: c?.color }} />
              <bdi className="num">{c?.code}</bdi> · {courseName(c)}
            </span>
            <span>
              <bdi className="num">{idx + 1}/{cards.length}</bdi> ·{' '}
              {flashcardState.flipped ? t('keyTakeaway') : t('tapToReveal')}
            </span>
          </div>

          <div className="my-8">
            {flashcardState.flipped ? (
              <p className="reading-prose text-[15px]" style={{ color: 'var(--text-primary)' }}>
                {card.notes}
              </p>
            ) : (
              <h3 className="text-[19px] font-heading leading-snug">
                <bdi dir="auto">{card.title}</bdi>
              </h3>
            )}
          </div>

          {flashcardState.flipped ? (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setFlashcardState((prev) => ({ ...prev, flipped: false }))}
                className="toolbar-pill"
              >
                {t('flipBackCard')}
              </button>
              <div className="flex flex-wrap items-center justify-center gap-2">
              {ratingOptions.map((opt) => (
                <button
                  key={opt.q}
                  type="button"
                  onClick={() => {
                    rateResourceSM2(card.id, opt.q);
                    setFlashcardState({
                      index: deckMode === 'due' ? 0 : (idx + 1) % cards.length,
                      flipped: false,
                    });
                  }}
                  className={opt.cls}
                >
                  <bdi className="num">{opt.time}</bdi> · {t(opt.labelKey)}
                </button>
              ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setFlashcardState({ index: (idx - 1 + cards.length) % cards.length, flipped: false })
                }
                className="toolbar-pill"
              >
                <i className="hgi hgi-stroke hgi-arrow-left-01 ico-sm rtl-flip" />
                <span>{t('prev')}</span>
              </button>
              <button
                type="button"
                onClick={() => setFlashcardState((prev) => ({ ...prev, flipped: !prev.flipped }))}
                className="toolbar-pill btn-primary px-5"
              >
                {t('revealTakeaway')}
              </button>
              <button
                type="button"
                onClick={() => setFlashcardState({ index: (idx + 1) % cards.length, flipped: false })}
                className="toolbar-pill"
              >
                <span>{t('next')}</span>
                <i className="hgi hgi-stroke hgi-arrow-right-01 ico-sm rtl-flip" />
              </button>
            </div>
          )}
        </div>
      ) : deckMode === 'due' && allCards.length > 0 ? (
        <EmptyState
          icon="hgi-checkmark-circle-02"
          title={t('allCaughtUp')}
          subtitle={t('allCaughtUpSub')}
          secondaryLabel={t('reviewAll', { n: allCards.length })}
          onSecondary={() => {
            setDeckMode('all');
            setFlashcardState({ index: 0, flipped: false });
          }}
        />
      ) : (
        <EmptyState
          icon="hgi-cards-01"
          title={t('emptyTitle')}
          subtitle={t('addTakeawaysHint')}
        />
      )}
    </div>
  );
}
