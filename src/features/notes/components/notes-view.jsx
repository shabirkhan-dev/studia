import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import EmptyState from '@/shared/components/empty-state';
import { createId } from '@/shared/utils/helpers';
import { formatSessionDateLabel } from '@/shared/utils/dates';

export default function NotesView() {
  const { state, setState, t, getCourse } = useLibrary();

  const active = state.notes.find((n) => n.id === state.activeNoteId) || state.notes[0];

  const createNote = () => {
    const nid = createId('sn');
    setState((prev) => ({
      ...prev,
      notes: [
        {
          id: nid,
          title: t('newStudyNote'),
          courseId: prev.courses[0]?.id || 'general',
          // Real date label, not a perpetual "just now" string.
          updated: formatSessionDateLabel(new Date(), state.lang),
          body: '',
        },
        ...prev.notes,
      ],
      activeNoteId: nid,
    }));
  };

  const updateActiveNote = (patch) => {
    if (!active) return;
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === active.id ? { ...n, ...patch, updated: formatSessionDateLabel(new Date(), state.lang) } : n
      ),
    }));
  };

  const deleteActiveNote = () => {
    if (!active) return;
    setState((prev) => {
      const nextNotes = prev.notes.filter((x) => x.id !== active.id);
      return {
        ...prev,
        notes: nextNotes,
        activeNoteId: nextNotes[0]?.id || null,
      };
    });
  };

  return (
    <div
      id="view-notes"
      className="scroll-smooth-area flex flex-col h-full px-5 py-5 sm:px-9 sm:py-7 overflow-y-auto pb-28"
    >
      <div className="max-w-[860px] w-full mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 h-full view-animate">
        <div className="surface-card p-3 flex flex-col gap-1.5 overflow-y-auto">
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-[13px] font-heading">{t('allNotes')}</span>
            <button type="button" onClick={createNote} className="toolbar-pill btn-primary h-[26px] text-[11px] px-2.5">
              <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
              <span>{t('newNote')}</span>
            </button>
          </div>
          {state.notes.length === 0 ? (
            <div className="py-10 text-center text-[12px]" style={{ color: 'var(--text-muted)' }}>
              {t('emptyTitle')}
            </div>
          ) : (
            state.notes.map((n) => {
              const c = getCourse(n.courseId);
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, activeNoteId: n.id }))}
                  className="w-full text-start px-3 py-2.5 rounded-xl border-0 cursor-pointer transition-colors"
                  style={{
                    background: active && active.id === n.id ? 'var(--sidebar-active)' : 'transparent',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div className="text-[13px] font-heading truncate">{n.title}</div>
                  <div className="text-[11px] mt-0.5 flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
                    <bdi className="num">{c?.code}</bdi>
                    <bdi className="num">{n.updated}</bdi>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="surface-card md:col-span-2 p-5 flex flex-col gap-3">
          {active ? (
            <>
              <div
                className="flex items-center justify-between gap-2 pb-3"
                style={{ borderBottom: '1px solid var(--divider)' }}
              >
                <input
                  type="text"
                  value={active.title}
                  onChange={(e) => updateActiveNote({ title: e.target.value })}
                  className="flex-1 text-[18px] font-heading bg-transparent border-0 outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <button
                  type="button"
                  onClick={deleteActiveNote}
                  className="inline-flex items-center gap-1 text-[11.5px] font-heading text-[#f23843] px-2.5 py-1 rounded-lg bg-[#f23843]/12 border-0 cursor-pointer"
                >
                  <i className="hgi hgi-stroke hgi-delete-02 ico-sm" />
                  <span>{t('deleteBtn')}</span>
                </button>
              </div>
              <textarea
                value={active.body}
                onChange={(e) => updateActiveNote({ body: e.target.value })}
                className="reading-prose flex-1 min-h-[280px] text-[13.5px] bg-transparent border-0 outline-none resize-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </>
          ) : (
            <EmptyState
              icon="hgi-note-01"
              title={t('emptyTitle')}
              subtitle={t('emptySub')}
              primaryLabel={t('newNote')}
              onPrimary={createNote}
            />
          )}
        </div>
      </div>
    </div>
  );
}
