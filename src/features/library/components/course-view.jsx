import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import EmptyState from '@/shared/components/empty-state';
import CourseHero from '@/features/library/components/course-hero';
import FilterToolbar from '@/features/library/components/filter-toolbar';
import ResourceRow from '@/features/library/components/resource-row';
import ResourceGridCard from '@/features/library/components/resource-grid-card';
import { createId, translateTerm } from '@/shared/utils/helpers';
import { formatSessionDateLabel } from '@/shared/utils/dates';

export default function CourseView() {
  const { state, setState, t, getCourse } = useLibrary();
  const { switchView, openModal, kbdFocusIndex } = useUI();

  const cid = state.activeCourseId;
  const isSmart = ['All', 'Pinned', 'Mastered'].includes(cid);
  const course = isSmart ? null : getCourse(cid);

  const baseItems = state.resources.filter((r) => {
    if (cid === 'All') return true;
    if (cid === 'Pinned') return r.pinned;
    if (cid === 'Mastered') return r.mastered;
    return r.courseId === cid;
  });

  const totalCourseCount = baseItems.length;
  const masteredCount = baseItems.filter((r) => r.mastered).length;
  const masteryPct = totalCourseCount ? Math.round((masteredCount / totalCourseCount) * 100) : 0;

  const allTags = [...new Set(baseItems.flatMap((r) => r.tags || []))];

  let items = baseItems.filter((r) => {
    if (state.typeFilter !== 'all' && r.type !== state.typeFilter) return false;
    if (state.tagFilter !== 'all' && !(r.tags || []).includes(state.tagFilter)) return false;
    return true;
  });

  if (state.sortBy === 'priority') {
    const rank = { red: 0, orange: 1, none: 2 };
    items = [...items].sort((a, b) => (rank[a.flag || 'none'] ?? 2) - (rank[b.flag || 'none'] ?? 2));
  } else if (state.sortBy === 'unmastered') {
    items = [...items].sort((a, b) => Number(a.mastered) - Number(b.mastered));
  } else if (state.sortBy === 'urgency') {
    const score = (r) =>
      (r.mastered ? -1000 : 0) +
      (r.flag === 'red' ? 300 : r.flag === 'orange' ? 150 : 0) +
      (r.due ? 120 : 0) +
      (100 - (r.progress || 0));
    items = [...items].sort((a, b) => score(b) - score(a));
  }

  const courseNotes = isSmart ? state.notes : state.notes.filter((n) => n.courseId === cid);
  const defaultAddCourseId = isSmart ? state.courses[0]?.id || 'general' : cid;

  const handleAddCourseNote = () => {
    const nid = createId('sn');
    setState((prev) => ({
      ...prev,
      notes: [
        {
          id: nid,
          title: t('untitledNote'),
          courseId: defaultAddCourseId,
          updated: formatSessionDateLabel(new Date(), state.lang),
          body: '',
        },
        ...prev.notes,
      ],
      activeNoteId: nid,
    }));
    switchView('notes');
  };

  const renderEmpty = () => {
    if (state.typeFilter !== 'all' || state.tagFilter !== 'all') {
      return (
        <EmptyState
          icon="hgi-book-open-01"
          title={t('emptyFilterTitle')}
          subtitle={t('emptyFilterSub')}
          primaryLabel={t('addResource')}
          onPrimary={() => openModal('addResource', { defaultCourseId: defaultAddCourseId })}
          secondaryLabel={t('clearFilter')}
          onSecondary={() => setState((prev) => ({ ...prev, typeFilter: 'all', tagFilter: 'all' }))}
        />
      );
    }
    if (cid === 'Pinned') {
      return <EmptyState icon="hgi-star" title={t('emptyPinnedTitle')} subtitle={t('emptyPinnedSub')} />;
    }
    if (cid === 'Mastered') {
      return (
        <EmptyState
          icon="hgi-checkmark-circle-02"
          title={t('emptyMasteredTitle')}
          subtitle={t('emptyMasteredSub')}
        />
      );
    }
    return (
      <EmptyState
        icon="hgi-book-open-01"
        title={t('emptyTitle')}
        subtitle={t('emptySub')}
        primaryLabel={t('addResource')}
        onPrimary={() => openModal('addResource', { defaultCourseId: defaultAddCourseId })}
      />
    );
  };

  return (
    <div
      id="view-course"
      className="scroll-smooth-area flex flex-col h-full px-5 py-5 sm:px-9 sm:py-7 overflow-y-auto pb-28"
    >
      <div className="max-w-[820px] w-full mx-auto flex flex-col gap-5">
        {!isSmart && course ? (
          <CourseHero course={course} totalCourseCount={totalCourseCount} masteryPct={masteryPct} />
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-heading" style={{ color: 'var(--text-muted)' }}>
                {translateTerm(state.term, t)}
              </div>
              <h2 className="hero-display-title text-[22px] mt-0.5">
                {cid === 'All' ? t('allResources') : cid === 'Pinned' ? t('pinned') : t('mastered')}
              </h2>
            </div>
            <span
              className="text-[12px] font-heading px-2.5 py-1 rounded-full"
              style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
            >
              <bdi className="num">{items.length}</bdi> {t('resourceUnit')}
            </span>
          </div>
        )}

        <div id="course-dynamic-body" className="flex flex-col gap-5">
          <FilterToolbar allTags={allTags} defaultAddCourseId={defaultAddCourseId} />

          {state.viewLayout === 'grid' && items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {items.map((r, i) => (
                <ResourceGridCard key={r.id} resource={r} isKbdActive={i === kbdFocusIndex} />
              ))}
            </div>
          ) : (
            <div className="surface-card overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-4 pb-3">
                <h3 className="text-[13.5px] font-heading">{t('resources')}</h3>
                <span className="text-[11.5px] hide-sm" style={{ color: 'var(--text-muted)' }}>
                  <bdi className="num">{items.length}</bdi> {t('resourceUnit')}
                </span>
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
                {items.length === 0
                  ? renderEmpty()
                  : items.map((r, i) => (
                      <ResourceRow
                        key={r.id}
                        resource={r}
                        showCourseBadge={isSmart}
                        isKbdActive={i === kbdFocusIndex}
                      />
                    ))}
              </div>
            </div>
          )}

          {courseNotes.length > 0 && (
            <div className="surface-card overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-4 pb-2.5">
                <h3 className="text-[13.5px] font-heading">{t('studyNotes')}</h3>
                <button type="button" onClick={handleAddCourseNote} className="icon-btn" title={t('newNote')}>
                  <i className="hgi hgi-stroke hgi-add-01 ico-md" />
                </button>
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
                {courseNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setState((prev) => ({ ...prev, activeNoteId: n.id }));
                      switchView('notes');
                    }}
                    className="res-row w-full px-5 py-3 flex items-center justify-between gap-3 text-start bg-transparent border-0 cursor-pointer"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <i className="hgi hgi-stroke hgi-note-01 ico-md opacity-55" />
                      <span className="text-[13px] font-heading truncate" style={{ color: 'var(--text-primary)' }}>
                        {n.title}
                      </span>
                    </span>
                    <bdi className="num text-[11px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                      {n.updated}
                    </bdi>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
