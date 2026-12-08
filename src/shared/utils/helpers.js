export function formatDuration(mins) {
  return `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}m`;
}

export function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch (e) {}
  document.body.removeChild(ta);
}

export function downloadFile(filename, content, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Only http/https resource URLs may ever reach an href. Everything else
// (javascript:, data:, vbscript:, protocol-relative, malformed) becomes ''.
export function sanitizeUrl(url) {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch (e) {
    return '';
  }
}

// Course covers render in <img src>, so allow bundled relative assets,
// http(s) images, blob:, and data:image URLs — nothing executable.
export function sanitizeCoverUrl(cover) {
  if (typeof cover !== 'string') return '';
  const trimmed = cover.trim();
  if (!trimmed || trimmed.length > 2500000) return '';
  if (/^data:image\/[\w.+-]+[;,]/i.test(trimmed)) return trimmed;
  if (/^blob:/i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return sanitizeUrl(trimmed);
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('//')) return '';
  return trimmed;
}

export function getDomain(url) {
  try {
    if (url) return new URL(url).hostname.replace(/^www\./, '');
  } catch (e) {}
  return '';
}

export function translateTerm(term, t) {
  if (term === 'Fall 2026') return t('termFall');
  if (term === 'Spring 2027') return t('termSpring');
  return term;
}

export function detectTypeFromUrl(url) {
  const v = (url || '').toLowerCase();
  if (v.includes('youtube.com') || v.includes('youtu.be') || v.includes('vimeo')) return 'video';
  if (v.includes('github.com') || v.includes('gitlab.com')) return 'code';
  if (v.includes('.pdf') || v.includes('arxiv.org')) return 'pdf';
  if (v.includes('slides') || v.includes('presentation')) return 'slides';
  if (v.startsWith('http')) return 'link';
  return null;
}
