import React, { useState, useRef, useEffect } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { TYPE_META } from '@/shared/data/constants';
import EmptyState from '@/shared/components/empty-state';

export default function SearchModal() {
  const { state, t, getCourse } = useLibrary();
  const { closeModal, switchView } = useUI();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(id);
  }, []);

  const q = query.trim().toLowerCase();
  const list = state.resources
    .filter(
      (r) =>
        !q ||
        r.title.toLowerCase().includes(q) ||
        (r.notes || '').toLowerCase().includes(q) ||
        (r.tags || []).some((tg) => tg.toLowerCase().includes(q))
    )
    .slice(0, 8);

  return (
    <div className="p-4">
      <div
        className="flex items-center gap-2.5 pb-3 mb-3"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <i className="hgi hgi-stroke hgi-search-01 ico-md opacity-55" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 text-[13.5px] bg-transparent border-0 outline-none"
          style={{ color: 'var(--text-primary)' }}
          placeholder={t('searchPlaceholder')}
        />
        <button
          type="button"
          onClick={closeModal}
          className="text-[11px] px-1.5 py-0.5 rounded border-0 cursor-pointer"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
        >
          ESC
        </button>
      </div>

      <div className="max-h-[280px] overflow-y-auto flex flex-col gap-1">
        {list.length ? (
          list.map((r) => {
            const tm = TYPE_META[r.type] || TYPE_META.link;
            const c = getCourse(r.courseId);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  closeModal();
                  switchView('course', r.courseId);
                }}
                className="w-full text-start px-3 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-between gap-2 border-0 bg-transparent cursor-pointer"
                style={{ color: 'var(--text-primary)' }}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <i className={`hgi hgi-stroke ${tm.icon} ico-sm`} style={{ color: tm.color }} />
                  <span className="text-[12.5px] font-heading truncate">{r.title}</span>
                </span>
                <bdi className="num text-[11px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                  {c?.code}
                </bdi>
              </button>
            );
          })
        ) : (
          <EmptyState icon="hgi-search-01" title={t('noMatches')} subtitle={t('noMatchesSub')} />
        )}
      </div>
    </div>
  );
}
