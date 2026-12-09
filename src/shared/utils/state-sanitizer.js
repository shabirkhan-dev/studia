import { LANG_OPTIONS } from '@/shared/data/i18n';
import { sanitizeCoverUrl, sanitizeUrl } from '@/shared/utils/helpers';
import { isValidIsoDate } from '@/shared/utils/dates';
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
const VALID_MODES = new Set(['course', 'schedule', 'analytics', 'focus', 'notes', 'agent']);
const VALID_SORTS = new Set(['newest', 'priority', 'unmastered', 'urgency']);
const VALID_LAYOUTS = new Set(['list', 'grid']);
const VALID_CITATION_FORMATS = new Set(['apa', 'mla', 'bibtex']);
const VALID_FLAGS = new Set(['none', 'orange', 'red']);
const VALID_EVENT_COLORS = new Set(['blue', 'lavender', 'pink', 'orange', 'green']);
const SCHEDULE_START_HOUR = 8;
const SCHEDULE_END_HOUR = 19;

// Imports get strict caps; the user's own locally-saved state must never be
// silently truncated on reload, so trusted loads get generous limits.
function contentLimits(trusted) {
  return trusted
    ? { title: 5000, notes: 1000000, body: 1000000, tagItems: 1000, tagLength: 500, checklistItems: 10000, checklistText: 5000 }
    : { title: 500, notes: 20000, body: 50000, tagItems: 50, tagLength: 100, checklistItems: 200, checklistText: 500 };
}

function pickWhitelisted(value, validValues, fallback) {
  return validValues.has(value) ? value : fallback;
}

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

function asStringList(value, maxItems = 50, maxItemLength = 100) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === 'string')
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxItemLength));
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
    examDate: isValidIsoDate(rawCourse.examDate) ? rawCourse.examDate.trim() : '',
    examLabel: asString(rawCourse.examLabel, '', 100),
    subtitle: asString(rawCourse.subtitle, '', 300),
    urSubtitle: asString(rawCourse.urSubtitle, '', 300),
    cover: sanitizeCoverUrl(rawCourse.cover) || fallbackCourse.cover || '',
    activeDot: asBoolean(rawCourse.activeDot),
  };
}

function sanitizeChecklist(rawChecklist, limits) {
  if (!Array.isArray(rawChecklist)) return [];
  return rawChecklist
    .filter((item) => item && typeof item === 'object')
    .slice(0, limits.checklistItems)
    .map((item) => ({
      text: asString(item.text, '', limits.checklistText),
      done: asBoolean(item.done),
    }));
}

// Canonical SM-2 shape is { reps, interval, ef, nextReview } (see sm2.js).
// Accept the legacy alias keys written by an earlier sanitizer version so
// existing saved/imported states recover instead of going NaN.
function sanitizeSm2(rawSm2) {
  if (!rawSm2 || typeof rawSm2 !== 'object') return undefined;
  const nextReviewValue = Number(rawSm2.nextReview);
  const parsedDueDate = Date.parse(rawSm2.dueDate ?? '');
  return {
    reps: Math.max(0, Math.trunc(asFiniteNumber(rawSm2.reps ?? rawSm2.repetitions, 0))),
    interval: Math.max(0, Math.trunc(asFiniteNumber(rawSm2.interval, 0))),
    ef: Math.max(1.3, asFiniteNumber(rawSm2.ef ?? rawSm2.ease, 2.5)),
    nextReview: Number.isFinite(nextReviewValue)
      ? nextReviewValue
      : Number.isFinite(parsedDueDate)
        ? parsedDueDate
        : 0,
  };
}

