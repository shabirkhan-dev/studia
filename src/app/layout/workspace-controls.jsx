import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function WorkspaceControls() {
  const { state, t } = useLibrary();
  const { toggleMenu, openModal } = useUI();

  const termLabel =
    state.term === 'Fall 2026'
      ? t('termFall')
      : state.term === 'Spring 2027'
        ? t('termSpring')
        : state.term;

  return (
    <>
      <button
        id="btn-term"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleMenu('term', e.currentTarget.getBoundingClientRect());
        }}
        className="flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer border-0 bg-transparent"
      >
        <span
          id="term-icon"
          className="w-[22px] h-[22px] rounded-[6px] bg-[#d2f078] flex items-center justify-center shrink-0"
        >
          <i className="hgi hgi-stroke hgi-mortarboard-01 ico-sm text-[#2c3a11]" />
        </span>
        <span id="term-name" className="text-[13.5px] font-heading" style={{ color: 'var(--text-primary)' }}>
          {termLabel}
        </span>
        <i className="hgi hgi-stroke hgi-chevron-down ico-sm" style={{ color: 'var(--text-muted)' }} />
      </button>

      <button
        id="btn-search"
        type="button"
        onClick={() => openModal('search')}
        className="icon-btn"
        title="Search library (⌘K)"
      >
        <i className="hgi hgi-stroke hgi-search-01 ico-md" />
      </button>
    </>
  );
}
