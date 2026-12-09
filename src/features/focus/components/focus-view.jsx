import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function FocusView() {
  const { state, t, courseName } = useLibrary();
  const { focusTimer, setFocusPreset, setFocusCourse, toggleFocusTimer, resetFocusTimer } = useUI();

  const mm = String(Math.floor(focusTimer.remainSec / 60)).padStart(2, '0');
  const ss = String(focusTimer.remainSec % 60).padStart(2, '0');
  const pct = Math.round(((focusTimer.totalSec - focusTimer.remainSec) / focusTimer.totalSec) * 100);
  const activeCourseId = state.courses.some((c) => c.id === focusTimer.courseId)
    ? focusTimer.courseId
    : state.courses[0]?.id || '';

  return (
    <div
      id="view-focus"
      className="scroll-smooth-area flex flex-col h-full px-5 py-5 sm:px-9 sm:py-7 overflow-y-auto pb-28"
    >
      <div className="max-w-[460px] w-full mx-auto my-auto text-center view-animate">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#705df5]/15 text-[#705df5] text-[12px] font-heading mb-4">
          <i className="hgi hgi-stroke hgi-flash ico-sm" />
          <span>{t('focusTitle')}</span>
        </div>
        <div className="surface-card p-8 focus-card">
          <div className="focus-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <linearGradient id="fr-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#705df5" />
                  <stop offset="1" stopColor="#0386fc" />
                </linearGradient>
              </defs>
              <circle className="fr-bg" cx="60" cy="60" r="52" />
              <circle
                className="fr-fg"
                cx="60"
                cy="60"
                r="52"
                strokeDasharray="326.73"
                strokeDashoffset={(326.73 * (1 - pct / 100)).toFixed(2)}
              />
            </svg>
            <div className="focus-ring-center">
              <bdi className="mono-num font-heading">
                {mm}:{ss}
              </bdi>
              <span className="num">{pct}%</span>
            </div>
          </div>

          {state.courses.length > 0 && (
            <div className="mb-4">
              <select
                value={activeCourseId}
                disabled={focusTimer.running}
                aria-label={t('courses')}
                onChange={(e) => setFocusCourse(e.target.value)}
                className="text-[12px] font-heading rounded-full px-3.5 py-1.5 border-0 outline-none cursor-pointer"
                style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {courseName(c)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 mb-6">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFocusPreset(m)}
                className="px-3 py-1.5 rounded-full text-[12px] font-heading border-0 cursor-pointer"
                style={{
                  background: focusTimer.totalSec === m * 60 ? '#705df5' : 'var(--badge-bg)',
                  color: focusTimer.totalSec === m * 60 ? '#fff' : 'var(--text-secondary)',
                }}
              >
                <bdi className="num">{m}m</bdi>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={toggleFocusTimer}
              className="toolbar-pill btn-primary h-[38px] px-6 text-[13px]"
            >
              {focusTimer.running ? t('pauseSession') : t('startSession')}
            </button>
            <button type="button" onClick={resetFocusTimer} className="toolbar-pill h-[38px] px-4 text-[13px]">
              {t('reset')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
