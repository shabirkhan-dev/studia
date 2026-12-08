export function formatCitation(resource, course, term, fmt = 'apa') {
  const year = term.match(/\d{4}/)?.[0] || '2026';
  if (fmt === 'mla') {
    return `"${resource.title}." ${course.name} (${course.code}), ${term}, ${resource.url || 'Course Library'}.`;
  }
  if (fmt === 'bibtex') {
    const key = (resource.title.split(/\s+/)[0] || 'ref').toLowerCase().replace(/[^a-z0-9]/g, '') + year;
    return `@misc{${key},\n  title = {${resource.title}},\n  note = {${course.code}: ${course.name}, ${term}},\n  howpublished = {\\url{${resource.url || 'local'}}}\n}`;
  }
  return `${resource.title}. (${year}). ${course.code}: ${course.name}. Retrieved from ${resource.url || 'Course Library'}`;
}
