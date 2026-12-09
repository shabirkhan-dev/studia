import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function MobileDock() {
  const { state, t } = useLibrary();
  const { switchView, openModal } = useUI();

  const defaultCourseId = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
    ? state.courses[0]?.id || state.activeCourseId
    : state.activeCourseId;

  const navItems = [
    { mode: 'course', icon: 'hgi-book-open-01', label: t('navLibrary') },
    { mode: 'schedule', icon: 'hgi-calendar-03', label: t('navSchedule') },
    { mode: 'analytics', icon: 'hgi-analytics-01', label: t('navAnalytics') },
    { mode: 'focus', icon: 'hgi-flash', label: t('navFocus') },
  ];

  return (
    <div className="mobile-dock">
      <div className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#1a1a1f]/95 backdrop-blur-xl border border-white/10 shadow-2xl">
        {navItems.map((item) => {
          const act = state.activeMode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              aria-label={item.label}
              aria-current={act ? 'page' : undefined}
              onClick={() => switchView(item.mode)}
              className="mob-nav-btn w-11 h-9 rounded-full flex items-center justify-center border-0 bg-transparent cursor-pointer"
              style={{
                color: act ? '#ff6b00' : '#8e8e98',
                background: act ? 'rgba(255,255,255,0.08)' : 'transparent',
              }}
            >
              <i className={`hgi hgi-stroke ${item.icon} ico-md`} />
            </button>
          );
        })}
      </div>
      <button
        id="btn-mob-add"
        type="button"
        aria-label={t('addResource')}
        onClick={() => openModal('addResource', { defaultCourseId })}
        className="w-12 h-12 rounded-full bg-[#ff6b00] hover:bg-[#e86000] text-white flex items-center justify-center border-0 shadow-xl cursor-pointer"
      >
        <i className="hgi hgi-stroke hgi-add-01 ico-lg" />
      </button>
    </div>
  );
}
