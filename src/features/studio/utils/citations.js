import { sanitizeUrl } from '@/shared/utils/helpers';

function escapeBibTeX(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([%&#_${}])/g, '\\$1');
}

function bibTeXKey(resource, year) {
  const words = String(resource.title || '')
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  const base = words.slice(0, 2).join('') || 'ref';
  const idSuffix = String(resource.id || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 6);
  return `${base}${year}${idSuffix ? `-${idSuffix}` : ''}`;
}

export function formatCitation(resource, course, term, fmt = 'apa') {
  const year = term.match(/\d{4}/)?.[0] || String(new Date().getFullYear());
  const url = sanitizeUrl(resource.url);
  if (fmt === 'mla') {
    return `"${resource.title}." ${course.name} (${course.code}), ${term}, ${url || 'Course Library'}.`;
  }
  if (fmt === 'bibtex') {
    const key = bibTeXKey(resource, year);
    return `@misc{${key},\n  title = {${escapeBibTeX(resource.title)}},\n  note = {${escapeBibTeX(`${course.code}: ${course.name}, ${term}`)}},\n  howpublished = {\\url{${url || 'local'}}}\n}`;
  }
  return `${resource.title}. (${year}). ${course.code}: ${course.name}. Retrieved from ${url || 'Course Library'}`;
}
