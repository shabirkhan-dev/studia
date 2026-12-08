import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatHour, getWeekDays } from '@/shared/utils/dates';
import { translateTerm } from '@/shared/utils/helpers';

export default function ScheduleView() {
  const { state, t } = useLibrary();
  const { openModal } = useUI();
  const [weekOffset, setWeekOffset] = useState(0);

  const { weekKey, weekNum, monthTitle, days } = getWeekDays(weekOffset, state.lang);
  const startH = 8;
  const endH = 19;
  const totalH = endH - startH;

  // Show events matching this week (or legacy events without weekKey on current week)
  const weekEvents = state.schedule.filter((ev) =>
    ev.weekKey ? ev.weekKey === weekKey : weekOffset === 0
  );

  return (
    <div id="view-schedule" className="flex flex-col h-full">
      <div className="px-5 pt-4 pb-2 flex items-end justify-between gap-2 shrink-0">
        <div>
          <div className="text-[11px] font-heading" style={{ color: 'var(--text-muted)' }}>
            {t('week')} <bdi className="num">{weekNum}</bdi> · {translateTerm(state.term, t)}
          </div>
          <h1 className="hero-display-title text-[22px] mt-0.5">{monthTitle}</h1>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w - 1)}
            className="icon-btn"
            title={t('tipPreviousWeek')}
          >
            <i className="hgi hgi-stroke hgi-arrow-left-01 ico-sm rtl-flip" />
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className="toolbar-pill h-[28px] text-[11.5px]"
          >
            {t('today')}
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset((w) => w + 1)}
            className="icon-btn"
            title={t('tipNextWeek')}
          >
            <i className="hgi hgi-stroke hgi-arrow-right-01 ico-sm rtl-flip" />
          </button>
          <button
            type="button"
            onClick={() => openModal('studyBlock', { weekKey, defaultDayIdx: 0, defaultStart: 9 })}
            className="toolbar-pill btn-primary"
          >
            <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
            <span>{t('addStudyBlock')}</span>
          </button>
        </div>
      </div>

      <div
        className="flex items-center pb-1.5 shrink-0 pe-[6px]"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        <div className="time-gutter ps-3 text-[10px] font-heading" style={{ color: 'var(--text-muted)' }}>
          {t('localTime')}
        </div>
        <div className="flex flex-1 min-w-0">
          {days.map((d) => (
            <div key={d.iso} className="day-head flex-1 min-w-[120px] flex items-center justify-center gap-1.5 text-[12px]">
              <span className={d.today ? 'font-heading' : 'opacity-75'}>{d.name}</span>
              {d.today ? (
                <bdi className="num w-[21px] h-[21px] rounded-full bg-[#f23843] text-white text-[11px] font-heading flex items-center justify-center">
                  {d.num}
                </bdi>
              ) : (
                <bdi className="num" style={{ color: 'var(--text-muted)' }}>
                  {d.num}
                </bdi>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="cal-grid-scroll scroll-smooth-area">
        <div className="flex relative" style={{ height: `${totalH * 56}px` }}>
          <div className="time-gutter relative">
            {Array.from({ length: totalH - 1 }, (_, i) => (
              <bdi
                key={i}
                className="mono-num absolute end-2.5 text-[10px] -translate-y-1/2"
                style={{ top: `${(i + 1) * 56}px`, color: 'var(--text-muted)' }}
              >
                {String(startH + i + 1).padStart(2, '0')}:00
              </bdi>
            ))}
          </div>
          <div className="flex flex-1 min-w-0 relative">
            {days.map((d, dIdx) => (
              <div key={d.iso} className="day-col">
                {Array.from({ length: totalH }, (_, hi) => (
                  <div
                    key={hi}
                    className="hour-row hover:bg-black/[0.018]"
                    onClick={() => openModal('studyBlock', { weekKey, defaultDayIdx: dIdx, defaultStart: startH + hi })}
                  />
                ))}
                {weekEvents
                  .filter((ev) => ev.dayIdx === dIdx)
                  .map((ev) => (
                    <div
                      key={ev.id}
                      className={`cal-event ev-${ev.color}`}
                      style={{
                        top: `${(ev.start - startH) * 56}px`,
                        height: `${Math.max(26, (ev.end - ev.start) * 56 - 2)}px`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal('studyBlock', { block: ev, weekKey });
                      }}
                    >
                      <div className="cal-event-bar" />
                      <div className="font-heading truncate text-[11.5px]">{ev.title}</div>
                      <bdi className="mono-num text-[10px] opacity-80">
                        {formatHour(ev.start)} – {formatHour(ev.end)}
                      </bdi>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
