import { LANG_OPTIONS } from '@/shared/data/i18n';
import { sanitizeCoverUrl, sanitizeUrl } from '@/shared/utils/helpers';
import { TYPE_META } from '@/shared/data/constants';

// Imported backups and persisted state are untrusted input: rebuild state
// field-by-field from the fallback defaults so hostile values (javascript:
// URLs, non-array collections, oversized strings, bad colors) cannot reach
// rendering or storage. Returns null when the shape is unusable.
const MAX_COURSES = 100;
const MAX_RESOURCES = 5000;
const MAX_COLLECTION = 5000;
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const VALID_LANGS = new Set(LANG_OPTIONS.map((option) => option.code));
const SMART_VIEWS = new Set(['All', 'Pinned', 'Mastered']);

function asString(value, fallback = '', maxLength = 500) {
  return typeof value === 'string' ? value.slice(0, maxLength) : fallback;
}

function asBoolean(value, fallback = false) {
  return typeof value === 'boolean' ? value : fallback;
}

function asProgress(value) {
  const num = Number(value);
  return Number.isFinite(num) ? Math.min(100, Math.max(0, Math.round(num))) : 0;
}

function asFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function asColor(value, fallback) {
  return typeof value === 'string' && HEX_COLOR.test(value.trim()) ? value.trim() : fallback;
}

function asStringList(value, maxItems = 50) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === 'string')
    .slice(0, maxItems)
    .map((item) => item.slice(0, 100));
}

