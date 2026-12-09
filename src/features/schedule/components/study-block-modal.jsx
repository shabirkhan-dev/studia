import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatHour } from '@/shared/utils/dates';
import { createId } from '@/shared/utils/helpers';

const HOURS = [];
for (let h = 8; h <= 18.5; h += 0.5) HOURS.push(h);
const END_HOURS = [];
for (let h = 8.5; h <= 19; h += 0.5) END_HOURS.push(h);

const COLOR_MAP = {
  '#1d8cf8': 'blue',
  '#8b5cf6': 'lavender',
  '#ef4444': 'pink',
  '#f97316': 'orange',
  '#10b981': 'green',
};

export default function StudyBlockModal({ block, weekKey, defaultDayIdx = 0, defaultStart = 9, defaultEnd }) {
  const { state, setState, t, courseName } = useLibrary();
  const { closeModal, showToast } = useUI();

  const isEdit = Boolean(block);
  const [title, setTitle] = useState(block?.title || '');
  const [courseId, setCourseId] = useState(block?.courseId || state.courses[0]?.id || '');
  const [dayIdx, setDayIdx] = useState(block ? block.dayIdx : defaultDayIdx);
  const [start, setStart] = useState(block ? block.start : defaultStart);
  const [end, setEnd] = useState(
    block ? block.end : Math.max(defaultStart + 0.5, Math.min(19, defaultEnd ?? defaultStart + 1))
  );

  const dayLabels = [t('dayMon'), t('dayTue'), t('dayWed'), t('dayThu'), t('dayFri')];

  const unmastered = state.resources.filter((r) => !r.mastered).slice(0, 8);

  const handleSubmit = (e) => {
    e.preventDefault();
    const course = state.courses.find((c) => c.id === courseId) || state.courses[0];
    const color = course?.eventColor || COLOR_MAP[course?.color] || 'blue';
    const safeEnd = Math.max(start + 0.5, end);

    if (isEdit) {
      setState((prev) => ({
        ...prev,
        schedule: prev.schedule.map((ev) =>
          ev.id === block.id
            ? {
                ...ev,
                // Anchor legacy week-less blocks to the week being viewed,
                // matching drag/keyboard commits (otherwise they resurface
                // as if they belonged to every future current week).
                weekKey: ev.weekKey || weekKey,
                title: title.trim() || t('addStudyBlock'),
                courseId: course?.id,
                dayIdx,
                start,
                end: safeEnd,
                color,
              }
            : ev
        ),
      }));
      closeModal();
      showToast(t('toastBlockUpdated'));
    } else {
      const newBlock = {
        id: createId('se'),
        weekKey,
        courseId: course?.id,
        title: title.trim() || t('addStudyBlock'),
        dayIdx,
        start,
        end: safeEnd,
        color,
      };
      setState((prev) => ({ ...prev, schedule: [...prev.schedule, newBlock] }));
      closeModal();
      showToast(t('toastBlockAdded'));
    }
  };

  const handleDelete = () => {
    if (!block) return;
    const removed = block;
    setState((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((ev) => ev.id !== block.id),
    }));
    closeModal();
    showToast(t('toastBlockRemoved'), () => {
      setState((prev) => ({ ...prev, schedule: [...prev.schedule, removed] }));
      showToast(t('toastBlockRestored'));
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">
          {isEdit ? t('editStudyBlock') : t('newStudyBlock')}
        </h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      <input
        required
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t('blockTitlePlaceholder')}
        className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      {!isEdit && unmastered.length > 0 && (
        <select
          value=""
          onChange={(e) => {
            const res = state.resources.find((r) => r.id === e.target.value);
            if (res) {
              setTitle(res.title);
              setCourseId(res.courseId);
            }
          }}
          className="w-full px-3 py-2 rounded-xl text-[12px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
        >
          <option value="">{t('unmasteredPicker')}</option>
          {unmastered.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        >
          {state.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {courseName(c)}
            </option>
          ))}
        </select>

        <select
          value={dayIdx}
          onChange={(e) => setDayIdx(Number(e.target.value))}
          className="px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        >
          {dayLabels.map((lbl, idx) => (
            <option key={lbl} value={idx}>
              {lbl}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span>{t('start')}</span>
          <select
            value={start}
            onChange={(e) => {
              const v = Number(e.target.value);
              setStart(v);
              if (end <= v) setEnd(Math.min(19, v + 1));
            }}
            className="px-3 py-2 rounded-xl text-[12.5px] mono-num border-0 outline-none"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {formatHour(h)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span>{t('end')}</span>
          <select
            value={end}
            onChange={(e) => setEnd(Number(e.target.value))}
            className="px-3 py-2 rounded-xl text-[12.5px] mono-num border-0 outline-none"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
          >
            {END_HOURS.filter((h) => h > start).map((h) => (
              <option key={h} value={h}>
                {formatHour(h)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        {isEdit ? (
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1 text-[12px] font-heading text-[#f23843] px-2.5 py-1.5 rounded-lg bg-[#f23843]/12 border-0 cursor-pointer"
          >
            <i className="hgi hgi-stroke hgi-delete-02 ico-sm" />
            <span>{t('deleteBtn')}</span>
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <button type="button" onClick={closeModal} className="toolbar-pill">
            {t('cancel')}
          </button>
          <button type="submit" className="toolbar-pill btn-primary">
            {isEdit ? t('saveChanges') : t('addBlock')}
          </button>
        </div>
      </div>
    </form>
  );
}
