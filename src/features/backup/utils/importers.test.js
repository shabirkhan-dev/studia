import { describe, expect, test } from 'bun:test';
import { parseBibTeX } from './importers';

describe('parseBibTeX', () => {
  test('extracts title, authors, year, and DOI URL from BibTeX entries', () => {
    const raw = `
      @inproceedings{vaswani2017attention,
        title={Attention Is All You Need},
        author={Ashish Vaswani and Noam Shazeer},
        year={2017},
        doi={10.48550/arXiv.1706.03762}
      }
    `;
    const entries = parseBibTeX(raw);
    expect(entries).toHaveLength(1);
    expect(entries[0].title).toBe('Attention Is All You Need');
    expect(entries[0].url).toBe('https://doi.org/10.48550/arXiv.1706.03762');
    expect(entries[0].notes).toBe('Authors: Ashish Vaswani and Noam Shazeer · Year: 2017');
    expect(entries[0].tags).toEqual(['#bibtex']);
  });

  test('drops scriptable URLs instead of importing them', () => {
    const raw = `
      @article{evil2026attack,
        title={Totally Normal Paper},
        url={javascript:alert(1)}
      }
    `;
    const entries = parseBibTeX(raw);
    expect(entries).toHaveLength(1);
    expect(entries[0].url).toBe('');
  });
});
