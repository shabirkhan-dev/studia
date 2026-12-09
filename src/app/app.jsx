import React, { useEffect } from 'react';
import { LibraryProvider, useLibrary } from '@/app/providers/library-context';
import { UIProvider, useUI } from '@/app/providers/ui-context';
import TopToolbar from '@/app/layout/top-toolbar';
import Sidebar from '@/app/layout/sidebar';
import MobileDock from '@/app/layout/mobile-dock';
import FloatingMenus from '@/app/layout/floating-menus';
import ModalHost from '@/app/layout/modal-host';
import CourseView from '@/features/library/components/course-view';
import StudyReaderPane from '@/features/library/components/study-reader-pane';
import ResourceInspector from '@/features/library/components/resource-inspector';
import ScheduleView from '@/features/schedule/components/schedule-view';
import NotesView from '@/features/notes/components/notes-view';
import StudioView from '@/features/studio/components/studio-view';
import AnalyticsView from '@/features/analytics/components/analytics-view';
import FocusView from '@/features/focus/components/focus-view';
import AskBar from '@/features/assistant/components/ask-bar';
import Toast from '@/shared/components/toast';

function StudiaWorkspace() {
  const { state } = useLibrary();
  const {
    closeMenu,
    hideInspector,
    closeStudyPane,
    closeModal,
    openModal,
    closeAskCard,
    openStudyReader,
    toggleMastered,
    togglePin,
    kbdFocusIndex,
    setKbdFocusIndex,
    activeModal,
    inspector,
    studyResourceId,
    askCard,
    openMenu,
  } = useUI();

  useEffect(() => {
    const onDocClick = (e) => {
      if (
        !e.target.closest('#term-menu') &&
        !e.target.closest('#btn-term') &&
        !e.target.closest('#lang-menu') &&
        !e.target.closest('#btn-lang-toggle')
      ) {
        closeMenu();
      }
      if (!e.target.closest('#res-popover') && !e.target.closest('[data-res-row]')) {
        hideInspector();
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [closeMenu, hideInspector]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const inField =
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) ||
        Boolean(document.activeElement?.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openModal('search');
        return;
      }
      if (e.key === 'Escape') {
        // Close only the topmost layer, not everything underneath it.
        if (openMenu) closeMenu();
        else if (activeModal) closeModal();
        else if (inspector?.resourceId) hideInspector();
        else if (studyResourceId) closeStudyPane();
        else if (askCard?.open) closeAskCard();
        return;
      }
      // Letter shortcuts must not fire behind an open modal or with modifiers.
      if (inField || activeModal || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '?') {
        e.preventDefault();
        openModal('shortcuts');
        return;
      }
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        const defaultCourseId = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
          ? state.courses[0]?.id || state.activeCourseId
          : state.activeCourseId;
        openModal('addResource', { defaultCourseId });
        return;
      }
      if (state.activeMode === 'course') {
        const rows = [...document.querySelectorAll('#view-course [data-res-row]')];
        if (!rows.length) return;
        if (e.key.toLowerCase() === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          const nextIdx = (kbdFocusIndex + 1) % rows.length;
          setKbdFocusIndex(nextIdx);
          rows[nextIdx]?.scrollIntoView({ block: 'nearest' });
        } else if (e.key.toLowerCase() === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          const nextIdx = kbdFocusIndex <= 0 ? rows.length - 1 : kbdFocusIndex - 1;
          setKbdFocusIndex(nextIdx);
          rows[nextIdx]?.scrollIntoView({ block: 'nearest' });
        } else if (kbdFocusIndex >= 0 && rows[kbdFocusIndex]) {
          const rId = rows[kbdFocusIndex].dataset.resRow;
          const r = state.resources.find((x) => x.id === rId);
          if (!r) return;
          if (e.key === ' ') {
            e.preventDefault();
            openStudyReader(r);
          } else if (e.key.toLowerCase() === 'x') {
            e.preventDefault();
            toggleMastered(r.id);
          } else if (e.key.toLowerCase() === 's') {
            e.preventDefault();
            togglePin(r.id);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    state.activeMode,
    state.activeCourseId,
    state.resources,
    kbdFocusIndex,
    setKbdFocusIndex,
    openModal,
    closeModal,
    hideInspector,
    closeStudyPane,
    closeAskCard,
    closeMenu,
    openStudyReader,
    toggleMastered,
    togglePin,
    activeModal,
    inspector,
    studyResourceId,
    askCard,
    openMenu,
  ]);

  return (
    <>
      <div className="app-shell">
        <TopToolbar />
        <div className="flex flex-1 min-h-0 overflow-hidden relative">
          <Sidebar />
          <main id="main-surface" className="main-surface">
            <div className="split-workspace">
              <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
                {state.activeMode === 'course' && <CourseView />}
                {state.activeMode === 'schedule' && <ScheduleView />}
                {state.activeMode === 'notes' && <NotesView />}
                {state.activeMode === 'agent' && <StudioView />}
                {state.activeMode === 'analytics' && <AnalyticsView />}
                {state.activeMode === 'focus' && <FocusView />}
              </div>
              <StudyReaderPane />
            </div>
          </main>
        </div>
      </div>

      <ResourceInspector />
      <AskBar />
      <MobileDock />
      <FloatingMenus />
      <ModalHost />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <LibraryProvider>
      <UIProvider>
        <StudiaWorkspace />
      </UIProvider>
    </LibraryProvider>
  );
}
