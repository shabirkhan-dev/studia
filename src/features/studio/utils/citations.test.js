import { describe, expect, test } from 'bun:test';
import { formatCitation } from './citations';

const sampleResource = {
  title: 'Attention Is All You Need',
  url: 'https://arxiv.org/abs/1706.03762',
};

const sampleCourse = {
  name: 'Research & Thesis',
  code: 'RES 499',
};

describe('formatCitation', () => {
  test('formats APA citation', () => {
    const apa = formatCitation(sampleResource, sampleCourse, 'Fall 2026', 'apa');
    expect(apa).toBe(
      'Attention Is All You Need. (2026). RES 499: Research & Thesis. Retrieved from https://arxiv.org/abs/1706.03762'
    );
  });

  test('formats MLA citation', () => {
    const mla = formatCitation(sampleResource, sampleCourse, 'Fall 2026', 'mla');
    expect(mla).toContain('"Attention Is All You Need." Research & Thesis (RES 499), Fall 2026');
  });

  test('formats BibTeX citation', () => {
    const bib = formatCitation(sampleResource, sampleCourse, 'Fall 2026', 'bibtex');
    expect(bib).toContain('@misc{attentionis2026,');
    expect(bib).toContain('title = {Attention Is All You Need}');
  });

  test('escapes BibTeX-special characters and disambiguates keys by resource id', () => {
    const tricky = { id: 'r_abc123xyz', title: '100% {Dynamic} &_more', url: 'https://example.com/a_b' };
    const bib = formatCitation(tricky, sampleCourse, 'Fall 2026', 'bibtex');
    expect(bib).toContain('title = {100\\% \\{Dynamic\\} \\&\\_more}');
    expect(bib).toContain('@misc{100dynamic2026-rabc12,');
  });
});
