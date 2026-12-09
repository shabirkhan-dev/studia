import { describe, expect, test } from 'bun:test';
import { sanitizeLibraryState } from './state-sanitizer';

const fallbackState = {
  theme: 'light',
  lang: 'en',
  term: 'Fall 2026',
  terms: ['Fall 2026'],
  studentName: '',
  activeMode: 'course',
  activeCourseId: 'cs301',
  typeFilter: 'all',
  tagFilter: 'all',
  viewLayout: 'list',
  sortBy: 'newest',
  activeNoteId: 'sn1',
  activeAgentId: 'sora',
  citationFormat: 'apa',
  selectedResourceId: null,
  sidebarCollapsed: false,
  courses: [
    {
      id: 'cs301',
      name: 'Computer Science',
      urName: '',
      code: 'CS 301',
      color: '#1d8cf8',
      eventColor: 'blue',
      examTitle: '',
      examDate: '',
      examLabel: '',
      subtitle: '',
      urSubtitle: '',
      cover: 'assets/cover-fallback.jpg',
      activeDot: false,
    },
  ],
  resources: [],
  notes: [],
  schedule: [],
  studyHours: [],
  studySessions: [],
};

describe('sanitizeLibraryState', () => {
  test('strips scriptable URLs, bad covers, and bad colors from imported state', () => {
    const sanitized = sanitizeLibraryState(
      {
        courses: [
          {
            id: 'evil101',
            name: 'Imported Course',
            code: 'EVL 101',
            color: 'red; background:url(javascript:alert(1))',
            cover: 'javascript:alert(1)',
          },
        ],
        resources: [
          {
            id: 'r1',
            title: 'Click me',
            courseId: 'evil101',
            type: 'link',
            url: 'JaVaScRiPt:alert(1)',
            progress: 250,
            tags: ['#ok', 42],
            checklist: [{ text: 'step', done: 'yes' }, 'junk'],
          },
          {
            id: 'r2',
            title: { nested: 'object' },
            courseId: 'evil101',
            type: 'link',
            url: 'https://example.com/good',
            progress: 'lots',
          },
        ],
        notes: 'not-an-array',
      },
      fallbackState
    );

    expect(sanitized).not.toBeNull();
    expect(sanitized.resources).toHaveLength(2);
    expect(sanitized.resources[0].url).toBe('');
    expect(sanitized.resources[0].progress).toBe(100);
    expect(sanitized.resources[0].tags).toEqual(['#ok']);
    expect(sanitized.resources[0].checklist).toEqual([{ text: 'step', done: false }]);
    expect(sanitized.resources[1].title).toBe('Untitled');
    expect(sanitized.resources[1].url).toBe('https://example.com/good');
    expect(sanitized.courses[0].cover).toBe(fallbackState.courses[0].cover);
    expect(sanitized.courses[0].color).toBe('#1d8cf8');
    expect(sanitized.notes).toEqual([]);
    expect(sanitized.activeCourseId).toBe('evil101');
  });

  test('preserves canonical SM-2 state and recovers the legacy alias shape', () => {
    const base = { courses: fallbackState.courses, resources: [] };
    const canonical = sanitizeLibraryState(
      {
        ...base,
        resources: [
          { id: 'r1', title: 'Card', courseId: 'cs301', sm2: { reps: 3, interval: 9, ef: 2.4, nextReview: 1767225600000 } },
        ],
      },
      fallbackState
    );
    expect(canonical.resources[0].sm2).toEqual({ reps: 3, interval: 9, ef: 2.4, nextReview: 1767225600000 });

    const legacy = sanitizeLibraryState(
      {
        ...base,
        resources: [
          { id: 'r1', title: 'Card', courseId: 'cs301', sm2: { ease: 2.1, repetitions: 2, interval: 4, dueDate: '2026-01-01T00:00:00.000Z' } },
        ],
      },
      fallbackState
    );
    expect(legacy.resources[0].sm2.reps).toBe(2);
    expect(legacy.resources[0].sm2.ef).toBeCloseTo(2.1);
    expect(legacy.resources[0].sm2.nextReview).toBe(Date.parse('2026-01-01T00:00:00.000Z'));
  });

  test('does not inject demo collections, re-homes orphans, and whitelists enums', () => {
    const fallbackWithDemo = {
      ...fallbackState,
      notes: [{ id: 'demo-note', title: 'Demo', courseId: 'cs301', updated: '', body: '' }],
      studySessions: [{ id: 'demo-session' }],
    };
    const sanitized = sanitizeLibraryState(
      {
        courses: fallbackState.courses,
        resources: [{ id: 'r1', title: 'Orphan', courseId: 'deleted-course' }],
        notes: [{ id: 'n1', title: 'Mine', courseId: 'ghost', updated: '', body: 'hi' }],
        activeMode: 'bogus-mode',
        sortBy: 'bogus-sort',
        viewLayout: 'bogus-layout',
        citationFormat: 'docx',
        typeFilter: 'bogus',
        activeNoteId: 'missing-note',
      },
      fallbackWithDemo
    );
    expect(sanitized.resources[0].courseId).toBe('cs301');
    expect(sanitized.notes[0].courseId).toBe('cs301');
    expect(sanitized.activeMode).toBe('course');
    expect(sanitized.sortBy).toBe('newest');
    expect(sanitized.viewLayout).toBe('list');
    expect(sanitized.citationFormat).toBe('apa');
    expect(sanitized.typeFilter).toBe('all');
    expect(sanitized.activeNoteId).toBe('n1');
    expect(sanitized.studySessions).toEqual([]);

    const missingCollections = sanitizeLibraryState(
      { courses: fallbackState.courses, resources: [] },
      fallbackWithDemo
    );
    expect(missingCollections.notes).toEqual([]);
    expect(missingCollections.schedule).toEqual([]);
    expect(missingCollections.studyHours).toEqual([]);
  });

  test('normalizes schedule blocks to calendar invariants and dedupes by id', () => {
    const sanitized = sanitizeLibraryState(
      {
        courses: fallbackState.courses,
        resources: [],
        schedule: [
          { id: 'b1', title: 'Wild', dayIdx: 9, start: 4, end: 4.2, color: 'neon', weekKey: 'junk' },
          { id: 'b1', title: 'Duplicate', dayIdx: 1, start: 10, end: 11 },
          { id: 'b2', title: 'Fine', dayIdx: 1.9, start: 10.24, end: 11.26 },
        ],
      },
      fallbackState
    );
    expect(sanitized.schedule).toHaveLength(2);
    expect(sanitized.schedule[0]).toMatchObject({ dayIdx: 4, start: 8, end: 8.5, color: 'blue', weekKey: '' });
    expect(sanitized.schedule[1]).toMatchObject({ dayIdx: 1, start: 10, end: 11.5 });
  });

  test('normalizes inconsistent mastered/progress pairs', () => {
    const sanitized = sanitizeLibraryState(
      {
        courses: fallbackState.courses,
        resources: [
          { id: 'r1', title: 'Done but unmarked', courseId: 'cs301', progress: 100, mastered: false },
          { id: 'r2', title: 'Marked but partial', courseId: 'cs301', progress: 40, mastered: true },
        ],
      },
      fallbackState
    );
    expect(sanitized.resources[0].mastered).toBe(true);
    expect(sanitized.resources[1].mastered).toBe(false);
    expect(sanitized.resources[1].progress).toBe(40);
  });

  test('rejects state without usable course/resource arrays', () => {
    expect(sanitizeLibraryState(null, fallbackState)).toBeNull();
    expect(sanitizeLibraryState('junk', fallbackState)).toBeNull();
    expect(sanitizeLibraryState({ courses: 'nope', resources: [] }, fallbackState)).toBeNull();
    expect(sanitizeLibraryState({ courses: [], resources: [] }, fallbackState)).toBeNull();
    expect(sanitizeLibraryState({ courses: [{ name: 'no id' }], resources: [] }, fallbackState)).toBeNull();
  });
});
