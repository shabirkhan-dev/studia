import React, { useState, useEffect, useRef } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { idbGetFile } from '@/features/library/utils/file-db';
import { formatCitation } from '@/features/studio/utils/citations';
import { copyText } from '@/shared/utils/helpers';

export default function StudyReaderPane() {
  const { state, isUr, t, getCourse, courseName, updateResource } = useLibrary();
  const { studyResourceId, closeStudyPane, showToast } = useUI();

  const [paneWidth, setPaneWidth] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [secs, setSecs] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [storedFile, setStoredFile] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const timerRef = useRef(null);

  const resource = studyResourceId ? state.resources.find((r) => r.id === studyResourceId) : null;

  useEffect(() => {
    setSecs(25 * 60);
    setRunning(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    let cancelled = false;
    let createdUrl = null;

    async function loadLocalFile() {
      if (!resource || !resource.hasLocalFile) {
        setStoredFile(null);
        setBlobUrl(null);
        return;
      }
      const file = await idbGetFile(resource.id);
      if (cancelled) return;
      if (file && file.blob) {
        createdUrl = URL.createObjectURL(file.blob);
        setStoredFile(file);
        setBlobUrl(createdUrl);
      } else {
        setStoredFile(null);
        setBlobUrl(null);
      }
    }

    loadLocalFile();

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [resource?.id, resource?.hasLocalFile]);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = setInterval(() => {
      setSecs((prev) => {
        if (prev > 1) return prev - 1;
        setRunning(false);
        showToast('Focus sprint complete!');
        return 0;
      });
    }, 1000);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [running, showToast]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    setDragging(true);
    const onMove = (ev) => {
      const w = isUr ? ev.clientX : window.innerWidth - ev.clientX;
      setPaneWidth(Math.max(320, Math.min(window.innerWidth * 0.62, w)));
    };
    const onUp = () => {
      setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  if (!resource) {
    return (
      <>
        <div id="split-resizer" className="split-resizer hidden" title="Drag to resize study pane" />
        <aside id="study-pane" className="study-pane hidden" aria-label="Split-pane study reader" />
      </>
    );
  }

  const c = getCourse(resource.courseId);
  const prog = resource.progress || 0;
  const clockStr = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <>
      <div
        id="split-resizer"
        className={`split-resizer ${dragging ? 'dragging' : ''}`}
        title="Drag to resize study pane"
        onPointerDown={handlePointerDown}
      />
      <aside
        id="study-pane"
        className="study-pane"
        aria-label="Split-pane study reader"
        style={paneWidth ? { width: `${paneWidth}px` } : undefined}
      >
        <div
          className="px-5 py-4 flex items-start justify-between gap-3 shrink-0"
          style={{ borderBottom: '1px solid var(--divider)' }}
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-heading mb-1" style={{ color: 'var(--text-muted)' }}>
              <span className="w-2 h-2 rounded-full" style={{ background: c?.color }} />
              <bdi className="num">{c?.code}</bdi> · {courseName(c)}
            </div>
            <h3 className="text-[15.5px] font-heading leading-snug">
              <bdi dir="auto">{resource.title}</bdi>
            </h3>
          </div>
          <button type="button" onClick={closeStudyPane} className="icon-btn shrink-0" title="Close reader (Esc)">
            <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
          </button>
        </div>

        <div className="scroll-smooth-area flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl" style={{ background: 'var(--badge-bg)' }}>
            <div className="flex items-center gap-2">
              <i className="hgi hgi-stroke hgi-flash ico-md text-[#705df5]" />
              <bdi className="mono-num text-[16px] font-heading">{clockStr}</bdi>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="toolbar-pill btn-primary h-[28px] text-[11.5px]"
              >
                {running ? t('pauseSession') : t('startSession')}
              </button>
              {resource.url && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="toolbar-pill h-[28px] text-[11.5px] no-underline"
                >
                  {t('openLink')} ↗
                </a>
              )}
            </div>
          </div>

          {storedFile && blobUrl && (
            storedFile.type === 'application/pdf' ? (
              <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--card-border)' }}>
                <iframe src={blobUrl} title={storedFile.name} className="w-full h-[220px] border-0 bg-white" />
                <div
                  className="px-3 py-1.5 flex items-center justify-between text-[11px]"
                  style={{ background: 'var(--badge-bg)' }}
                >
                  <span className="truncate">{storedFile.name}</span>
                  <a href={blobUrl} download={storedFile.name} className="text-[#0386fc] font-heading no-underline shrink-0">
                    Download
                  </a>
                </div>
              </div>
            ) : storedFile.type && storedFile.type.startsWith('image/') ? (
              <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--card-border)' }}>
                <img src={blobUrl} alt={storedFile.name} className="w-full max-h-[220px] object-contain bg-black/5" />
              </div>
            ) : (
              <div
                className="px-3 py-2.5 rounded-xl flex items-center justify-between text-[12px]"
                style={{ background: 'var(--badge-bg)' }}
              >
                <span className="truncate font-heading">{storedFile.name}</span>
                <a href={blobUrl} download={storedFile.name} className="text-[#0386fc] font-heading no-underline shrink-0">
                  Download
                </a>
              </div>
            )
          )}

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span style={{ color: 'var(--text-muted)' }}>{t('progressLabel')}</span>
              <bdi className="num font-heading" style={{ color: 'var(--course-accent)' }}>
                {prog}%
              </bdi>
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
              aria-label="Reading progress"
            />
          </div>

          <div className="flex flex-col gap-1.5 flex-1">
            <div className="flex items-center justify-between text-[12px]">
              <span style={{ color: 'var(--text-muted)' }}>
                {isUr ? 'اہم نکات (فلیش کارڈ جواب)' : 'Key Takeaways (Powers Sora Flashcards)'}
              </span>
              <button
                type="button"
                onClick={() => {
                  copyText(formatCitation(resource, c, state.term, 'apa'));
                  showToast('Copied APA citation');
                }}
                className="text-[11px] font-heading text-[#0386fc] bg-transparent border-0 cursor-pointer"
              >
                {t('citeBtn')}
              </button>
            </div>
            <textarea
              rows={7}
              value={resource.notes || ''}
              onChange={(e) => updateResource(resource.id, { notes: e.target.value })}
              className="reading-prose w-full p-3.5 rounded-xl text-[13px] border-0 outline-none resize-none flex-1"
              style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
              placeholder="Write key takeaways while studying..."
            />
          </div>
        </div>
      </aside>
    </>
  );
}
