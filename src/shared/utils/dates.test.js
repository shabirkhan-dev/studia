import { describe, expect, test } from 'bun:test';
import {
  computeStudyStreak,
  formatExamCountdown,
  formatHour,
  getInitials,
  getWeekDays,
  isValidIsoDate,
  toIsoDate,
} from './dates';

describe('dates & streak helpers', () => {
  test('computes 5 weekdays starting on Monday and marks today', () => {
    const wed = new Date(2026, 11, 9); // Wed Dec 9 2026
    const week = getWeekDays(0, 'en', wed);
    expect(week.weekKey).toBe('2026-12-07');
    expect(week.days).toHaveLength(5);
    expect(week.days[0].num).toBe(7);
    expect(week.days[2].today).toBe(true);
  });

  test('computes dynamic exam countdown relative to today', () => {
    const today = new Date(2026, 11, 8);
    expect(formatExamCountdown({ examTitle: 'Midterm', examDate: '2026-12-12' }, today)).toBe('Midterm · 4d left');
    expect(formatExamCountdown({ examTitle: 'Final', examDate: '2026-12-08' }, today)).toBe('Final · Today');
  });

  test('computes consecutive day study streak', () => {
    const today = new Date(2026, 11, 8);
    const sessions = [
      { dateIso: toIsoDate(new Date(2026, 11, 8)) },
      { dateIso: toIsoDate(new Date(2026, 11, 7)) },
      { dateIso: toIsoDate(new Date(2026, 11, 6)) },
      { dateIso: toIsoDate(new Date(2026, 11, 4)) },
    ];
    expect(computeStudyStreak(sessions, today)).toBe(3);
  });

  test('generates avatar initials', () => {
    expect(getInitials('Shabir Khan')).toBe('SK');
    expect(getInitials('Studia')).toBe('ST');
  });

  test('formats fractional hours by real minutes, not a fixed :30', () => {
    expect(formatHour(10.25)).toBe('10:15');
    expect(formatHour(10.75)).toBe('10:45');
    expect(formatHour(10)).toBe('10:00');
    expect(formatHour(10.5)).toBe('10:30');
  });

  test('validates ISO dates strictly, rejecting rollovers', () => {
    expect(isValidIsoDate('2026-12-09')).toBe(true);
    expect(isValidIsoDate('2026-02-31')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('09/12/2026')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
    expect(isValidIsoDate(undefined)).toBe(false);
  });

  test('falls back cleanly for an invalid exam date instead of NaN', () => {
    const today = new Date(2026, 11, 8);
    expect(formatExamCountdown({ examDate: 'not-a-date' }, today)).toBe('Set Exam');
    expect(formatExamCountdown({ examDate: '2026-02-31', examLabel: 'Finals week' }, today)).toBe('Finals week');
  });
});