function dedupeById(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function sanitizeCourse(rawCourse, fallbackCourse = {}) {
  if (!rawCourse || typeof rawCourse !== 'object' || typeof rawCourse.id !== 'string' || !rawCourse.id) {
    return null;
  }
  return {
    id: rawCourse.id.slice(0, 100),
    name: asString(rawCourse.name, 'Untitled', 200),
    urName: asString(rawCourse.urName, '', 200),
    code: asString(rawCourse.code, '', 100),
    color: asColor(rawCourse.color, fallbackCourse.color || '#0386fc'),
    eventColor: asString(rawCourse.eventColor, 'blue', 50),
    examTitle: asString(rawCourse.examTitle, '', 100),
    examDate: asString(rawCourse.examDate, '', 50),
    examLabel: asString(rawCourse.examLabel, '', 100),
    subtitle: asString(rawCourse.subtitle, '', 300),
    urSubtitle: asString(rawCourse.urSubtitle, '', 300),
    cover: sanitizeCoverUrl(rawCourse.cover) || fallbackCourse.cover || '',
    activeDot: asBoolean(rawCourse.activeDot),
  };
}

function sanitizeChecklist(rawChecklist) {
  if (!Array.isArray(rawChecklist)) return [];
  return rawChecklist
    .filter((item) => item && typeof item === 'object')
    .slice(0, 200)
    .map((item) => ({
      text: asString(item.text, '', 500),
      done: asBoolean(item.done),
    }));
}

function sanitizeSm2(rawSm2) {
  if (!rawSm2 || typeof rawSm2 !== 'object') return undefined;
  return {
    ease: asFiniteNumber(rawSm2.ease, 2.5),
    interval: asFiniteNumber(rawSm2.interval),
    repetitions: asFiniteNumber(rawSm2.repetitions),
    dueDate: asString(rawSm2.dueDate, '', 50),
  };
}

function sanitizeResource(rawResource) {
  if (!rawResource || typeof rawResource !== 'object' || typeof rawResource.id !== 'string' || !rawResource.id) {
    return null;
  }
  const type = asString(rawResource.type, 'link', 50);
  return {
    id: rawResource.id.slice(0, 100),
    title: asString(rawResource.title, 'Untitled', 500),
    courseId: asString(rawResource.courseId, '', 100),
    type: TYPE_META[type] ? type : 'link',
    url: sanitizeUrl(rawResource.url),
    duration: asString(rawResource.duration, '', 50),
    pages: asString(rawResource.pages, '', 50),
    due: asString(rawResource.due, '', 100),
    dueStyle: asString(rawResource.dueStyle, '', 50),
    flag: asString(rawResource.flag, 'none', 20),
    pinned: asBoolean(rawResource.pinned),
    mastered: asBoolean(rawResource.mastered),
    progress: asProgress(rawResource.progress),
    tags: asStringList(rawResource.tags),
    checklist: sanitizeChecklist(rawResource.checklist),
    notes: asString(rawResource.notes, '', 20000),
    hasLocalFile: asBoolean(rawResource.hasLocalFile),
    sm2: sanitizeSm2(rawResource.sm2),
  };
}

function sanitizeNote(rawNote) {
  if (!rawNote || typeof rawNote !== 'object' || typeof rawNote.id !== 'string' || !rawNote.id) return null;
  return {
    id: rawNote.id.slice(0, 100),
    title: asString(rawNote.title, 'Untitled', 500),
    courseId: asString(rawNote.courseId, '', 100),
    updated: asString(rawNote.updated, '', 50),
    body: asString(rawNote.body, '', 50000),
  };
}

function sanitizeScheduleBlock(rawBlock) {
  if (!rawBlock || typeof rawBlock !== 'object' || typeof rawBlock.id !== 'string' || !rawBlock.id) return null;
  return {
    id: rawBlock.id.slice(0, 100),
    weekKey: asString(rawBlock.weekKey, '', 50),
    courseId: asString(rawBlock.courseId, '', 100),
    title: asString(rawBlock.title, '', 500),
    dayIdx: asFiniteNumber(rawBlock.dayIdx),
    start: asFiniteNumber(rawBlock.start),
    end: asFiniteNumber(rawBlock.end),
    color: asString(rawBlock.color, 'blue', 50),
  };
}

function sanitizeStudyHours(rawHours) {
  if (!rawHours || typeof rawHours !== 'object' || typeof rawHours.id !== 'string' || !rawHours.id) return null;
  return {
    id: rawHours.id.slice(0, 100),
    name: asString(rawHours.name, '', 200),
    urName: asString(rawHours.urName, '', 200),
    color: asColor(rawHours.color, '#0386fc'),
    minutes: asFiniteNumber(rawHours.minutes),
  };
}

function sanitizeStudySession(rawSession) {
  if (!rawSession || typeof rawSession !== 'object' || typeof rawSession.id !== 'string' || !rawSession.id) return null;
  return {
    id: rawSession.id.slice(0, 100),
    dateIso: asString(rawSession.dateIso, '', 50),
    date: asString(rawSession.date, '', 100),
    range: asString(rawSession.range, '', 100),
    duration: asString(rawSession.duration, '', 50),
    minutes: asFiniteNumber(rawSession.minutes),
    courseId: asString(rawSession.courseId, '', 100),
    course: asString(rawSession.course, '', 200),
    color: asColor(rawSession.color, '#0386fc'),
  };
}

export function sanitizeLibraryState(rawState, fallbackState) {
  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) return null;
  if (!Array.isArray(rawState.courses) || !Array.isArray(rawState.resources)) return null;

  const fallbackCourses = Array.isArray(fallbackState?.courses) ? fallbackState.courses : [];
  const courses = dedupeById(
    rawState.courses
      .slice(0, MAX_COURSES)
      .map((course, index) => sanitizeCourse(course, fallbackCourses[index]))
      .filter(Boolean)
  );
  if (!courses.length) return null;

  const courseIds = new Set(courses.map((course) => course.id));
  const resources = dedupeById(
    rawState.resources
      .slice(0, MAX_RESOURCES)
      .map(sanitizeResource)
      .filter(Boolean)
  );
  const notes = Array.isArray(rawState.notes)
    ? dedupeById(rawState.notes.slice(0, MAX_COLLECTION).map(sanitizeNote).filter(Boolean))
    : fallbackState.notes;
  const schedule = Array.isArray(rawState.schedule)
    ? rawState.schedule.slice(0, MAX_COLLECTION).map(sanitizeScheduleBlock).filter(Boolean)
    : fallbackState.schedule;
  const studyHours = Array.isArray(rawState.studyHours)
    ? rawState.studyHours.slice(0, MAX_COLLECTION).map(sanitizeStudyHours).filter(Boolean)
    : fallbackState.studyHours;
  const studySessions = Array.isArray(rawState.studySessions)
    ? rawState.studySessions.slice(0, MAX_COLLECTION).map(sanitizeStudySession).filter(Boolean)
    : fallbackState.studySessions;

  const terms = asStringList(rawState.terms, 50);
  const activeCourseId = asString(rawState.activeCourseId, courses[0].id, 100);

  return {
    ...fallbackState,
    theme: rawState.theme === 'dark' ? 'dark' : 'light',
    lang: VALID_LANGS.has(rawState.lang) ? rawState.lang : fallbackState.lang,
    term: asString(rawState.term, fallbackState.term, 100),
    terms: terms.length ? terms : fallbackState.terms,
    studentName: asString(rawState.studentName, '', 100),
    activeMode: asString(rawState.activeMode, fallbackState.activeMode, 50),
    activeCourseId:
      SMART_VIEWS.has(activeCourseId) || courseIds.has(activeCourseId) ? activeCourseId : courses[0].id,
    typeFilter: asString(rawState.typeFilter, fallbackState.typeFilter, 50),
    tagFilter: asString(rawState.tagFilter, fallbackState.tagFilter, 100),
    viewLayout: asString(rawState.viewLayout, fallbackState.viewLayout, 50),
    sortBy: asString(rawState.sortBy, fallbackState.sortBy, 50),
    activeNoteId: asString(rawState.activeNoteId, fallbackState.activeNoteId, 100),
    activeAgentId: asString(rawState.activeAgentId, fallbackState.activeAgentId, 50),
    citationFormat: asString(rawState.citationFormat, fallbackState.citationFormat, 20),
    selectedResourceId: null,
    sidebarCollapsed: asBoolean(rawState.sidebarCollapsed, fallbackState.sidebarCollapsed),
    courses,
    resources,
    notes,
    schedule,
    studyHours,
    studySessions,
  };
}
