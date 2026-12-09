export function formatDuration(mins) {
  return `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}m`;
}

// Resolves true only when the text actually reached the clipboard, so
// callers never toast "copied" for a failed/denied copy.
export async function copyText(text) {
  if (typeof text !== 'string' || !text) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    // Fall through to the legacy path below.
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (e) {
    copied = false;
  }
  document.body.removeChild(ta);
  return copied;
}

let idCounter = 0;

export function createId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function deriveChecklistProgress(checklist = []) {
  const total = checklist.length;
  const done = checklist.filter((item) => item?.done).length;
  return {
    progress: total > 0 ? Math.round((done / total) * 100) : 0,
    mastered: total > 0 && done === total,
  };
}

export function getRemainingSeconds(endsAtMs, nowMs = Date.now()) {
  if (!Number.isFinite(endsAtMs) || !Number.isFinite(nowMs)) return 0;
  return Math.max(0, Math.ceil((endsAtMs - nowMs) / 1000));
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

// Course covers render in <img src>, so allow bundled relative raster
// assets, http(s) images, same-origin blob:, and raster data:image URLs —
// nothing scriptable (no SVG data URLs, no foreign blob: origins).
export function sanitizeCoverUrl(cover) {
  if (typeof cover !== 'string') return '';
  const trimmed = cover.trim();
  if (!trimmed || trimmed.length > 2500000) return '';
  if (/^data:image\/(?:png|jpe?g|gif|webp|avif)[;,]/i.test(trimmed)) return trimmed;
  if (/^blob:/i.test(trimmed)) {
    try {
      const inner = new URL(trimmed);
      if (typeof window !== 'undefined' && inner.origin !== window.location.origin) return '';
    } catch (e) {
      return '';
    }
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) return sanitizeUrl(trimmed);
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('//') || trimmed.includes('\\')) return '';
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
