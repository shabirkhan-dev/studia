import React, { useRef } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { TYPE_META } from '@/shared/data/constants';

export default function ResourceGridCard({ resource: r, isKbdActive }) {
  const { isUr } = useLibrary();
  const { toggleMastered, togglePin, openInspector } = useUI();

  const touchStartRef = useRef({ x: 0, y: 0 });
  const tm = TYPE_META[r.type] || TYPE_META.link;
  const prog = r.progress || 0;

  return (
    <div
      data-res-row={r.id}
      className={`grid-res-card p-4 flex flex-col justify-between gap-3 cursor-pointer ${isKbdActive ? 'kbd-active' : ''}`}
      onClick={(e) => {
        if (e.target.closest('button') || e.target.closest('a')) return;
        openInspector(r, e.currentTarget);
      }}
      onTouchStart={(e) => {
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
        const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
        if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          if (dx > 0) toggleMastered(r.id);
          else togglePin(r.id, true);
        }
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-heading"
            style={{ background: tm.bg, color: tm.color }}
          >
            <i className={`hgi hgi-stroke ${tm.icon} ico-sm`} />
            <span>{isUr ? tm.ur : tm.en}</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                togglePin(r.id);
              }}
              className={`p-1 bg-transparent border-0 cursor-pointer ${r.pinned ? 'text-[#f59e0b]' : 'opacity-40'}`}
            >
              <i className="hgi hgi-stroke hgi-star ico-sm" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleMastered(r.id);
              }}
              className="w-[18px] h-[18px] rounded-full border-[1.7px] flex items-center justify-center cursor-pointer bg-transparent p-0"
              style={{
                borderColor: r.mastered ? '#0386fc' : 'var(--text-muted)',
                background: r.mastered ? '#0386fc' : 'transparent',
                color: '#fff',
              }}
            >
              {r.mastered && <i className="hgi hgi-stroke hgi-tick-02 ico-sm" />}
            </button>
          </div>
        </div>
        <div className={`text-[13.5px] font-heading leading-snug ${r.mastered ? 'line-through opacity-50' : ''}`}>
          <bdi dir="auto">{r.title}</bdi>
        </div>
        {r.notes && (
          <p className="text-[12px] mt-1.5 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
            {r.notes}
          </p>
        )}
      </div>

      <div>
        <div className="w-full h-1 rounded-full overflow-hidden mb-2" style={{ background: 'var(--badge-bg)' }}>
          <div className="h-full bg-[#0386fc] transition-all" style={{ width: `${prog}%` }} />
        </div>
        <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <bdi className="num">{prog}%</bdi>
          <span>
            {r.due ? (
              <bdi className="num">{r.due}</bdi>
            ) : r.duration ? (
              <bdi className="num">{r.duration}</bdi>
            ) : (
              ''
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