function sanitizeResource(rawResource, limits) {
  if (!rawResource || typeof rawResource !== 'object' || typeof rawResource.id !== 'string' || !rawResource.id) {
    return null;
  }
  const type = asString(rawResource.type, 'link', 50);
  const checklist = sanitizeChecklist(rawResource.checklist, limits);
  const rawFlag = asString(rawResource.flag, 'none', 20);
  const progress = asProgress(rawResource.progress);
  return {
    id: rawResource.id.slice(0, 100),
    title: asString(rawResource.title, 'Untitled', limits.title),
    courseId: asString(rawResource.courseId, '', 100),
    type: TYPE_META[type] ? type : 'link',
    url: sanitizeUrl(rawResource.url),
    duration: asString(rawResource.duration, '', 50),
    pages: asString(rawResource.pages, '', 50),
    due: asString(rawResource.due, '', 100),
    dueStyle: asString(rawResource.dueStyle, '', 50),
    flag: VALID_FLAGS.has(rawFlag) ? rawFlag : 'none',
    pinned: asBoolean(rawResource.pinned),
    // Keep the mastered/progress pair consistent under slider semantics;
    // checklist toggles re-derive both at edit time (see inspector).
    mastered: progress >= 100,
    progress,
    tags: asStringList(rawResource.tags, limits.tagItems, limits.tagLength),
    checklist,
    notes: asString(rawResource.notes, '', limits.notes),
    hasLocalFile: asBoolean(rawResource.hasLocalFile),
    sm2: sanitizeSm2(rawResource.sm2),
  };
}

function sanitizeNote(rawNote, limits) {
  if (!rawNote || typeof rawNote !== 'object' || typeof rawNote.id !== 'string' || !rawNote.id) return null;
  return {
    id: rawNote.id.slice(0, 100),
    title: asString(rawNote.title, 'Untitled', limits.title),
    courseId: asString(rawNote.courseId, '', 100),
    updated: asString(rawNote.updated, '', 50),
    body: asString(rawNote.body, '', limits.body),
  };
}

function sanitizeScheduleBlock(rawBlock) {
  if (!rawBlock || typeof rawBlock !== 'object' || typeof rawBlock.id !== 'string' || !rawBlock.id) return null;
  // Enforce the calendar invariants the renderer assumes: a real day index
  // and a snapped, in-window range with positive duration. Anything else
  // would render invisibly or off-grid.
  const dayIdx = Math.min(4, Math.max(0, Math.trunc(asFiniteNumber(rawBlock.dayIdx, 0))));
  const start = Math.min(
    SCHEDULE_END_HOUR - 0.5,
    Math.max(SCHEDULE_START_HOUR, Math.round(asFiniteNumber(rawBlock.start, SCHEDULE_START_HOUR) * 2) / 2),
  );
  const end = Math.min(
    SCHEDULE_END_HOUR,
    Math.max(start + 0.5, Math.round(asFiniteNumber(rawBlock.end, start + 1) * 2) / 2),
  );
  const rawColor = asString(rawBlock.color, 'blue', 50);
  return {
    id: rawBlock.id.slice(0, 100),
    weekKey: isValidIsoDate(rawBlock.weekKey) ? rawBlock.weekKey.trim() : '',
    courseId: asString(rawBlock.courseId, '', 100),
    title: asString(rawBlock.title, '', 500),
    dayIdx,
    start,
    end,
    color: VALID_EVENT_COLORS.has(rawColor) ? rawColor : 'blue',
  };
}

function sanitizeStudyHours(rawHours) {
  if (!rawHours || typeof rawHours !== 'object' || typeof rawHours.id !== 'string' || !rawHours.id) return null;
  return {
    id: rawHours.id.slice(0, 100),
    name: asString(rawHours.name, '', 200),
    urName: asString(rawHours.urName, '', 200),
    color: asColor(rawHours.color, '#0386fc'),
    minutes: Math.max(0, asFiniteNumber(rawHours.minutes)),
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
    minutes: Math.max(0, asFiniteNumber(rawSession.minutes)),
    courseId: asString(rawSession.courseId, '', 100),
    course: asString(rawSession.course, '', 200),
    color: asColor(rawSession.color, '#0386fc'),
  };
}

