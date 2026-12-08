import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatHour } from '@/shared/utils/dates';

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

export default function StudyBlockModal({ block, weekKey, defaultDayIdx = 0, defaultStart = 9 }) {
  const { state, setState, isUr, courseName } = useLibrary();
  const { closeModal, showToast } = useUI();

  const isEdit = Boolean(block);
  const [title, setTitle] = useState(block?.title || '');
  const [courseId, setCourseId] = useState(block?.courseId || state.courses[0]?.id || '');
  const [dayIdx, setDayIdx] = useState(block ? block.dayIdx : defaultDayIdx);
  const [start, setStart] = useState(block ? block.start : defaultStart);
  const [end, setEnd] = useState(block ? block.end : Math.min(19, defaultStart + 1));

  const dayLabels = isUr
    ? ['پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ']
    : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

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
            ? { ...ev, title: title.trim() || 'Study Block', courseId: course?.id, dayIdx, start, end: safeEnd, color }
            : ev
        ),
      }));
      closeModal();
      showToast(isUr ? 'اسٹڈی بلاک اپ ڈیٹ ہو گیا' : 'Updated study block');
    } else {
      const newBlock = {
        id: 'se_' + Date.now(),
        weekKey,
        courseId: course?.id,
        title: title.trim() || (isUr ? 'اسٹڈی بلاک' : 'Study Block'),
        dayIdx,
        start,
        end: safeEnd,
        color,
      };
      setState((prev) => ({ ...prev, schedule: [...prev.schedule, newBlock] }));
      closeModal();
      showToast(isUr ? 'نیا اسٹڈی بلاک شامل کر دیا گیا' : 'Added study block');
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
    showToast(isUr ? 'اسٹڈی بلاک حذف کر دیا گیا' : 'Removed study block', () => {
      setState((prev) => ({ ...prev, schedule: [...prev.schedule, removed] }));
      showToast(isUr ? 'بحال کر دیا گیا' : 'Restored study block');
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">
          {isEdit ? (isUr ? 'اسٹڈی بلاک ترمیم' : 'Edit Study Block') : isUr ? 'نیا اسٹڈی بلاک' : 'New Study Block'}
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
        placeholder={isUr ? 'عنوان (مثلاً باب 5 کی دہرائی)' : 'Title (e.g. DP Lecture Review)'}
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
          <option value="">{isUr ? 'یا کسی سبق کا انتخاب کریں...' : 'Or pick from unmastered resources...'}</option>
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
          <span>{isUr ? 'شروع' : 'Start'}</span>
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
          <span>{isUr ? 'اختتام' : 'End'}</span>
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
            <span>{isUr ? 'حذف کریں' : 'Delete'}</span>
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <button type="button" onClick={closeModal} className="toolbar-pill">
            {isUr ? 'منسوخ' : 'Cancel'}
          </button>
          <button type="submit" className="toolbar-pill btn-primary">
            {isEdit ? (isUr ? 'محفوظ کریں' : 'Save Changes') : isUr ? 'شامل کریں' : 'Add Block'}
          </button>
        </div>
      </div>
    </form>
  );
}
