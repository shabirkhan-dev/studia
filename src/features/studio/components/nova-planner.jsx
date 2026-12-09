import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { getMondayOfWeek, toIsoDate } from '@/shared/utils/dates';
import { createId } from '@/shared/utils/helpers';

const SCHEDULE_LIMIT = 4;

export default function NovaPlanner({ agent: ag }) {
  const { state, setState, t, getCourse } = useLibrary();
  const { switchView, showToast } = useUI();

  const currentWeekKey = toIsoDate(getMondayOfWeek(new Date(), 0));
  // Blocks carry no resourceId, so title is the identity available for
  // dedupe: resources already on this week's schedule are not re-queued
  // (repeated clicks previously flooded the week with duplicates).
  const alreadyScheduledTitles = new Set(
    state.schedule.filter((block) => block.weekKey === currentWeekKey).map((block) => block.title)
  );
  const pending = state.resources
    .filter((r) => !r.mastered && !alreadyScheduledTitles.has(r.title))
    .slice(0, SCHEDULE_LIMIT);

  return (
    <div className="max-w-[700px] w-full mx-auto flex flex-col gap-5 view-animate">
      <div className="surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{ background: ag.color }}
          >
            <i className={`hgi hgi-stroke ${ag.icon} ico-lg`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-heading">{ag.name}</h2>
              <span className="role-badge whitespace-nowrap">{t(ag.roleKey)}</span>
            </div>
            <p className="text-[12.5px] mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t(ag.bioKey)}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={pending.length === 0}
          onClick={() => {
            const newBlocks = pending.map((r, idx) => ({
              id: createId('se_auto'),
              weekKey: currentWeekKey,
              courseId: r.courseId,
              title: r.title,
              dayIdx: idx % 5,
              start: 16.0,
              end: 17.0,
              color: getCourse(r.courseId)?.eventColor || 'blue',
            }));
            setState((prev) => ({ ...prev, schedule: [...prev.schedule, ...newBlocks] }));
            switchView('schedule');
            showToast(t('autoScheduled', { n: newBlocks.length }));
          }}
          className="toolbar-pill btn-primary shrink-0 w-full sm:w-auto justify-center h-[36px] sm:h-[32px]"
        >
          <i className="hgi hgi-stroke hgi-calendar-03 ico-sm" />
          <span>{t('autoScheduleWeek')}</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="px-5 pt-4 pb-2.5 text-[13px] font-heading">{t('studyQueue')}</div>
        <div className="divide-y" style={{ borderColor: 'var(--divider)' }}>
          {pending.map((r, i) => (
            <div key={r.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13px] font-heading truncate">
                  <bdi dir="auto">{r.title}</bdi>
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <bdi className="num">{getCourse(r.courseId)?.code}</bdi> ·{' '}
                  <bdi className="num">{r.duration || '30m'}</bdi>
                </div>
              </div>
              <span
                className="text-[11px] font-heading px-2.5 py-0.5 rounded-md whitespace-nowrap shrink-0"
                style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
              >
                {t('day')} <bdi className="num">{(i % 5) + 1}</bdi>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