export function sanitizeLibraryState(rawState, fallbackState, options = {}) {
  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) return null;
  if (!Array.isArray(rawState.courses) || !Array.isArray(rawState.resources)) return null;
  const limits = contentLimits(Boolean(options.trustedLocal));

  const fallbackCourses = Array.isArray(fallbackState?.courses) ? fallbackState.courses : [];
  const courses = dedupeById(
    rawState.courses
      .slice(0, MAX_COURSES)
      .map((course, index) => sanitizeCourse(course, fallbackCourses[index]))
      .filter(Boolean)
  );
  if (!courses.length) return null;

  const courseIds = new Set(courses.map((course) => course.id));
  // Resources/notes pointing at a deleted course would vanish from every
  // course view; re-home them on the first course instead of dropping them.
  const remapOrphanCourseId = (item) =>
    courseIds.has(item.courseId) ? item : { ...item, courseId: courses[0].id };
  const resources = dedupeById(
    rawState.resources
      .slice(0, MAX_RESOURCES)
      .map((resource) => sanitizeResource(resource, limits))
      .filter(Boolean)
  ).map(remapOrphanCourseId);
  // Missing collections stay empty: borrowing demo collections from the
  // fallback state would inject fake notes/sessions into a real vault.
  const notes = Array.isArray(rawState.notes)
    ? dedupeById(
        rawState.notes
          .slice(0, MAX_COLLECTION)
          .map((note) => sanitizeNote(note, limits))
          .filter(Boolean)
      ).map(remapOrphanCourseId)
    : [];
  const schedule = Array.isArray(rawState.schedule)
    ? dedupeById(rawState.schedule.slice(0, MAX_COLLECTION).map(sanitizeScheduleBlock).filter(Boolean))
    : [];
  const studyHours = Array.isArray(rawState.studyHours)
    ? dedupeById(rawState.studyHours.slice(0, MAX_COLLECTION).map(sanitizeStudyHours).filter(Boolean))
    : [];
  const studySessions = Array.isArray(rawState.studySessions)
    ? dedupeById(rawState.studySessions.slice(0, MAX_COLLECTION).map(sanitizeStudySession).filter(Boolean))
    : [];

  const terms = asStringList(rawState.terms, 50);
  const activeCourseId = asString(rawState.activeCourseId, courses[0].id, 100);
  const fallbackTypeFilter = TYPE_META[fallbackState.typeFilter] || fallbackState.typeFilter === 'all'
    ? fallbackState.typeFilter
    : 'all';
  const rawActiveNoteId = asString(rawState.activeNoteId, '', 100);
  const activeNoteId = notes.some((note) => note.id === rawActiveNoteId)
    ? rawActiveNoteId
    : (notes[0]?.id ?? '');

  return {
    ...fallbackState,
    theme: rawState.theme === 'dark' ? 'dark' : 'light',
    lang: VALID_LANGS.has(rawState.lang) ? rawState.lang : fallbackState.lang,
    term: asString(rawState.term, fallbackState.term, 100),
    terms: terms.length ? terms : fallbackState.terms,
    studentName: asString(rawState.studentName, '', 100),
    activeMode: pickWhitelisted(rawState.activeMode, VALID_MODES, VALID_MODES.has(fallbackState.activeMode) ? fallbackState.activeMode : 'course'),
    activeCourseId:
      SMART_VIEWS.has(activeCourseId) || courseIds.has(activeCourseId) ? activeCourseId : courses[0].id,
    typeFilter: rawState.typeFilter === 'all' || TYPE_META[rawState.typeFilter] ? rawState.typeFilter : fallbackTypeFilter,
    tagFilter: asString(rawState.tagFilter, fallbackState.tagFilter, 100),
    viewLayout: pickWhitelisted(rawState.viewLayout, VALID_LAYOUTS, VALID_LAYOUTS.has(fallbackState.viewLayout) ? fallbackState.viewLayout : 'list'),
    sortBy: pickWhitelisted(rawState.sortBy, VALID_SORTS, VALID_SORTS.has(fallbackState.sortBy) ? fallbackState.sortBy : 'newest'),
    activeNoteId,
    activeAgentId: asString(rawState.activeAgentId, fallbackState.activeAgentId, 50),
    citationFormat: pickWhitelisted(rawState.citationFormat, VALID_CITATION_FORMATS, VALID_CITATION_FORMATS.has(fallbackState.citationFormat) ? fallbackState.citationFormat : 'apa'),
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
