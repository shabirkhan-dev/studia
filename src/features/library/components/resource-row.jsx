import React, { useRef } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { TYPE_META } from '@/shared/data/constants';
import { getDomain, sanitizeUrl } from '@/shared/utils/helpers';

export default function ResourceRow({ resource: r, showCourseBadge, isKbdActive }) {
  const { t, getCourse, cycleFlag } = useLibrary();
  const { toggleMastered, togglePin, openStudyReader, scheduleResource, openInspector } = useUI();

  const touchStartRef = useRef({ x: 0, y: 0 });
  const tm = TYPE_META[r.type] || TYPE_META.link;
  const c = getCourse(r.courseId);
  const flagColor = r.flag === 'red' ? '#f23843' : r.flag === 'orange' ? '#f59e0b' : null;
  const safeUrl = sanitizeUrl(r.url);
  const domain = getDomain(safeUrl);
  const prog = r.progress || 0;

  const isBlueDue = r.dueStyle === 'blue';
  const dueIconCls = r.dueStyle === 'countdown' ? 'hgi-clock-01' : 'hgi-calendar-03';

  return (
    <div
      data-res-row={r.id}
      className={`res-row group px-5 py-3.5 flex items-center justify-between gap-3.5 cursor-pointer ${isKbdActive ? 'kbd-active' : ''}`}
      style={{ borderColor: 'var(--divider)' }}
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
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleMastered(r.id);
          }}
          className="w-[18px] h-[18px] rounded-full border-[1.7px] flex items-center justify-center shrink-0 cursor-pointer bg-transparent p-0 transition-all"
          style={{
            borderColor: r.mastered ? '#0386fc' : 'var(--text-muted)',
            background: r.mastered ? '#0386fc' : 'transparent',
            color: '#fff',
          }}
        >
          {r.mastered && <i className="hgi hgi-stroke hgi-tick-02 ico-sm" />}
        </button>

        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-heading shrink-0"
          style={{ background: tm.bg, color: tm.color }}
        >
          <i className={`hgi hgi-stroke ${tm.icon} ico-sm`} />
          <span>{t(tm.labelKey)}</span>
        </span>

        <div className="min-w-0">
          <div className={`res-title text-[13px] font-heading truncate ${r.mastered ? 'line-through opacity-50' : ''}`}>
            <bdi dir="auto">{r.title}</bdi>
          </div>
          <div className="flex items-center gap-2 text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
            {showCourseBadge && c && (
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />
                <bdi className="num">{c.code}</bdi>
              </span>
            )}
            {domain && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="hover:underline truncate"
                style={{ color: 'var(--text-muted)' }}
              >
                {domain}
              </a>
            )}
            {prog > 0 && !r.mastered && (
              <span className="inline-flex items-center gap-1 hide-sm">
                <span
                  className="w-10 h-1 rounded-full overflow-hidden inline-block align-middle"
                  style={{ background: 'var(--badge-bg)' }}
                >
                  <span className="block h-full bg-[#0386fc]" style={{ width: `${prog}%` }} />
                </span>
                <bdi className="num">{prog}%</bdi>
              </span>
            )}
            {(r.tags || []).slice(0, 1).map((tg) => (
              <span key={tg} className="opacity-80 hide-sm">
                <bdi dir="ltr">{tg}</bdi>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="res-meta flex items-center gap-1.5 shrink-0">
        {r.due && (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-heading"
            style={{
              background: isBlueDue ? 'rgba(3,134,252,0.14)' : 'var(--badge-bg)',
              color: isBlueDue ? '#1c8eff' : 'var(--text-secondary)',
            }}
          >
            <i className={`hgi hgi-stroke ${dueIconCls} ico-sm`} />
            <bdi className="num">{r.due}</bdi>
          </span>
        )}
        {r.duration && (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] hide-sm"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
          >
            <i className="hgi hgi-stroke hgi-clock-01 ico-sm" />
            <bdi className="num">{r.duration}</bdi>
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            togglePin(r.id);
          }}
          className={`p-1 rounded border-0 bg-transparent cursor-pointer transition-opacity ${
            r.pinned ? 'text-[#f59e0b]' : 'opacity-0 group-hover:opacity-45 hover:!opacity-100'
          }`}
        >
          <i className="hgi hgi-stroke hgi-star ico-sm" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            cycleFlag(r.id);
          }}
          className={`p-1 rounded border-0 bg-transparent cursor-pointer transition-opacity ${
            flagColor ? '' : 'opacity-0 group-hover:opacity-45 hover:!opacity-100'
          }`}
          style={{ color: flagColor || 'var(--text-muted)' }}
        >
          <i className="hgi hgi-stroke hgi-flag-02 ico-sm" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openStudyReader(r);
          }}
          className="opacity-0 group-hover:opacity-100 text-[11px] font-heading text-[#705df5] px-2 py-0.5 rounded-md bg-[#705df5]/10 border-0 cursor-pointer transition-opacity hide-sm"
          title={t('tipOpenReader')}
        >
          {t('study')}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            scheduleResource(r);
          }}
          className="opacity-0 group-hover:opacity-100 text-[11px] font-heading text-[#0386fc] px-1.5 py-0.5 rounded bg-transparent border-0 cursor-pointer transition-opacity hide-sm"
        >
          {t('planBtn')} +
        </button>
      </div>
    </div>
  );
}
