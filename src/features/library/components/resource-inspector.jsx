import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { TYPE_META } from '@/shared/data/constants';
import { formatCitation } from '@/features/studio/utils/citations';
import { copyText, deriveChecklistProgress, sanitizeUrl } from '@/shared/utils/helpers';

export default function ResourceInspector() {
  const { state, t, getCourse, courseName, updateResource } = useLibrary();
  const { isMobile, inspector, hideInspector, deleteResourceWithUndo, showToast } = useUI();

  const resource = inspector.resourceId
    ? state.resources.find((r) => r.id === inspector.resourceId)
    : null;

  // Tags are edited as a raw draft string and committed on blur: rebuilding
  // tags on every keystroke trims the trailing space, making a second tag
  // impossible to type.
  const [tagDraft, setTagDraft] = useState('');
  const [tagDraftResourceId, setTagDraftResourceId] = useState(null);
  if (resource && tagDraftResourceId !== resource.id) {
    setTagDraftResourceId(resource.id);
    setTagDraft((resource.tags || []).join(' '));
  }

  if (!resource) return null;

  const tm = TYPE_META[resource.type] || TYPE_META.link;
  const safeUrl = sanitizeUrl(resource.url);
  const course = getCourse(resource.courseId);
  const prog = resource.progress || 0;
  const checklist = resource.checklist || [];

  const posStyle =
    !isMobile && inspector.pos
      ? { left: `${inspector.pos.left}px`, top: `${inspector.pos.top}px` }
      : undefined;

  // Every checklist mutation re-derives progress AND mastered together
  // (functional update, so rapid toggles cannot go stale).
  const updateChecklist = (mutate) => {
    updateResource(resource.id, (r) => {
      const nextList = mutate(r.checklist || []);
      return { ...r, checklist: nextList, ...deriveChecklistProgress(nextList) };
    });
  };

  const handleToggleChecklist = (idx, checked) => {
    updateChecklist((list) => list.map((it, i) => (i === idx ? { ...it, done: checked } : it)));
  };

  const handleRemoveChecklist = (idx) => {
    updateChecklist((list) => list.filter((_, i) => i !== idx));
  };

  const handleAddChecklistStep = () => {
    updateChecklist((list) => [...list, { text: `Review section ${list.length + 1}`, done: false }]);
  };

  const commitTagDraft = () => {
    const raw = tagDraft.trim();
    const tags = raw ? raw.split(/\s+/).map((x) => (x.startsWith('#') ? x : '#' + x)) : [];
    updateResource(resource.id, { tags });
  };

  return (
    <div
      id="res-popover"
      className="inspector-popover"
      role="dialog"
      aria-label={t('tipResourceDetails')}
      style={posStyle}
    >
      <div className="sheet-handle">
        <span className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20" />
      </div>

      <div className="popover-row justify-between py-2.5">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <i className={`hgi hgi-stroke ${tm.icon} ico-md`} style={{ color: tm.color }} />
          <input
            type="text"
            dir="auto"
            value={resource.title}
            onChange={(e) => updateResource(resource.id, { title: e.target.value })}
            className="w-full text-[13.5px] font-heading bg-transparent border-0 outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
        <button
          type="button"
          onClick={hideInspector}
          className="w-6 h-6 rounded-full flex items-center justify-center border-0 cursor-pointer shrink-0"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-secondary)' }}
        >
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      <div className="popover-row justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <i className="hgi hgi-stroke hgi-link-04 ico-sm opacity-55" />
          <input
            type="url"
            dir="ltr"
            value={resource.url || ''}
            onChange={(e) => updateResource(resource.id, { url: e.target.value })}
            onBlur={(e) => updateResource(resource.id, { url: sanitizeUrl(e.target.value) })}
            className="w-full text-[12px] bg-transparent border-0 outline-none text-[#0386fc]"
            placeholder="https://..."
          />
        </div>
        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-heading px-2 py-0.5 rounded-md bg-[#0386fc]/12 text-[#0386fc] no-underline shrink-0"
          >
            {t('openLink')}
          </a>
        ) : (
          <span className="text-[11px] font-heading px-2 py-0.5 rounded-md opacity-40 shrink-0">
            {t('openLink')}
          </span>
        )}
      </div>

      <div className="popover-row flex-col items-stretch gap-1.5">
        <div className="flex items-center justify-between text-[11.5px]">
          <span style={{ color: 'var(--text-muted)' }}>{t('progressLabel')}</span>
          <bdi className="val-chip num font-heading">{prog}%</bdi>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={prog}
          style={{ '--p': `${prog}%` }}
          onChange={(e) => {
            const val = Number(e.target.value);
            updateResource(resource.id, { progress: val, mastered: val === 100 });
          }}
          className="ui-slider"
          aria-label={t('tipReadingProgress')}
        />
      </div>

      <div className="popover-row justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
            {t('typeLabel')}
          </span>
          <select
            value={resource.type}
            onChange={(e) => updateResource(resource.id, { type: e.target.value })}
            className="text-[12px] font-heading rounded-md px-2 py-0.5 border-0 outline-none"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
          >
            <option value="pdf">{t('typePdf')}</option>
            <option value="video">{t('typeVideo')}</option>
            <option value="link">{t('typeArticle')}</option>
            <option value="slides">{t('typeSlides')}</option>
            <option value="code">{t('typeCodeRepo')}</option>
            <option value="book">{t('typeBook')}</option>
            <option value="audio">{t('typeAudio')}</option>
            <option value="note">{t('typeNote')}</option>
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          <i className="hgi hgi-stroke hgi-clock-01 ico-sm opacity-55" />
          <input
            type="text"
            dir="ltr"
            value={resource.duration || ''}
            onChange={(e) => updateResource(resource.id, { duration: e.target.value })}
            className="w-14 text-[12px] mono-num rounded-md px-1.5 py-0.5 border-0 outline-none text-center"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
            placeholder="25m"
          />
        </div>
      </div>

      <div className="popover-row justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <i className="hgi hgi-stroke hgi-calendar-03 ico-sm opacity-55" />
          <input
            type="text"
            dir="auto"
            value={resource.due || ''}
            onChange={(e) => updateResource(resource.id, { due: e.target.value })}
            className="w-full text-[12px] bg-transparent border-0 outline-none"
            style={{ color: 'var(--text-primary)' }}
            placeholder={t('deadline')}
          />
        </div>
        <input
          type="text"
          dir="ltr"
          value={tagDraft}
          onChange={(e) => setTagDraft(e.target.value)}
          onBlur={commitTagDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          className="w-28 text-[11.5px] rounded-md px-2 py-0.5 border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
          placeholder="#midterm"
        />
      </div>

      <div className="popover-row flex-col items-stretch gap-1.5">
        <div className="flex items-center justify-between text-[11.5px]">
          <span style={{ color: 'var(--text-muted)' }}>{t('checklistLabel')}</span>
          <button
            type="button"
            onClick={handleAddChecklistStep}
            className="text-[#0386fc] font-heading bg-transparent border-0 cursor-pointer text-[11px]"
          >
            + {t('addStep')}
          </button>
        </div>
        {checklist.length > 0 && (
          <div className="flex flex-col gap-1">
            {checklist.map((it, idx) => (
              <div key={idx} className="chk-row flex items-center justify-between gap-2 text-[12px]">
                <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0 py-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(it.done)}
                    onChange={(e) => handleToggleChecklist(idx, e.target.checked)}
                    className="chk-ring"
                    aria-label={it.text}
                  />
                  <span className={`truncate ${it.done ? 'line-through opacity-55' : ''}`}>{it.text}</span>
                </label>
                <button
                  type="button"
                  onClick={() => handleRemoveChecklist(idx)}
                  className="chk-del"
                  aria-label={t('tipRemoveStep')}
                >
                  <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="popover-row items-start min-h-[76px]">
        <i className="hgi hgi-stroke hgi-note-01 ico-sm opacity-55 mt-0.5" />
        <textarea
          rows={3}
          dir="auto"
          value={resource.notes || ''}
          onChange={(e) => updateResource(resource.id, { notes: e.target.value })}
          className="reading-prose w-full text-[12.5px] bg-transparent border-0 outline-none resize-none"
          style={{ color: 'var(--text-primary)' }}
          placeholder={t('takeawaysFlashcards')}
        />
      </div>

      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-b-[16px]">
        <div className="relative inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: course?.color || '#0386fc' }} />
          <select
            value={resource.courseId}
            onChange={(e) => updateResource(resource.id, { courseId: e.target.value })}
            className="text-[12px] font-heading bg-transparent border-0 outline-none cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            {state.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {courseName(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={async () => {
              const copied = await copyText(formatCitation(resource, course, state.term, 'apa'));
              showToast(copied ? t('toastCitationCopied') : t('copyFailed'));
            }}
            className="inline-flex items-center gap-1 text-[11px] font-heading px-2.5 py-1 rounded-md border-0 cursor-pointer"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
          >
            <i className="hgi hgi-stroke hgi-copy-01 ico-sm" />
            <span>{t('citeBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => deleteResourceWithUndo(resource.id)}
            className="w-7 h-7 rounded-full hover:bg-red-500/15 hover:text-[#f23843] flex items-center justify-center border-0 bg-transparent cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
            title={t('deleteBtn')}
          >
            <i className="hgi hgi-stroke hgi-delete-02 ico-sm" />
          </button>
        </div>
      </div>
    </div>
  );
}
