import { describe, expect, test } from 'bun:test';
import { sanitizeCoverUrl, sanitizeUrl } from './helpers';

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
  });
});
