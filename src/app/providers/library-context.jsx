import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { I18N } from '@/shared/data/i18n';
import { STORAGE_KEY } from '@/shared/data/constants';
import {
  createDefaultState,
  createBlankState,
  isBlankPreviewSearch,
  loadInitialState,
} from '@/shared/data/defaults';
import { createId, formatDuration } from '@/shared/utils/helpers';
import { formatSessionDateLabel, formatSessionRange, toIsoDate } from '@/shared/utils/dates';
import { idbClearAllFiles } from '@/features/library/utils/file-db';

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  const isUr = state.lang === 'ur';
  const isRtl = state.lang === 'ur' || state.lang === 'ar';

  const t = useCallback(
    (key, vars) => {
      const raw = (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
      if (!vars) return raw;
      return raw.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? ''));
    },
    [state.lang]
  );

  const getCourse = useCallback(
    (id) => state.courses.find((c) => c.id === id) || state.courses[0],
    [state.courses]
  );

  const courseName = useCallback(
    (c) => (c ? (isUr && c.urName ? c.urName : c.name) : ''),
    [isUr]
  );

  const courseSub = useCallback(
    (c) => (c ? (isUr && c.urSubtitle ? c.urSubtitle : c.subtitle) : ''),
    [isUr]
  );

  const displayStudentName = state.studentName?.trim() ? state.studentName.trim() : t('studentName');

  // A ?blank=1 preview link must never overwrite the real saved vault:
  // the blank state is session-only in that tab.
  const isBlankPreviewRef = useRef(
    typeof window !== 'undefined' && isBlankPreviewSearch(window.location.search)
  );

  // Persist domain state to localStorage, debounced: typing in notes
  // otherwise re-stringifies and rewrites the whole vault per keystroke.
  // The pending write is flushed on pagehide/unmount so closing the tab
  // inside the debounce window does not lose the last change. Failures
  // (quota, private mode) are surfaced instead of silently reverting work.
  const latestStateRef = useRef(state);
  const persistLatestState = useCallback(() => {
    if (isBlankPreviewRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(latestStateRef.current));
    } catch (e) {
      console.error('Studia: failed to persist library state.', e);
      window.dispatchEvent(new CustomEvent('studia:persist-failed'));
    }
  }, []);

  useEffect(() => {
    latestStateRef.current = state;
    const timer = setTimeout(persistLatestState, 300);
    return () => clearTimeout(timer);
  }, [state, persistLatestState]);

  useEffect(() => {
    const flush = () => persistLatestState();
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      flush();
    };
  }, [persistLatestState]);

  // Sync <html> lang/dir, body.dark, and mobile PWA theme-color
  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('dark', state.theme === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', state.theme === 'dark' ? '#111113' : '#ebe8ef');
  }, [state.lang, isRtl, state.theme]);

  useEffect(() => {
    const isSmart = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId);
    const course = isSmart
      ? null
      : state.courses.find((c) => c.id === state.activeCourseId) || state.courses[0];
    document.documentElement.style.setProperty('--course-accent', course ? course.color : '#0386fc');
  }, [state.activeCourseId, state.courses]);

  const updateResource = useCallback((id, updater) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) =>
        r.id === id ? (typeof updater === 'function' ? updater(r) : { ...r, ...updater }) : r
      ),
    }));
  }, []);

  const updateCourse = useCallback((courseId, patch) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === courseId ? { ...c, ...patch } : c)),
    }));
  }, []);

  const addCourse = useCallback((newCourse) => {
    setState((prev) => ({
      ...prev,
      courses: [...prev.courses, newCourse],
      studyHours: [
        ...prev.studyHours,
        {
          id: newCourse.id,
          name: newCourse.name,
          urName: newCourse.urName || newCourse.name,
          color: newCourse.color,
          minutes: 0,
        },
      ],
    }));
  }, []);

  const logStudySession = useCallback((courseId, durationMins = 30) => {
    const now = new Date();
    setState((prev) => {
      const course = prev.courses.find((c) => c.id === courseId) || prev.courses[0];
      if (!course) return prev;

      const existingIdx = prev.studyHours.findIndex((h) => h.id === course.id);
      let nextHours;
      if (existingIdx >= 0) {
        nextHours = prev.studyHours.map((h, i) =>
          i === existingIdx ? { ...h, minutes: h.minutes + durationMins } : h
        );
      } else {
        nextHours = [
          ...prev.studyHours,
          {
            id: course.id,
            name: course.name,
            urName: course.urName || course.name,
            color: course.color,
            minutes: durationMins,
          },
        ];
      }

      const newSession = {
        id: createId('ss'),
        dateIso: toIsoDate(now),
        date: formatSessionDateLabel(now, state.lang),
        range: formatSessionRange(durationMins, now),
        duration: durationMins >= 60 ? formatDuration(durationMins) : `${durationMins}m`,
        minutes: durationMins,
        courseId: course.id,
        course: course.name,
        color: course.color,
      };

      return {
        ...prev,
        studyHours: nextHours,
        studySessions: [newSession, ...prev.studySessions],
      };
    });
  }, [state.lang]);

  const cycleFlag = useCallback(
    (id) => {
      const ord = ['none', 'orange', 'red'];
      updateResource(id, (r) => ({
        ...r,
        flag: ord[(ord.indexOf(r.flag || 'none') + 1) % ord.length],
      }));
    },
    [updateResource]
  );

  const resetToBlankState = useCallback(() => {
    idbClearAllFiles();
    setState(createBlankState());
  }, []);

  const resetToDemoState = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    idbClearAllFiles();
    setState(createDefaultState());
  }, []);

  const value = {
    state,
    setState,
    isUr,
    isRtl,
    t,
    getCourse,
    courseName,
    courseSub,
    displayStudentName,
    updateResource,
    updateCourse,
    addCourse,
    logStudySession,
    cycleFlag,
    resetToBlankState,
    resetToDemoState,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
