import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { STUDIO_TOOLS } from '@/shared/data/constants';
import { getDueFlashcards } from '@/features/studio/utils/sm2';
import { getInitials } from '@/shared/utils/dates';
import WorkspaceControls from '@/app/layout/workspace-controls';

export default function Sidebar() {
  const { state, setState, isUr, t, courseName, displayStudentName } = useLibrary();
  const { isMobile, switchView, setFlashcardState, openModal } = useUI();

  const pinCount = state.resources.filter((r) => r.pinned && !r.mastered).length;
  const dueCount = getDueFlashcards(state.resources).length;

  return (
    <>
      <div
        id="mobile-backdrop"
        className={`mobile-backdrop ${!state.sidebarCollapsed && isMobile ? 'open' : ''}`}
        onClick={() => setState((prev) => ({ ...prev, sidebarCollapsed: true }))}
      />

      <aside id="sidebar" className={`sidebar ${state.sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="flex flex-col gap-2.5 min-h-0 overflow-y-auto pe-0.5">
          <div id="side-ws" className="flex items-center gap-2 px-0.5">
            {isMobile && <WorkspaceControls />}
          </div>

          <div className="flex items-center gap-1.5 px-0.5">
            {[
              { mode: 'course', icon: 'hgi-book-open-01', title: 'Resource Library' },
              { mode: 'schedule', icon: 'hgi-calendar-03', title: 'Study Schedule' },
              { mode: 'analytics', icon: 'hgi-analytics-01', title: 'Study Analytics' },
              { mode: 'focus', icon: 'hgi-flash', title: 'Focus Timer' },
            ].map((pill) => (
              <button
                key={pill.mode}
                type="button"
                onClick={() => switchView(pill.mode)}
                className={`mode-pill ${state.activeMode === pill.mode ? 'active' : ''}`}
                title={pill.title}
              >
                <i className={`hgi hgi-stroke ${pill.icon} ico-md`} />
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => switchView('course', 'All')}
              className={`sidebar-item ${state.activeMode === 'course' && state.activeCourseId === 'All' ? 'active' : ''}`}
            >
              <span className="flex items-center gap-2.5">
                <i className="hgi hgi-stroke hgi-inbox ico-md opacity-65" />
                <span>{t('allResources')}</span>
              </span>
              <bdi id="badge-all" className="num text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {state.resources.length}
              </bdi>
            </button>

            <button
              type="button"
              onClick={() => switchView('course', 'Pinned')}
              className={`sidebar-item ${state.activeMode === 'course' && state.activeCourseId === 'Pinned' ? 'active' : ''}`}
            >
              <span className="flex items-center gap-2.5">
                <i className="hgi hgi-stroke hgi-star ico-md opacity-65" />
                <span>{t('pinned')}</span>
              </span>
              {pinCount > 0 && (
                <bdi
                  id="badge-pinned"
                  className="num min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-heading flex items-center justify-center"
                  style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
                >
                  {pinCount}
                </bdi>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchView('notes')}
              className={`sidebar-item ${state.activeMode === 'notes' ? 'active' : ''}`}
            >
              <span className="flex items-center gap-2.5">
                <i className="hgi hgi-stroke hgi-note-01 ico-md opacity-65" />
                <span>{t('studyNotes')}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchView('course', 'Mastered')}
              className={`sidebar-item ${state.activeMode === 'course' && state.activeCourseId === 'Mastered' ? 'active' : ''}`}
            >
              <span className="flex items-center gap-2.5">
                <i className="hgi hgi-stroke hgi-checkmark-circle-02 ico-md opacity-65" />
                <span>{t('mastered')}</span>
              </span>
            </button>
          </div>

          <div className="mt-3">
            <div className="px-2.5 mb-1 text-[11px] font-heading" style={{ color: 'var(--text-muted)' }}>
              {t('studyAgents')}
            </div>
            <div id="sidebar-agents" className="flex flex-col gap-0.5">
              {STUDIO_TOOLS.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, activeAgentId: ag.id }));
                    setFlashcardState({ index: 0, flipped: false });
                    switchView('agent');
                  }}
                  className={`sidebar-item ${state.activeMode === 'agent' && state.activeAgentId === ag.id ? 'active' : ''}`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-[19px] h-[19px] rounded-full flex items-center justify-center text-[10px] font-heading text-white shrink-0"
                      style={{ background: ag.color }}
                    >
                      {ag.name[0]}
                    </span>
                    <span className="truncate">{isUr ? ag.urName : ag.name}</span>
                    <span className="role-badge">
                      {ag.id === 'sora' ? (
                        <>
                          <bdi className="num">{dueCount}</bdi> {isUr ? 'باقی' : 'due'}
                        </>
                      ) : isUr ? (
                        ag.urRole
                      ) : (
                        ag.role
                      )}
                    </span>
                  </span>
                  <i className={`hgi hgi-stroke ${ag.icon} ico-sm opacity-45 shrink-0`} />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <div className="px-2.5 mb-1 flex items-center justify-between">
              <span className="text-[11px] font-heading" style={{ color: 'var(--text-muted)' }}>
                {t('courses')}
              </span>
              <button
                id="btn-add-course"
                type="button"
                onClick={() => openModal('addCourse')}
                className="w-5 h-5 rounded flex items-center justify-center bg-transparent border-0 cursor-pointer hover:bg-black/5"
                style={{ color: 'var(--text-muted)' }}
                title="Add course"
              >
                <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
              </button>
            </div>
            <div id="sidebar-courses" className="flex flex-col gap-0.5">
              {state.courses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => switchView('course', c.id)}
                  className={`sidebar-item ${state.activeMode === 'course' && state.activeCourseId === c.id ? 'active' : ''}`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-[15px] h-[15px] rounded-[4px] flex items-center justify-center shrink-0"
                      style={{ background: c.color }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                    </span>
                    <span className="truncate">{courseName(c)}</span>
                  </span>
                  {c.activeDot && (
                    <span className="w-4 h-4 rounded-full bg-[#facc15] text-[#1c1b22] flex items-center justify-center shrink-0">
                      <i className="hgi hgi-stroke hgi-flash ico-sm" style={{ fontSize: '10px' }} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-between pt-2 px-1"
          style={{ borderTop: '1px solid var(--divider)' }}
        >
          <button
            id="btn-profile"
            type="button"
            onClick={() => openModal('profile')}
            className="flex items-center gap-2 py-1 px-1 rounded-lg hover:bg-black/5 transition-colors border-0 bg-transparent cursor-pointer min-w-0"
            title="Edit profile & terms"
          >
            <span className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[11px] font-heading text-white bg-[#2563eb] shrink-0">
              {getInitials(displayStudentName)}
            </span>
            <span id="profile-name" className="text-[12.5px] font-heading truncate" style={{ color: 'var(--text-primary)' }}>
              {displayStudentName}
            </span>
          </button>

          <button
            id="btn-shortcuts"
            type="button"
            onClick={() => openModal('shortcuts')}
            className="icon-btn"
            title="Keyboard shortcuts (?)"
          >
            <i className="hgi hgi-stroke hgi-keyboard ico-md" />
          </button>

          <button
            id="btn-theme-toggle"
            type="button"
            onClick={() => setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))}
            className="icon-btn"
            title="Switch Light / Dark mode"
          >
            <i
              id="theme-icon"
              className={`hgi hgi-stroke ${state.theme === 'dark' ? 'hgi-sun-03' : 'hgi-moon-02'} ico-md`}
            />
          </button>

          <button
            id="btn-settings"
            type="button"
            onClick={() => openModal('backup')}
            className="icon-btn"
            title="Local Backup & Settings"
          >
            <i className="hgi hgi-stroke hgi-settings-01 ico-md" />
          </button>
        </div>
      </aside>
    </>
  );
}
