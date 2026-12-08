import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { COVER_MESA, COVER_DUNES } from '@/shared/data/defaults';

const COLOR_EVENT_MAP = {
  '#1d8cf8': 'blue',
  '#8b5cf6': 'lavender',
  '#ef4444': 'pink',
  '#f97316': 'orange',
  '#10b981': 'green',
};

export default function AddCourseModal() {
  const { state, isUr, addCourse } = useLibrary();
  const { closeModal, switchView, showToast } = useUI();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [color, setColor] = useState('#1d8cf8');
  const [subtitle, setSubtitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = 'c_' + Date.now();
    const newCourse = {
      id,
      name: name.trim(),
      code: code.trim() || 'CUSTOM',
      color,
      eventColor: COLOR_EVENT_MAP[color] || 'blue',
      examTitle: '',
      examDate: '',
      examLabel: '',
      subtitle: subtitle.trim() || 'Saved resources & study notes',
      cover: state.courses.length % 2 === 0 ? COVER_MESA : COVER_DUNES,
      activeDot: false,
    };
    addCourse(newCourse);
    closeModal();
    switchView('course', id);
    showToast(isUr ? 'نیا کورس شامل کر دیا گیا' : 'Created new course');
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{isUr ? 'نیا کورس' : 'New Course / Collection'}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      <input
        required
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={isUr ? 'کورس کا نام' : 'Name (e.g. Organic Chemistry or Self-Study)'}
        className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      <div className="grid grid-cols-2 gap-2.5">
        <input
          type="text"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="CHEM 201"
          className="px-3 py-2 rounded-xl text-[12.5px] mono-num border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        />
        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        >
          <option value="#1d8cf8">Cobalt Blue</option>
          <option value="#8b5cf6">Indigo</option>
          <option value="#ef4444">Coral</option>
          <option value="#f97316">Signal Orange</option>
          <option value="#10b981">Emerald</option>
        </select>
      </div>

      <input
        type="text"
        value={subtitle}
        onChange={(e) => setSubtitle(e.target.value)}
        placeholder={isUr ? 'مختصر تفصیل' : 'Short description or instructor'}
        className="w-full px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      <div className="flex justify-end pt-1">
        <button type="submit" className="toolbar-pill btn-primary">
          {isUr ? 'کورس بنائیں' : 'Create Course'}
        </button>
      </div>
    </form>
  );
}
