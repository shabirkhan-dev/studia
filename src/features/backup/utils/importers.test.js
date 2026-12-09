import { describe, expect, test } from 'bun:test';
import { buildBackupPayload, parseBackupPayload, parseBibTeX } from './importers';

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

describe('backup payload (v2 envelope with files + legacy plain state)', () => {
  test('round-trips the v2 envelope and filters malformed file entries', () => {
    const state = { courses: [], resources: [] };
    const payload = buildBackupPayload(state, [
      { id: 'r1', name: 'a.pdf', type: 'application/pdf', data: 'QUJD' },
      { id: '', data: 'missing-id' },
      { id: 'r2' },
      null,
    ]);
    const parsed = parseBackupPayload(payload);
    expect(parsed.state).toBe(state);
    // buildBackupPayload keeps entries as given; parse filters them.
    expect(parsed.files).toEqual([{ id: 'r1', name: 'a.pdf', type: 'application/pdf', data: 'QUJD' }]);
  });

  test('accepts legacy plain-state backups with no files', () => {
    const legacy = { courses: [{ id: 'c1' }], resources: [] };
    expect(parseBackupPayload(legacy)).toEqual({ state: legacy, files: [] });
  });

  test('rejects unusable payloads', () => {
    expect(parseBackupPayload(null)).toBeNull();
    expect(parseBackupPayload('junk')).toBeNull();
    expect(parseBackupPayload([1, 2])).toBeNull();
    expect(parseBackupPayload({ app: 'studia-backup', files: [] })).toBeNull();
    expect(parseBackupPayload({ resources: [] })).toBeNull();
  });
});
