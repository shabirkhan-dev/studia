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

  test('rejects state without usable course/resource arrays', () => {
    expect(sanitizeLibraryState(null, fallbackState)).toBeNull();
    expect(sanitizeLibraryState('junk', fallbackState)).toBeNull();
    expect(sanitizeLibraryState({ courses: 'nope', resources: [] }, fallbackState)).toBeNull();
    expect(sanitizeLibraryState({ courses: [], resources: [] }, fallbackState)).toBeNull();
    expect(sanitizeLibraryState({ courses: [{ name: 'no id' }], resources: [] }, fallbackState)).toBeNull();
  });
});
