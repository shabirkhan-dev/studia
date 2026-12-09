import { describe, expect, test } from 'bun:test';
import {
  createId,
  deriveChecklistProgress,
  getRemainingSeconds,
  sanitizeCoverUrl,
  sanitizeUrl,
} from './helpers';

describe('sanitizeUrl', () => {
  test('keeps http and https URLs', () => {
    expect(sanitizeUrl('https://example.com/path?q=1')).toBe('https://example.com/path?q=1');
    expect(sanitizeUrl(' http://example.com ')).toBe('http://example.com/');
  });

  test('rejects scriptable and non-http schemes, including obfuscated spellings', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('JaVaScRiPt:alert(1)')).toBe('');
    expect(sanitizeUrl(' javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('java\tscript:alert(1)')).toBe('');
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBe('');
    expect(sanitizeUrl('//evil.example.com/path')).toBe('');
    expect(sanitizeUrl('not a url')).toBe('');
    expect(sanitizeUrl(undefined)).toBe('');
    expect(sanitizeUrl(null)).toBe('');
  });
});

describe('sanitizeCoverUrl', () => {
  test('keeps bundled assets, http(s) images, blob and data:image covers', () => {
    expect(sanitizeCoverUrl('assets/cover-mesa-abc.jpg')).toBe('assets/cover-mesa-abc.jpg');
    expect(sanitizeCoverUrl('/src/shared/assets/cover-mesa.jpg')).toBe('/src/shared/assets/cover-mesa.jpg');
    expect(sanitizeCoverUrl('https://example.com/cover.jpg')).toBe('https://example.com/cover.jpg');
    expect(sanitizeCoverUrl('data:image/jpeg;base64,/9j/abc')).toBe('data:image/jpeg;base64,/9j/abc');
    expect(sanitizeCoverUrl('blob:https://example.com/123')).toBe('blob:https://example.com/123');
  });

  test('rejects executable cover values', () => {
    expect(sanitizeCoverUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeCoverUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeCoverUrl('//evil.example.com/cover.jpg')).toBe('');
    expect(sanitizeCoverUrl(undefined)).toBe('');
    expect(sanitizeCoverUrl('data:image/svg+xml,<svg onload=alert(1)>')).toBe('');
    expect(sanitizeCoverUrl('\\\\evil.example.com\\cover.jpg')).toBe('');
  });
});

describe('createId / deriveChecklistProgress / getRemainingSeconds', () => {
  test('creates unique prefixed ids', () => {
    const ids = new Set(Array.from({ length: 100 }, () => createId('r')));
    expect(ids.size).toBe(100);
    expect([...ids][0].startsWith('r_')).toBe(true);
  });

  test('derives progress and mastered from checklist completion', () => {
    expect(deriveChecklistProgress([])).toEqual({ progress: 0, mastered: false });
    expect(deriveChecklistProgress([{ done: true }, { done: false }])).toEqual({ progress: 50, mastered: false });
    expect(deriveChecklistProgress([{ done: true }, { done: true }])).toEqual({ progress: 100, mastered: true });
  });

  test('computes wall-clock remaining seconds, clamped at zero', () => {
    expect(getRemainingSeconds(61000, 1000)).toBe(60);
    expect(getRemainingSeconds(1500, 1000)).toBe(1);
    expect(getRemainingSeconds(500, 1000)).toBe(0);
    expect(getRemainingSeconds(NaN, 1000)).toBe(0);
  });
});
