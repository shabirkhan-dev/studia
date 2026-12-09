import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { LANG_OPTIONS } from '@/shared/data/i18n';
import { computeStudyStreak } from '@/shared/utils/dates';
import WorkspaceControls from '@/app/layout/workspace-controls';

export default function TopToolbar() {
  const { state, setState, t, courseName } = useLibrary();
  const { isMobile, switchView, navBack, navForward, canNavBack, canNavForward, toggleMenu, openModal, showToast } =
    useUI();

  const curLangObj = LANG_OPTIONS.find((l) => l.code === state.lang) || LANG_OPTIONS[0];
  const streakDays = computeStudyStreak(state.studySessions);

  // Dynamically pin up to the first 3 courses + Schedule (works even in a Clean Vault!)
  const topCourses = state.courses.slice(0, 3);
  const pinnedTabs = [];
  if (topCourses[0]) {
    pinnedTabs.push({ id: topCourses[0].id, label: courseName(topCourses[0]), color: topCourses[0].color, mode: 'course' });
  }
  pinnedTabs.push({ id: 'schedule', label: t('schedule'), color: 'currentColor', mode: 'schedule' });
  topCourses.slice(1).forEach((c) => {
    pinnedTabs.push({ id: c.id, label: courseName(c), color: c.color, mode: 'course' });
  });

  const defaultAddCourseId = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
    ? state.courses[0]?.id || 'cs301'
    : state.activeCourseId;

  return (
    <header className="top-toolbar">
      <div className="flex items-center gap-1.5 min-w-0">
        {!isMobile && <WorkspaceControls />}

        <button
          id="btn-nav-back"
          type="button"
          onClick={navBack}
          className="icon-btn hide-sm"
          title={t('tipBack')}
          aria-label={t('tipBack')}
          disabled={!canNavBack}
        >
          <i className="hgi hgi-stroke hgi-arrow-left-01 ico-md rtl-flip" />
        </button>
        <button
          id="btn-nav-fwd"
          type="button"
          onClick={navForward}
          className="icon-btn hide-sm"
          title={t('tipForward')}
          aria-label={t('tipForward')}
          disabled={!canNavForward}
        >
          <i className="hgi hgi-stroke hgi-arrow-right-01 ico-md rtl-flip" />
        </button>

        <button
          id="btn-toggle-sidebar"
          type="button"
          onClick={() => setState((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }))}
          className="icon-btn mx-0.5"
          title={t('tipToggleSidebar')}
          aria-label={t('tipToggleSidebar')}
          aria-expanded={!state.sidebarCollapsed}
        >
          <i className="hgi hgi-stroke hgi-sidebar-left ico-md rtl-flip" />
        </button>

        <nav id="top-tabs" className="flex items-center gap-1 overflow-x-auto">
          {pinnedTabs.map((tb) => {
            const isAct =
              (tb.mode === 'schedule' && state.activeMode === 'schedule') ||
              (tb.mode === 'course' && state.activeMode === 'course' && state.activeCourseId === tb.id);
            return (
              <button
                key={`${tb.mode}-${tb.id}`}
                type="button"
                onClick={() => (tb.mode === 'schedule' ? switchView('schedule') : switchView('course', tb.id))}
                className={`tab-btn ${isAct ? 'active' : ''}`}
              >
                {tb.mode === 'schedule' ? (
                  <i className="hgi hgi-stroke hgi-calendar-03 ico-sm" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: tb.color }} />
                )}
                <span>{tb.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          id="btn-streak-pill"
          type="button"
          onClick={() => {
            switchView('analytics');
            showToast(
              streakDays > 0 ? t('toastStreak', { n: streakDays }) : t('toastNoStreak')
            );
          }}
          className="toolbar-pill hide-sm"
          title={t('tipStreak')}
        >
          <i className="hgi hgi-stroke hgi-fire ico-sm text-[#f97316]" />
          <bdi id="streak-count" className="num">
            {streakDays}d
          </bdi>
        </button>

        <button
          id="btn-lang-toggle"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleMenu('lang', e.currentTarget.getBoundingClientRect());
          }}
          className="toolbar-pill"
          title={t('tipLanguage')}
        >
          <i className="hgi hgi-stroke hgi-language-skill ico-sm opacity-75" />
          <span id="lang-label">{curLangObj.short}</span>
        </button>

        <button
          id="btn-new-resource"
          type="button"
          onClick={() => openModal('addResource', { defaultCourseId: defaultAddCourseId })}
          className="toolbar-pill btn-primary hide-sm"
        >
          <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
          <span>{t('newBtn')}</span>
        </button>
      </div>
    </header>
  );
}
