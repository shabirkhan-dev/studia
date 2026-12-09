import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { downloadFile, sanitizeUrl } from '@/shared/utils/helpers';
import { formatExamCountdown } from '@/shared/utils/dates';

export default function CourseHero({ course, totalCourseCount, masteryPct }) {
  const { state, setState, t, courseName, courseSub } = useLibrary();
  const { switchView, openModal, setFlashcardState, showToast } = useUI();

  const handleExportMd = () => {
    // Flatten newlines and escape link syntax so titles/notes cannot break
    // the export structure or forge markdown links in other renderers.
    const cleanInline = (value) =>
      String(value || '')
        .replace(/\s*\n\s*/g, ' ')
        .replace(/([[\]])/g, '\\$1');
    const curItems = state.resources.filter((r) => r.courseId === course.id);
    const md =
      `# ${cleanInline(course.code)} — ${cleanInline(course.name)}\n\n` +
      curItems
        .map((r) => {
          const safeUrl = sanitizeUrl(r.url);
          const notesText = cleanInline(r.notes);
          return `- [${r.mastered ? 'x' : ' '}] **${cleanInline(r.title)}** (${r.type.toUpperCase()})${safeUrl ? ` — ${safeUrl}` : ''}${notesText ? `\n  > ${notesText}` : ''}`;
        })
        .join('\n');
    downloadFile(`${course.code.toLowerCase().replace(/\s+/g, '_')}_resources.md`, md, 'text/markdown');
    showToast(t('toastExported', { code: course.code }));
  };

  return (
    <div className="hero-cover-card group relative w-full h-[196px] sm:h-[226px] rounded-[16px] overflow-hidden select-none">
      <img
        src={course.cover}
        alt={courseName(course)}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setState((prev) => ({ ...prev, activeAgentId: 'sora' }));
              setFlashcardState({ index: 0, flipped: false });
              switchView('agent');
            }}
            className="px-3 py-1 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white text-[11px] font-heading border-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors"
          >
            <i className="hgi hgi-stroke hgi-cards-01 ico-sm" />
            <span>{t('flashcardsBtn')}</span>
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            className="px-3 py-1 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white text-[11px] font-heading border-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors hide-sm"
          >
            <i className="hgi hgi-stroke hgi-download-01 ico-sm" />
            <span>{t('exportMd')}</span>
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openModal('examDate', { courseId: course.id })}
            className="px-2.5 py-1 rounded-full bg-[#f97316]/85 hover:bg-[#f97316] backdrop-blur-md text-white text-[11px] font-heading border-0 cursor-pointer inline-flex items-center gap-1 transition-colors"
            title={t('tipEditExam')}
          >
            <i className="hgi hgi-stroke hgi-clock-01 ico-sm" />
            <bdi className="num">{formatExamCountdown(course, new Date(), state.lang)}</bdi>
          </button>
          <button
            type="button"
            onClick={() => openModal('courseCover', { courseId: course.id })}
            className="px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-md text-white text-[11px] font-heading border-0 cursor-pointer inline-flex items-center gap-1 transition-colors hide-sm"
            title={t('tipCustomizeCover')}
          >
            <i className="hgi hgi-stroke hgi-image-01 ico-sm" />
          </button>
          <div className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-white text-[11px] font-heading">
            <bdi className="num">{course.code}</bdi>
          </div>
        </div>
      </div>

      <div className="hero-bottom absolute bottom-4 inset-x-5 flex items-end justify-between gap-4 text-white">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-[8px] bg-white/95 flex items-center justify-center shrink-0">
              <span className="w-3 h-3 rounded-sm" style={{ background: course.color }} />
            </span>
            <h2 className="hero-display-title text-[22px] truncate">{courseName(course)}</h2>
          </div>
          <p className="text-[12.5px] text-white/90 mt-1 truncate">{courseSub(course)}</p>
        </div>
        <div className="hero-stats flex flex-col items-end shrink-0">
          <span className="text-[11px] text-white/85 mb-1">
            <bdi className="num">{masteryPct}%</bdi> {t('masteredPct')}
          </span>
          <div className="w-24 h-1.5 rounded-full bg-white/25 overflow-hidden mb-1">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
          <span className="text-[12px] font-heading text-white/95">
            <bdi className="num">{totalCourseCount}</bdi>{' '}
            {totalCourseCount === 1 ? t('resourceSingular') : t('resourceUnit')}
          </span>
        </div>
      </div>
    </div>
  );
}
