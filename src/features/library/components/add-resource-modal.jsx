import React, { useState, useRef, useEffect } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { idbPutFile } from '@/features/library/utils/file-db';
import { detectTypeFromUrl } from '@/shared/utils/helpers';

export default function AddResourceModal({ defaultCourseId = 'cs301' }) {
  const { state, setState, isUr, t, courseName } = useLibrary();
  const { closeModal, switchView, showToast } = useUI();

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [courseId, setCourseId] = useState(
    state.courses.some((c) => c.id === defaultCourseId) ? defaultCourseId : state.courses[0]?.id || 'cs301'
  );
  const [type, setType] = useState('pdf');
  const [due, setDue] = useState('');
  const [duration, setDuration] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [notes, setNotes] = useState('');
  const [fileObj, setFileObj] = useState(null);
  const titleRef = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => titleRef.current?.focus(), 30);
    return () => clearTimeout(id);
  }, []);

  const handleUrlChange = (val) => {
    setUrl(val);
    const detected = detectTypeFromUrl(val);
    if (detected) setType(detected);
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileObj(f);
    if (!title.trim()) setTitle(f.name.replace(/\.[^.]+$/, ''));
    if (f.name.endsWith('.pdf')) setType('pdf');
    else if (f.name.endsWith('.pptx') || f.name.endsWith('.key')) setType('slides');
    else if (f.name.endsWith('.mp3') || f.name.endsWith('.wav')) setType('audio');
    else if (f.name.endsWith('.md') || f.name.endsWith('.txt')) setType('note');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const tags = tagsRaw.trim()
      ? tagsRaw
          .trim()
          .split(/\s+/)
          .map((x) => (x.startsWith('#') ? x : '#' + x))
      : [];
    const newId = 'r_' + Date.now();
    let savedFile = false;
    if (fileObj) savedFile = await idbPutFile(newId, fileObj);

    const newRes = {
      id: newId,
      title: title.trim(),
      courseId,
      type,
      url: url.trim(),
      duration: duration.trim(),
      pages: fileObj ? `${Math.max(1, Math.round(fileObj.size / 1024))} KB` : '',
      due: due.trim(),
      dueStyle: due.trim().toLowerCase() === 'today' ? 'blue' : 'gray',
      flag: 'none',
      pinned: false,
      mastered: false,
      progress: 0,
      tags,
      checklist: [],
      hasLocalFile: savedFile,
      notes: notes.trim(),
    };

    setState((prev) => ({ ...prev, resources: [newRes, ...prev.resources] }));
    closeModal();
    switchView('course', courseId);
    showToast(
      savedFile
        ? isUr
          ? 'فائل IndexedDB میں محفوظ ہو گئی'
          : 'Saved file offline in IndexedDB'
        : isUr
          ? 'وسائل محفوظ کر لیا گیا'
          : 'Saved resource locally'
    );
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{t('addResource')}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      <input
        ref={titleRef}
        required
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={isUr ? 'عنوان (مثلاً لیکچر 10 سلائیڈز)' : 'Title (e.g. Lecture 10 Slides, Repo, Book chapter)'}
        className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      <input
        type="url"
        dir="ltr"
        value={url}
        onChange={(e) => handleUrlChange(e.target.value)}
        placeholder="https://youtube.com/... or https://github.com/..."
        className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      <label
        className="flex items-center justify-between px-3 py-2 rounded-xl border border-dashed cursor-pointer text-[12px]"
        style={{ borderColor: 'var(--card-border)', color: 'var(--text-secondary)' }}
      >
        <span className="truncate">
          {fileObj
            ? `${fileObj.name} (${Math.max(1, Math.round(fileObj.size / 1024))} KB)`
            : isUr
              ? 'یا مقامی فائل منسلک کریں (PDF / MD / TXT)'
              : 'Or attach local file metadata (PDF, MD, Slides...)'}
        </span>
        <input type="file" onChange={handleFileChange} className="hidden" />
        <i className="hgi hgi-stroke hgi-upload-01 ico-sm shrink-0" />
      </label>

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
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        >
          <option value="pdf">PDF / Paper</option>
          <option value="video">Video</option>
          <option value="link">Article / Link</option>
          <option value="slides">Slides</option>
          <option value="code">Code / Repo</option>
          <option value="book">Book / Chapter</option>
          <option value="audio">Audio / Podcast</option>
          <option value="note">Note</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <input
          type="text"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          placeholder={isUr ? 'تاریخ' : 'Deadline'}
          className="px-3 py-2 rounded-xl text-[12px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        />
        <input
          type="text"
          dir="ltr"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="25m"
          className="px-3 py-2 rounded-xl text-[12px] mono-num border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        />
        <input
          type="text"
          dir="ltr"
          value={tagsRaw}
          onChange={(e) => setTagsRaw(e.target.value)}
          placeholder="#midterm"
          className="px-3 py-2 rounded-xl text-[12px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        />
      </div>

      <textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder={isUr ? 'اہم نکات (فلیش کارڈز کے لیے بھی استعمال ہوں گے)...' : 'Key takeaways (also powers Sora Flashcards)...'}
        className="w-full px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none resize-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={closeModal} className="toolbar-pill">
          {isUr ? 'منسوخ' : 'Cancel'}
        </button>
        <button type="submit" className="toolbar-pill btn-primary">
          {isUr ? 'محفوظ کریں' : 'Save Resource'}
        </button>
      </div>
    </form>
  );
}
