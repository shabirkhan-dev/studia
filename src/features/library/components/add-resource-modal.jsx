import React, { useState, useRef, useEffect } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { idbPutFile } from '@/features/library/utils/file-db';
import { createId, detectTypeFromUrl, sanitizeUrl } from '@/shared/utils/helpers';

export default function AddResourceModal({ defaultCourseId = 'cs301' }) {
  const { state, setState, t, courseName } = useLibrary();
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
  const [isSaving, setIsSaving] = useState(false);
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
    const lowerName = f.name.toLowerCase();
    if (lowerName.endsWith('.pdf')) setType('pdf');
    else if (lowerName.endsWith('.pptx') || lowerName.endsWith('.key')) setType('slides');
    else if (lowerName.endsWith('.mp3') || lowerName.endsWith('.wav')) setType('audio');
    else if (lowerName.endsWith('.md') || lowerName.endsWith('.txt')) setType('note');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    const tags = tagsRaw.trim()
      ? tagsRaw
          .trim()
          .split(/\s+/)
          .map((x) => (x.startsWith('#') ? x : '#' + x))
      : [];
    const newId = createId('r');
    let savedFile = false;
    if (fileObj) savedFile = await idbPutFile(newId, fileObj);

    const newRes = {
      id: newId,
      title: title.trim(),
      courseId,
      type,
      url: sanitizeUrl(url),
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
    showToast(savedFile ? t('toastFileSaved') : t('toastResourceSaved'));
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
        placeholder={t('resourceTitlePlaceholder')}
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
            : t('attachFile')}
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
          <option value="pdf">{t('typePdfPaper')}</option>
          <option value="video">{t('typeVideo')}</option>
          <option value="link">{t('typeArticleLink')}</option>
          <option value="slides">{t('typeSlides')}</option>
          <option value="code">{t('typeCodeRepo')}</option>
          <option value="book">{t('typeBookChapter')}</option>
          <option value="audio">{t('typeAudioPodcast')}</option>
          <option value="note">{t('typeNote')}</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <input
          type="text"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          placeholder={t('deadline')}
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
        placeholder={t('takeawaysFlashcards')}
        className="w-full px-3 py-2 rounded-xl text-[12.5px] border-0 outline-none resize-none"
        style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
      />

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={closeModal} className="toolbar-pill">
          {t('cancel')}
        </button>
        <button type="submit" className="toolbar-pill btn-primary" disabled={isSaving}>
          {t('saveResource')}
        </button>
      </div>
    </form>
  );
}
