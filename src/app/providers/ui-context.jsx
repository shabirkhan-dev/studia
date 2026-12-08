import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { LANG_OPTIONS } from '@/shared/data/i18n';
import { computeSM2 } from '@/features/studio/utils/sm2';
import { idbDeleteFile } from '@/features/library/utils/file-db';
import { getMondayOfWeek, toIsoDate } from '@/shared/utils/dates';
import { useLibrary } from '@/app/providers/library-context';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const {
    state,
    setState,
    isUr,
    t,
    getCourse,
    courseName,
    updateResource,
    logStudySession,
    resetToBlankState,
    resetToDemoState,
  } = useLibrary();

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 820 : false
  );
  const [navHistory, setNavHistory] = useState([{ mode: 'course', courseId: state.activeCourseId }]);
  const [navIndex, setNavIndex] = useState(0);

  const [inspector, setInspector] = useState({ resourceId: null, pos: null });
  const [studyResourceId, setStudyResourceId] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [askCard, setAskCard] = useState({ open: false, payload: null });
  const [flashcardState, setFlashcardState] = useState({ index: 0, flipped: false });
  const [kbdFocusIndex, setKbdFocusIndex] = useState(-1);

  const [toast, setToast] = useState({ visible: false, msg: '', hasUndo: false });
  const undoCallbackRef = useRef(null);
  const onToastExpireRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [focusTimer, setFocusTimer] = useState({
    running: false,
    totalSec: 25 * 60,
    remainSec: 25 * 60,
    courseId: state.courses[0]?.id || 'cs301',
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 820);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const showToast = useCallback((msg, onUndo = null, onExpire = null) => {
    if (onToastExpireRef.current) {
      onToastExpireRef.current();
      onToastExpireRef.current = null;
    }
    undoCallbackRef.current = onUndo;
    onToastExpireRef.current = onExpire;
    setToast({ visible: true, msg, hasUndo: Boolean(onUndo) });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
      undoCallbackRef.current = null;
      if (onToastExpireRef.current) {
        onToastExpireRef.current();
        onToastExpireRef.current = null;
      }
    }, onUndo ? 5000 : 2400);
  }, []);

  const triggerUndo = useCallback(() => {
    const fn = undoCallbackRef.current;
    undoCallbackRef.current = null;
    onToastExpireRef.current = null;
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast((prev) => ({ ...prev, visible: false }));
    if (fn) fn();
  }, []);

  // Quick-Capture Bookmarklet URL parameters (?add_url=...&add_title=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const addUrl = params.get('add_url');
      if (addUrl) {
        const addTitle = params.get('add_title') || addUrl.replace(/^https?:\/\//, '').slice(0, 60);
        const low = addUrl.toLowerCase();
        const type =
          low.includes('youtube.com') || low.includes('youtu.be')
            ? 'video'
            : low.includes('github.com') || low.includes('gitlab.com')
              ? 'code'
              : low.includes('.pdf') || low.includes('arxiv.org')
                ? 'pdf'
                : 'link';
        setState((prev) => {
          const fallbackCourse = prev.courses[0]?.id || 'cs301';
          const cid = ['All', 'Pinned', 'Mastered'].includes(prev.activeCourseId)
            ? fallbackCourse
            : prev.activeCourseId;
          const newRes = {
            id: 'r_qc_' + Date.now(),
            title: addTitle,
            courseId: cid,
            type,
            url: addUrl,
            duration: '15m',
            pages: '',
            due: 'Today',
            dueStyle: 'blue',
            flag: 'none',
            pinned: false,
            mastered: false,
            progress: 0,
            tags: ['#captured'],
            checklist: [],
            notes: 'Saved via Quick-Capture Bookmarklet',
          };
          return { ...prev, resources: [newRes, ...prev.resources] };
        });
        if (window.history.replaceState) {
          window.history.replaceState({}, '', window.location.pathname);
        }
        setTimeout(() => showToast(`Captured "${addTitle}"`), 250);
      }
    } catch (e) {}
  }, [setState, showToast]);

  // Focus timer ticking effect
  useEffect(() => {
    if (!focusTimer.running) return;
    const id = setInterval(() => {
      setFocusTimer((prev) => {
        if (prev.remainSec > 1) {
          return { ...prev, remainSec: prev.remainSec - 1 };
        }
        const minsLogged = Math.max(1, Math.round(prev.totalSec / 60));
        logStudySession(prev.courseId, minsLogged);
        showToast(isUr ? 'مطالعہ سیشن مکمل ہوا!' : `Logged ${minsLogged}m focus session!`);
        return { ...prev, running: false, remainSec: 0 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [focusTimer.running, isUr, logStudySession, showToast]);

  const setFocusPreset = useCallback((mins) => {
    setFocusTimer((prev) => ({ ...prev, running: false, totalSec: mins * 60, remainSec: mins * 60 }));
  }, []);

  const setFocusCourse = useCallback((courseId) => {
    setFocusTimer((prev) => ({ ...prev, courseId }));
  }, []);

  const toggleFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({ ...prev, running: !prev.running }));
  }, []);

  const resetFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({ ...prev, running: false, remainSec: prev.totalSec }));
  }, []);

  const hideInspector = useCallback(() => {
    setInspector({ resourceId: null, pos: null });
    setState((prev) => (prev.selectedResourceId ? { ...prev, selectedResourceId: null } : prev));
  }, [setState]);

  const openInspector = useCallback(
    (resource, anchorEl) => {
      let pos = null;
      if (window.innerWidth > 820 && anchorEl) {
        const rect = anchorEl.getBoundingClientRect();
        const popW = 342;
        const popH = 420;
        const left = isUr
          ? Math.max(12, Math.min(window.innerWidth - popW - 14, rect.left))
          : Math.max(12, Math.min(window.innerWidth - popW - 14, rect.right - popW));
        const top = Math.max(58, Math.min(window.innerHeight - popH - 68, rect.top));
        pos = { left, top };
      }
      setInspector({ resourceId: resource.id, pos });
      setState((prev) => ({ ...prev, selectedResourceId: resource.id }));
    },
    [isUr, setState]
  );

  const openStudyReader = useCallback(
    (resource) => {
      hideInspector();
      setStudyResourceId(resource.id);
    },
    [hideInspector]
  );

  const closeStudyPane = useCallback(() => setStudyResourceId(null), []);
  const openModal = useCallback((type, payload = null) => setActiveModal({ type, payload }), []);
  const closeModal = useCallback(() => setActiveModal(null), []);
  const toggleMenu = useCallback((type, rect) => {
    setOpenMenu((prev) => (prev && prev.type === type ? null : { type, rect }));
  }, []);
  const closeMenu = useCallback(() => setOpenMenu(null), []);

  const switchView = useCallback(
    (mode, courseId = null, pushHist = true) => {
      setState((prev) => {
        const nextCourseId = courseId !== null ? courseId : prev.activeCourseId;
        const nextCollapsed = window.innerWidth <= 820 ? true : prev.sidebarCollapsed;
        return {
          ...prev,
          activeMode: mode,
          activeCourseId: nextCourseId,
          typeFilter: courseId !== null ? 'all' : prev.typeFilter,
          tagFilter: courseId !== null ? 'all' : prev.tagFilter,
          sidebarCollapsed: nextCollapsed,
          selectedResourceId: null,
        };
      });
      setInspector({ resourceId: null, pos: null });
      setKbdFocusIndex(-1);

      if (pushHist) {
        setNavHistory((prev) => {
          const sliced = prev.slice(0, navIndex + 1);
          const next = [...sliced, { mode, courseId: courseId !== null ? courseId : state.activeCourseId }];
          setNavIndex(next.length - 1);
          return next;
        });
      }
    },
    [navIndex, state.activeCourseId, setState]
  );

  const navBack = useCallback(() => {
    if (navIndex > 0) {
      const nextIdx = navIndex - 1;
      setNavIndex(nextIdx);
      const h = navHistory[nextIdx];
      switchView(h.mode, h.courseId, false);
    }
  }, [navIndex, navHistory, switchView]);

  const navForward = useCallback(() => {
    if (navIndex < navHistory.length - 1) {
      const nextIdx = navIndex + 1;
      setNavIndex(nextIdx);
      const h = navHistory[nextIdx];
      switchView(h.mode, h.courseId, false);
    }
  }, [navIndex, navHistory, switchView]);

  const toggleMastered = useCallback(
    (id) => {
      const target = state.resources.find((r) => r.id === id);
      if (!target) return;
      const nextMastered = !target.mastered;
      updateResource(id, (r) => ({
        ...r,
        mastered: nextMastered,
        progress: nextMastered ? 100 : r.progress === 100 ? 50 : r.progress,
      }));
      showToast(
        nextMastered
          ? isUr
            ? 'وسائل مکمل شدہ میں شامل ہو گیا'
            : `Mastered "${target.title}"`
          : isUr
            ? 'مطالعہ فہرست میں واپس شامل کیا گیا'
            : 'Moved back to study list'
      );
    },
    [state.resources, updateResource, showToast, isUr]
  );

  const togglePin = useCallback(
    (id, notify = false) => {
      const target = state.resources.find((r) => r.id === id);
      if (!target) return;
      const nextPinned = !target.pinned;
      updateResource(id, { pinned: nextPinned });
      if (notify) showToast(nextPinned ? `Pinned "${target.title}"` : 'Unpinned resource');
    },
    [state.resources, updateResource, showToast]
  );

  const deleteResourceWithUndo = useCallback(
    (id) => {
      const idx = state.resources.findIndex((r) => r.id === id);
      if (idx === -1) return;
      const removed = state.resources[idx];
      setState((prev) => ({
        ...prev,
        resources: prev.resources.filter((r) => r.id !== id),
      }));
      hideInspector();
      if (studyResourceId === id) setStudyResourceId(null);
      showToast(
        isUr ? 'وسائل حذف کر دیا گیا' : `Deleted "${removed.title}"`,
        () => {
          setState((prev) => {
            const next = [...prev.resources];
            next.splice(Math.min(idx, next.length), 0, removed);
            return { ...prev, resources: next };
          });
          showToast(isUr ? 'بحال کر دیا گیا' : 'Restored resource');
        },
        () => {
          if (removed.hasLocalFile) idbDeleteFile(removed.id);
        }
      );
    },
    [state.resources, setState, hideInspector, studyResourceId, showToast, isUr]
  );

  const rateResourceSM2 = useCallback(
    (id, quality) => {
      const target = state.resources.find((r) => r.id === id);
      if (!target) return;
      const nextSm2 = computeSM2(target.sm2, quality);
      updateResource(id, { sm2: nextSm2 });
      showToast(
        isUr
          ? 'SM-2 وقفہ اپ ڈیٹ ہو گیا'
          : `Scheduled next review (${nextSm2.interval ? nextSm2.interval + 'd' : '1m'})`
      );
    },
    [state.resources, updateResource, showToast, isUr]
  );

  const scheduleResource = useCallback(
    (resource) => {
      const course = getCourse(resource.courseId);
      const wk = toIsoDate(getMondayOfWeek(new Date(), 0));
      setState((prev) => ({
        ...prev,
        schedule: [
          ...prev.schedule,
          {
            id: 'se_' + Date.now(),
            weekKey: wk,
            courseId: resource.courseId,
            title: resource.title,
            dayIdx: 2,
            start: 15.0,
            end: 16.0,
            color: course?.eventColor || 'blue',
          },
        ],
      }));
      switchView('schedule');
      showToast(isUr ? 'شیڈول میں شامل کر دیا گیا' : `Scheduled "${resource.title}" on Wed 15:00`);
    },
    [getCourse, setState, switchView, showToast, isUr]
  );

  // Structured, XSS-free Ask Anything handler
  const handleAsk = useCallback(
    (raw) => {
      const q = raw.trim();
      if (!q) return;
      const lower = q.toLowerCase();

      if (lower.includes('urdu') || q.includes('اردو')) {
        setState((prev) => ({ ...prev, lang: 'ur' }));
        setAskCard({
          open: true,
          payload: { type: 'highlight', prefix: 'انٹرفیس کو ', bold: 'اردو (RTL)', suffix: ' میں تبدیل کر دیا گیا ہے۔' },
        });
        return;
      }
      if (lower.includes('english')) {
        setState((prev) => ({ ...prev, lang: 'en' }));
        setAskCard({
          open: true,
          payload: { type: 'highlight', prefix: 'Switched interface to ', bold: 'English (LTR)', suffix: '.' },
        });
        return;
      }
      if (lower.includes('dark mode') || lower.includes('light mode') || lower.includes('toggle dark')) {
        const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
        setState((prev) => ({ ...prev, theme: nextTheme }));
        setAskCard({
          open: true,
          payload: isUr
            ? { type: 'text', text: 'تھیم تبدیل کر دی گئی۔' }
            : {
                type: 'highlight',
                prefix: 'Switched to ',
                bold: nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode',
                suffix: '.',
              },
        });
        return;
      }
      if (q.startsWith('http://') || q.startsWith('https://')) {
        const type = lower.includes('youtube')
          ? 'video'
          : lower.includes('github')
            ? 'code'
            : lower.includes('.pdf') || lower.includes('arxiv')
              ? 'pdf'
              : 'link';
        const fallbackCourse = state.courses[0]?.id || 'cs301';
        const courseId = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
          ? fallbackCourse
          : state.activeCourseId;
        const newRes = {
          id: 'r_' + Date.now(),
          title: q.replace(/^https?:\/\//, '').slice(0, 48),
          courseId,
          type,
          url: q,
          duration: '15m',
          pages: '',
          due: 'Today',
          dueStyle: 'blue',
          flag: 'none',
          pinned: false,
          mastered: false,
          progress: 0,
          tags: [],
          checklist: [],
          notes: '',
        };
        setState((prev) => ({ ...prev, resources: [newRes, ...prev.resources] }));
        const c = getCourse(courseId);
        setAskCard({
          open: true,
          payload: isUr
            ? { type: 'highlight', prefix: 'لنک ', bold: courseName(c), suffix: ' میں محفوظ ہو گیا۔' }
            : { type: 'highlight', prefix: 'Saved link in ', bold: c?.name || 'Library', suffix: '.' },
        });
        return;
      }
      if (lower.includes('pdf')) {
        const pdfs = state.resources.filter((r) => r.type === 'pdf');
        setAskCard({
          open: true,
          payload: {
            type: 'list',
            headingCount: pdfs.length,
            headingSuffix: ' PDFs:',
            items: pdfs.slice(0, 4).map((r) => ({
              id: r.id,
              title: r.title,
              meta: getCourse(r.courseId)?.code || '',
            })),
          },
        });
        return;
      }
      if (lower.includes('due') || lower.includes('soon')) {
        const due = state.resources.filter((r) => r.due && !r.mastered);
        setAskCard({
          open: true,
          payload: due.length
            ? {
                type: 'list',
                items: due.slice(0, 4).map((r) => ({
                  id: r.id,
                  title: r.title,
                  meta: r.due,
                })),
              }
            : { type: 'text', text: t('noMatchesSub') },
        });
        return;
      }
      const matches = state.resources.filter(
        (r) =>
          r.title.toLowerCase().includes(lower) ||
          (r.notes || '').toLowerCase().includes(lower) ||
          (r.tags || []).some((tg) => tg.toLowerCase().includes(lower))
      );
      setAskCard({
        open: true,
        payload: matches.length
          ? {
              type: 'list',
              items: matches.slice(0, 4).map((r) => ({ id: r.id, title: r.title, meta: '' })),
            }
          : { type: 'text', text: t('noMatchesSub') },
      });
    },
    [state.theme, state.activeCourseId, state.courses, state.resources, isUr, setState, getCourse, courseName, t]
  );

  const openVoicePrompt = useCallback(() => {
    setAskCard({
      open: true,
      payload: {
        type: 'text',
        text: isUr
          ? 'فوری محفوظ کرنے کے لیے کوئی بھی لنک پیسٹ کریں یا نیچے دیے گئے آپشن آزمائیں۔'
          : 'Paste any study link (YouTube, GitHub, arXiv, PDF) to save it instantly, or try a quick action below.',
      },
    });
  }, [isUr]);

  const closeAskCard = useCallback(() => setAskCard((prev) => ({ ...prev, open: false })), []);

  const resetToCleanVault = useCallback(() => {
    resetToBlankState();
    closeModal();
    showToast(isUr ? 'خالی والٹ تیار ہے' : 'Started clean blank vault');
  }, [resetToBlankState, closeModal, showToast, isUr]);

  const resetToDemoVault = useCallback(() => {
    resetToDemoState();
    closeModal();
    showToast(isUr ? 'ڈیمو ڈیٹا بحال ہو گیا' : 'Loaded demo library');
  }, [resetToDemoState, closeModal, showToast, isUr]);

  const setLanguage = useCallback(
    (code) => {
      setState((prev) => ({ ...prev, lang: code }));
      closeMenu();
      const picked = LANG_OPTIONS.find((x) => x.code === code);
      showToast(`Language: ${picked ? picked.label : code}`);
    },
    [setState, closeMenu, showToast]
  );

  const value = {
    isMobile,
    switchView,
    navBack,
    navForward,
    inspector,
    openInspector,
    hideInspector,
    studyResourceId,
    openStudyReader,
    closeStudyPane,
    activeModal,
    openModal,
    closeModal,
    openMenu,
    toggleMenu,
    closeMenu,
    askCard,
    handleAsk,
    openVoicePrompt,
    closeAskCard,
    toast,
    showToast,
    triggerUndo,
    focusTimer,
    setFocusPreset,
    setFocusCourse,
    toggleFocusTimer,
    resetFocusTimer,
    flashcardState,
    setFlashcardState,
    kbdFocusIndex,
    setKbdFocusIndex,
    toggleMastered,
    togglePin,
    deleteResourceWithUndo,
    rateResourceSM2,
    scheduleResource,
    resetToCleanVault,
    resetToDemoVault,
    setLanguage,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
