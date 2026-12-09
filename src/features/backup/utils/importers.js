import { sanitizeUrl } from '@/shared/utils/helpers';

export function getBookmarkletCode() {
  const base =
    window.location.origin && window.location.origin !== 'null'
      ? window.location.origin + window.location.pathname
      : 'https://studia.rabtx.dev/';
  return `javascript:(function(){window.open(${JSON.stringify(`${base}?add_url=`)}+encodeURIComponent(location.href)+'&add_title='+encodeURIComponent(document.title),'_blank');})();`;
}

const MAX_BACKUP_FILES = 500;

export function buildBackupPayload(state, files = []) {
  return {
    app: 'studia-backup',
    version: 2,
    exportedAt: new Date().toISOString(),
    state,
    files,
  };
}

/**
 * Accepts both the v2 envelope ({ app, version, state, files }) and legacy
 * plain-state exports (the state object itself, no attached files).
 * Returns { state, files } or null when the shape is unusable.
 */
export function parseBackupPayload(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  if (parsed.app === 'studia-backup' && parsed.state && typeof parsed.state === 'object') {
    const files = Array.isArray(parsed.files)
      ? parsed.files
          .filter((file) => file && typeof file.id === 'string' && file.id && typeof file.data === 'string')
          .slice(0, MAX_BACKUP_FILES)
      : [];
    return { state: parsed.state, files };
  }
  if (Array.isArray(parsed.courses)) return { state: parsed, files: [] };
  return null;
}

export function parseBibTeX(raw) {
  const entries = [];
  const blocks = raw.split(/@[a-zA-Z]+\s*\{/g).slice(1);
  blocks.forEach((b) => {
    const titleM = b.match(/title\s*=\s*[{"]([^}"]+)[}"]/i);
    if (!titleM) return;
    const authorM = b.match(/author\s*=\s*[{"]([^}"]+)[}"]/i);
    const yearM = b.match(/year\s*=\s*[{"]?(\d{4})[}"]?/i);
    const urlM = b.match(/url\s*=\s*[{"]([^}"]+)[}"]/i);
    const doiM = b.match(/doi\s*=\s*[{"]([^}"]+)[}"]/i);
    const url = sanitizeUrl(urlM ? urlM[1] : doiM ? `https://doi.org/${doiM[1].trim()}` : '');
    const notes = [authorM ? `Authors: ${authorM[1].trim()}` : '', yearM ? `Year: ${yearM[1]}` : '']
      .filter(Boolean)
      .join(' · ')
      .slice(0, 500);
    entries.push({
      title: titleM[1].replace(/[{}]/g, '').trim().slice(0, 200),
      url,
      type: 'pdf',
      notes,
      tags: ['#bibtex'],
    });
  });
  return entries;
}

export function parseBookmarksHTML(raw) {
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const links = [...doc.querySelectorAll('a[href]')];
  return links
    .filter((a) => /^https?:\/\//i.test(a.getAttribute('href')))
    .slice(0, 2000)
    .map((a) => {
      const url = sanitizeUrl(a.getAttribute('href'));
      const low = url.toLowerCase();
      const type =
        low.includes('youtube.com') || low.includes('youtu.be')
          ? 'video'
          : low.includes('github.com') || low.includes('gitlab.com')
            ? 'code'
            : low.includes('.pdf') || low.includes('arxiv.org')
              ? 'pdf'
              : 'link';
      return {
        title: (a.textContent || url).trim().slice(0, 90),
        url,
        type,
        notes: 'Imported from browser bookmarks',
        tags: ['#bookmark'],
      };
    })
    .filter((entry) => entry.url);
}
