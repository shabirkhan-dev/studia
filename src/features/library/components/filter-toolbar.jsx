import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function FilterToolbar({ allTags, defaultAddCourseId }) {
  const { state, setState, isUr, t } = useLibrary();
  const { openModal } = useUI();

  const typeFilters = [
    { id: 'all', label: t('filterAll') },
    { id: 'pdf', label: t('filterPdf') },
    { id: 'video', label: t('filterVideo') },
    { id: 'link', label: t('filterLink') },
    { id: 'slides', label: t('filterSlides') },
    { id: 'code', label: t('filterCode') },
  ];

  return (
    <div className="flex flex-col gap-2.5">
      <div className="surface-card px-2 py-1.5 flex items-center justify-between gap-2 rounded-full overflow-x-auto">
        <div className="filter-scroll flex items-center gap-1">
          {typeFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setState((prev) => ({ ...prev, typeFilter: f.id }))}
              className="px-3 py-1 rounded-full text-[12px] font-heading border-0 cursor-pointer transition-colors whitespace-nowrap"
              style={{
                background: state.typeFilter === f.id ? 'var(--badge-bg)' : 'transparent',
                color: state.typeFilter === f.id ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <select
            value={state.sortBy}
            onChange={(e) => setState((prev) => ({ ...prev, sortBy: e.target.value }))}
            className="text-[11.5px] font-heading rounded-full px-2.5 py-1 border-0 outline-none cursor-pointer hide-sm"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
          >
            <option value="newest">{t('sortNewest')}</option>
            <option value="priority">{t('sortPriority')}</option>
            <option value="unmastered">{t('sortProgress')}</option>
            <option value="urgency">{isUr ? 'امتحانی ترجیح' : 'Exam Urgency'}</option>
          </select>
          <button
            type="button"
            onClick={() =>
              setState((prev) => ({ ...prev, viewLayout: prev.viewLayout === 'list' ? 'grid' : 'list' }))
            }
            className="icon-btn w-7 h-7"
            title="Toggle List / Grid view"
          >
            <i
              className={`hgi hgi-stroke ${state.viewLayout === 'list' ? 'hgi-grid-view' : 'hgi-menu-01'} ico-sm`}
            />
          </button>
          <button
            type="button"
            onClick={() => openModal('addResource', { defaultCourseId: defaultAddCourseId })}
            className="toolbar-pill btn-primary h-[28px] text-[11.5px] shrink-0 hide-sm"
          >
            <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
            <span>{t('addResource')}</span>
          </button>
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto px-1">
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, tagFilter: 'all' }))}
            className="px-2.5 py-0.5 rounded-full text-[11px] font-heading border-0 cursor-pointer transition-colors"
            style={{
              background: state.tagFilter === 'all' ? 'var(--text-primary)' : 'var(--badge-bg)',
              color: state.tagFilter === 'all' ? 'var(--card-bg)' : 'var(--text-secondary)',
            }}
          >
            #all
          </button>
          {allTags.map((tg) => (
            <button
              key={tg}
              type="button"
              onClick={() => setState((prev) => ({ ...prev, tagFilter: tg }))}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-heading border-0 cursor-pointer transition-colors whitespace-nowrap"
              style={{
                background: state.tagFilter === tg ? '#0386fc' : 'var(--badge-bg)',
                color: state.tagFilter === tg ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              <bdi dir="ltr">{tg}</bdi>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
