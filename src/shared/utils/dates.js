// Dynamic date, week, exam countdown, and study streak helpers

export function toIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMondayOfWeek(baseDate = new Date(), weekOffset = 0) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMon + weekOffset * 7);
  return d;
}

export function getWeekDays(weekOffset = 0, lang = 'en', baseDate = new Date()) {
  const monday = getMondayOfWeek(baseDate, weekOffset);
  const todayIso = toIsoDate(baseDate);
  const urDays = ['پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ'];
  const locale = lang === 'ur' ? 'ur-PK' : lang === 'ar' ? 'ar' : lang === 'de' ? 'de-DE' : lang === 'es' ? 'es-ES' : lang === 'fr' ? 'fr-FR' : 'en-US';

  const days = [];
  for (let i = 0; i < 5; i++) {
    const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const iso = toIsoDate(dt);
    let name;
    if (lang === 'ur') {
      name = urDays[i];
    } else {
      try {
        name = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(dt);
      } catch (e) {
        name = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i];
      }
    }
    days.push({ name, num: dt.getDate(), iso, today: iso === todayIso, date: dt });
  }

  let monthTitle;
  try {
    monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(monday);
  } catch (e) {
    monthTitle = `${monday.toLocaleString('en-US', { month: 'long' })} ${monday.getFullYear()}`;
  }

  // ISO week number
  const temp = new Date(Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);

  return {
    weekKey: toIsoDate(monday),
    weekNum,
    monthTitle,
    days,
  };
}

export function formatHour(val) {
  if (!Number.isFinite(val)) return '08:00';
  const totalMinutes = Math.round(val * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Strict YYYY-MM-DD validation, rejecting rollovers like 2026-02-31. */
export function isValidIsoDate(value) {
  if (typeof value !== 'string') return false;
  const match = ISO_DATE_PATTERN.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
  );
}

function utcDayNumber(year, monthIndex, day) {
  return Date.UTC(year, monthIndex, day) / 86400000;
}

const EXAM_TEXT = {
  en: { exam: 'Exam', done: 'Done', today: 'Today', left: '{n}d left', set: 'Set Exam' },
  ur: { exam: 'امتحان', done: 'مکمل', today: 'آج', left: '{n} دن باقی', set: 'امتحان مقرر کریں' },
  ar: { exam: 'امتحان', done: 'منتهٍ', today: 'اليوم', left: '{n} يوم متبقٍ', set: 'حدد الامتحان' },
  de: { exam: 'Prüfung', done: 'Fertig', today: 'Heute', left: 'noch {n} Tage', set: 'Prüfung festlegen' },
  es: { exam: 'Examen', done: 'Listo', today: 'Hoy', left: '{n} días', set: 'Fijar examen' },
  fr: { exam: 'Examen', done: 'Terminé', today: "Aujourd'hui", left: '{n} jours', set: "Définir l'examen" },
};

export function formatExamCountdown(course, now = new Date(), lang = 'en') {
  const copy = EXAM_TEXT[lang] || EXAM_TEXT.en;
  if (isValidIsoDate(course?.examDate)) {
    const [year, month, day] = course.examDate.split('-').map(Number);
    // UTC day numbers: local-midnight subtraction is off by one across a
    // fall-back DST transition (a 25-hour day breaks elapsed/86400000).
    const diff =
      utcDayNumber(year, month - 1, day) - utcDayNumber(now.getFullYear(), now.getMonth(), now.getDate());
    const title = course.examTitle || (course.examLabel ? course.examLabel.split('·')[0].trim() : copy.exam);
    if (diff < 0) return `${title} · ${copy.done}`;
    if (diff === 0) return `${title} · ${copy.today}`;
    return `${title} · ${copy.left.replace('{n}', String(diff))}`;
  }
  return course?.examLabel || copy.set;
}

export function formatSessionRange(durationMins, endDate = new Date()) {
  const startDate = new Date(endDate.getTime() - durationMins * 60000);
  const fmt = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${fmt(startDate)} → ${fmt(endDate)}`;
}

export function formatSessionDateLabel(date = new Date(), lang = 'en') {
  const locale =
    lang === 'ur' ? 'ur-PK' : lang === 'ar' ? 'ar' : lang === 'de' ? 'de-DE' : lang === 'es' ? 'es-ES' : lang === 'fr' ? 'fr-FR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(date);
  } catch (e) {
    return toIsoDate(date);
  }
}

export function computeStudyStreak(sessions = [], now = new Date()) {
  const isoDates = new Set(
    sessions.map((s) => s.dateIso).filter(Boolean)
  );
  if (isoDates.size === 0) return sessions.length > 0 ? Math.min(sessions.length, 3) : 0;

  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // If user hasn't studied yet today, start checking from yesterday so streak isn't broken mid-day
  if (!isoDates.has(toIsoDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (isoDates.has(toIsoDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
