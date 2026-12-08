import { sanitizeUrl } from '@/shared/utils/helpers';

export function formatCitation(resource, course, term, fmt = 'apa') {
  const year = term.match(/\d{4}/)?.[0] || '2026';
  const url = sanitizeUrl(resource.url);
  if (fmt === 'mla') {
    return `"${resource.title}." ${course.name} (${course.code}), ${term}, ${url || 'Course Library'}.`;
  }
  if (fmt === 'bibtex') {
    const key = (resource.title.split(/\s+/)[0] || 'ref').toLowerCase().replace(/[^a-z0-9]/g, '') + year;
    return `@misc{${key},\n  title = {${resource.title}},\n  note = {${course.code}: ${course.name}, ${term}},\n  howpublished = {\\url{${url || 'local'}}}\n}`;
  }
  return `${resource.title}. (${year}). ${course.code}: ${course.name}. Retrieved from ${url || 'Course Library'}`;
}
