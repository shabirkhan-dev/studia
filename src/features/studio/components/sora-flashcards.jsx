import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { getDueFlashcards } from '@/features/studio/utils/sm2';
import EmptyState from '@/shared/components/empty-state';

export default function SoraFlashcards({ agent: ag }) {
  const { state, isUr, t, getCourse, courseName } = useLibrary();
  const { flashcardState, setFlashcardState, rateResourceSM2 } = useUI();
  const [deckMode, setDeckMode] = useState('due'); // 'due' | 'all'

  const allCards = state.resources.filter((r) => r.notes && r.notes.trim().length > 0);
  const dueCards = getDueFlashcards(state.resources);
  const cards = deckMode === 'due' ? dueCards : allCards;

  const idx = cards.length ? flashcardState.index % cards.length : 0;
  const card = cards[idx];
  const c = card ? getCourse(card.courseId) : null;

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
              <h2 className="text-[18px] font-heading">{isUr ? ag.urName : ag.name}</h2>
              <span className="role-badge">{isUr ? ag.urRole : ag.role}</span>
            </div>
            <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isUr ? ag.urBio : ag.bio}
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
            {isUr ? 'باقی' : 'Due'} (<bdi className="num">{dueCards.length}</bdi>)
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
            {isUr ? 'سب' : 'All'} (<bdi className="num">{allCards.length}</bdi>)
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
              {flashcardState.flipped
                ? isUr
                  ? 'جواب / خلاصہ'
                  : 'Key Takeaway'
                : isUr
                  ? 'جواب دیکھنے کے لیے کلک کریں'
                  : 'Tap card to reveal'}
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
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { q: 1, time: '1m', en: 'Again', ur: 'دوبارہ', cls: 'toolbar-pill text-[#f23843]' },
                { q: 3, time: '1d', en: 'Hard', ur: 'مشکل', cls: 'toolbar-pill text-[#f97316]' },
                { q: 4, time: '3d', en: 'Good', ur: 'اچھا', cls: 'toolbar-pill btn-primary' },
                { q: 5, time: '6d', en: 'Easy', ur: 'آسان', cls: 'toolbar-pill text-[#10b981]' },
              ].map((opt) => (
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
                  <bdi className="num">{opt.time}</bdi> · {isUr ? opt.ur : opt.en}
                </button>
              ))}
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
                <span>{isUr ? 'پچھلا' : 'Prev'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFlashcardState((prev) => ({ ...prev, flipped: !prev.flipped }))}
                className="toolbar-pill btn-primary px-5"
              >
                {isUr ? 'جواب دیکھیں' : 'Reveal Takeaway'}
              </button>
              <button
                type="button"
                onClick={() => setFlashcardState({ index: (idx + 1) % cards.length, flipped: false })}
                className="toolbar-pill"
              >
                <span>{isUr ? 'اگلا' : 'Next'}</span>
                <i className="hgi hgi-stroke hgi-arrow-right-01 ico-sm rtl-flip" />
              </button>
            </div>
          )}
        </div>
      ) : deckMode === 'due' && allCards.length > 0 ? (
        <EmptyState
          icon="hgi-checkmark-circle-02"
          title={isUr ? 'تمام کارڈز مکمل ہو گئے!' : 'All caught up for now!'}
          subtitle={
            isUr
              ? 'آپ نے تمام مقررہ فلیش کارڈز کا مراجعہ کر لیا ہے۔ آپ تمام کارڈز دوبارہ بھی دیکھ سکتے ہیں۔'
              : 'You have reviewed every due card in your SM-2 queue. You can still practice all cards anytime.'
          }
          secondaryLabel={isUr ? 'تمام کارڈز دیکھیں' : `Review All (${allCards.length})`}
          onSecondary={() => {
            setDeckMode('all');
            setFlashcardState({ index: 0, flipped: false });
          }}
        />
      ) : (
        <EmptyState
          icon="hgi-cards-01"
          title={t('emptyTitle')}
          subtitle="Add takeaways in any resource inspector to auto-build your flashcard deck."
        />
      )}
    </div>
  );
}
