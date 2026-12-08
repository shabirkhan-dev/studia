import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatDuration } from '@/shared/utils/helpers';

export default function AnalyticsView() {
  const { state, isUr, t, courseName, logStudySession } = useLibrary();
  const { showToast } = useUI();

  const [selectedCourseId, setSelectedCourseId] = useState(state.courses[0]?.id || 'cs301');

  const mastered = state.resources.filter((r) => r.mastered).length;
  const totalRes = state.resources.length;

  // Ensure every current course is represented in studyHours breakdown
  const hoursByCourse = state.courses.map((c) => {
    const existing = state.studyHours.find((h) => h.id === c.id);
    return {
      id: c.id,
      name: c.name,
      urName: c.urName,
      color: c.color,
      minutes: existing ? existing.minutes : 0,
    };
  });
  const totalMins = hoursByCourse.reduce((s, c) => s + c.minutes, 0);

  const R = 74;
  const C = 2 * Math.PI * R;
  const gap = 8;
  let offset = 0;
  const segments = hoursByCourse
    .filter((cat) => cat.minutes > 0)
    .map((cat) => {
      const frac = totalMins > 0 ? cat.minutes / totalMins : 0;
      const segLen = Math.max(4, frac * C - gap);
      const seg = { ...cat, dashArray: `${segLen} ${C - segLen}`, dashOffset: -offset };
      offset += frac * C;
      return seg;
    });

  const handleLogStudy = () => {
    const targetId = state.courses.some((c) => c.id === selectedCourseId)
      ? selectedCourseId
      : state.courses[0]?.id;
    if (!targetId) return;
    logStudySession(targetId, 30);
    showToast(isUr ? '30 منٹ کا مطالعہ ریکارڈ ہو گیا' : 'Logged 30m study session');
  };

  return (
    <div
      id="view-analytics"
      className="scroll-smooth-area flex flex-col h-full px-5 py-5 sm:px-9 sm:py-7 overflow-y-auto pb-28"
    >
      <div className="max-w-[540px] w-full mx-auto flex flex-col gap-4 view-animate">
        <div className="text-center">
          <div className="text-[11px] font-heading" style={{ color: 'var(--text-muted)' }}>
            {state.term}
          </div>
          <h2 className="hero-display-title text-[20px] mt-0.5">{t('analyticsTitle')}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="surface-card p-4 text-center">
            <bdi className="num text-[28px] font-heading">{mastered}</bdi>
            <div className="text-[11.5px] mt-1 flex items-center justify-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <i className="hgi hgi-stroke hgi-checkmark-circle-02 ico-sm" />
              <span>{t('resMastered')}</span>
            </div>
          </div>
          <div className="surface-card p-4 text-center">
            <bdi className="num text-[28px] font-heading">{totalRes}</bdi>
            <div className="text-[11.5px] mt-1 flex items-center justify-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <i className="hgi hgi-stroke hgi-book-open-01 ico-sm" />
              <span>{t('resSaved')}</span>
            </div>
          </div>
        </div>

        <div className="surface-card p-6 flex flex-col items-center">
          <div className="relative w-[196px] h-[196px] flex items-center justify-center" dir="ltr">
            <svg width="196" height="196" viewBox="0 0 196 196" className="-rotate-90">
              {segments.length === 0 ? (
                <circle cx="98" cy="98" r={R} fill="none" stroke="var(--badge-bg)" strokeWidth="20" />
              ) : (
                segments.map((s) => (
                  <circle
                    key={s.id}
                    cx="98"
                    cy="98"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="20"
                    strokeDasharray={s.dashArray}
                    strokeDashoffset={s.dashOffset}
                  />
                ))
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <bdi className="num text-[24px] font-heading">{formatDuration(totalMins)}</bdi>
              <div className="text-[11px] mt-0.5 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <i className="hgi hgi-stroke hgi-clock-01 ico-sm" />
                <span>{t('totalStudy')}</span>
              </div>
            </div>
          </div>
          <div className="w-full flex flex-col gap-2.5 mt-6">
            {hoursByCourse.map((c) => (
              <div key={c.id} className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2.5 font-heading">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                  <span>{isUr && c.urName ? c.urName : c.name}</span>
                </span>
                <bdi className="num font-heading" style={{ color: 'var(--text-secondary)' }}>
                  {formatDuration(c.minutes)}
                </bdi>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-[14px] font-heading">{t('studySessions')}</h3>
            <div className="flex items-center gap-1.5">
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="text-[11.5px] font-heading rounded-full px-2.5 py-1 border-0 outline-none"
                style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {courseName(c)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleLogStudy}
                className="px-3 py-1 rounded-full text-[11.5px] font-heading bg-[#ff6b00] text-white border-0 cursor-pointer"
              >
                + {t('log30m')}
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {state.studySessions.length === 0 ? (
              <div className="py-4 text-center text-[12px]" style={{ color: 'var(--text-muted)' }}>
                {isUr ? 'ابھی کوئی مطالعہ سیشن ریکارڈ نہیں ہوا' : 'No study sessions logged yet.'}
              </div>
            ) : (
              state.studySessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between text-[12.5px] py-1.5"
                  style={{ borderTop: '1px solid var(--divider)' }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                    <bdi className="num shrink-0" style={{ color: 'var(--text-muted)' }}>
                      {s.date}
                    </bdi>
                    <bdi className="mono-num font-heading shrink-0">{s.range}</bdi>
                  </span>
                  <bdi className="num font-heading shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    {s.duration}
                  </bdi>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
