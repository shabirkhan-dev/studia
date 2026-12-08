import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatExamCountdown, toIsoDate } from '@/shared/utils/dates';

export default function ExamDateModal({ courseId }) {
  const { state, t, getCourse, updateCourse } = useLibrary();
  const { closeModal, showToast } = useUI();
  const course = getCourse(courseId);

  const defaultDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return toIsoDate(d);
  };

  const [examTitle, setExamTitle] = useState(
    course?.examTitle || (course?.examLabel || t('examTitleDefault')).split('·')[0].trim()
  );
  const [examDate, setExamDate] = useState(course?.examDate || defaultDate());

  if (!course) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const title = examTitle.trim() || t('examNameDefault');
    const nextLabel = formatExamCountdown({ examTitle: title, examDate }, new Date(), state.lang);
    updateCourse(course.id, { examTitle: title, examDate, examLabel: nextLabel });
    closeModal();
    showToast(t('examCountdownUpdated', { label: nextLabel }));
  };

  const handleClear = () => {
    updateCourse(course.id, { examTitle: '', examDate: '', examLabel: '' });
    closeModal();
    showToast(t('toastExamCleared'));
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{t('examMode', { code: course.code })}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>
      <input
        type="text"
        value={examTitle}
        onChange={(e) => setExamTitle(e.target.value)}
        placeholder={t('examNamePlaceholder')}
        className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />
      <input
        type="date"
        value={examDate}
        onChange={(e) => setExamDate(e.target.value)}
        className="w-full px-3 py-2 rounded-xl text-[13px] mono-num border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />
      <div className="flex items-center justify-between gap-2 pt-1">
        {course.examDate ? (
          <button
            type="button"
            onClick={handleClear}
            className="text-[12px] font-heading text-[#f23843] bg-transparent border-0 cursor-pointer"
          >
            {t('clear')}
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="toolbar-pill btn-primary">
          {t('saveExamDate')}
        </button>
      </div>
    </form>
  );
}
