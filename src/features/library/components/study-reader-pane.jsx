import React, { useState, useEffect, useRef } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { idbGetFile } from '@/features/library/utils/file-db';
import { formatCitation } from '@/features/studio/utils/citations';
import { copyText, sanitizeUrl } from '@/shared/utils/helpers';

export default function StudyReaderPane() {
  const { state, isRtl, t, getCourse, courseName, updateResource } = useLibrary();
  const { studyResourceId, closeStudyPane, showToast } = useUI();

  const [paneWidth, setPaneWidth] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [secs, setSecs] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [storedFile, setStoredFile] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const timerRef = useRef(null);
  const dragCleanupRef = useRef(null);

  useEffect(() => () => dragCleanupRef.current?.(), []);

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
      let file = null;
      try {
        file = await idbGetFile(resource.id);
      } catch (e) {
        console.error('Studia: failed to load attached file for reader.', e);
        if (!cancelled) {
          setStoredFile(null);
          setBlobUrl(null);
        }
        return;
      }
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
    // Pure decrement only; completion side effects live in the effect below
    // (state updaters must be pure and can run twice under StrictMode).
    timerRef.current = setInterval(() => {
      setSecs((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [running]);

  useEffect(() => {
    if (running && secs === 0) {
      setRunning(false);
      showToast(t('focusComplete'));
    }
  }, [running, secs, showToast, t]);

  const handlePointerDown = (e) => {
    e.preventDefault();
    setDragging(true);
    const onMove = (ev) => {
      const w = isRtl ? ev.clientX : window.innerWidth - ev.clientX;
      setPaneWidth(Math.max(320, Math.min(window.innerWidth * 0.62, w)));
    };
    const cleanup = () => {
      setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      if (dragCleanupRef.current === cleanup) dragCleanupRef.current = null;
    };
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

  if (!resource) {
    return (
      <>
        <div id="split-resizer" className="split-resizer hidden" title={t('tipDragResize')} />
        <aside id="study-pane" className="study-pane hidden" aria-label={t('tipReaderA11y')} />
      </>
    );
  }

  const c = getCourse(resource.courseId);
  const safeUrl = sanitizeUrl(resource.url);
  const prog = resource.progress || 0;
  const clockStr = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <>
      <div
        id="split-resizer"
        className={`split-resizer ${dragging ? 'dragging' : ''}`}
        title={t('tipDragResize')}
        onPointerDown={handlePointerDown}
      />
      <aside
        id="study-pane"
        className="study-pane"
        aria-label={t('tipReaderA11y')}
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
          <button type="button" onClick={closeStudyPane} className="icon-btn shrink-0" title={t('tipCloseReader')}>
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
                onClick={() => {
                  if (!running && secs === 0) setSecs(25 * 60);
                  setRunning((r) => !r);
                }}
                className="toolbar-pill btn-primary h-[28px] text-[11.5px]"
              >
                {running ? t('pauseSession') : t('startSession')}
              </button>
              {safeUrl && (
                <a
                  href={safeUrl}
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
                    {t('download')}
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
                  {t('download')}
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
              aria-label={t('tipReadingProgress')}
            />
          </div>

          <div className="flex flex-col gap-1.5 flex-1">
            <div className="flex items-center justify-between text-[12px]">
              <span style={{ color: 'var(--text-muted)' }}>
                {t('takeawaysLabel')}
              </span>
              <button
                type="button"
                onClick={async () => {
                  const copied = await copyText(formatCitation(resource, c, state.term, 'apa'));
                  showToast(copied ? t('toastCitationCopied') : t('copyFailed'));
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
              placeholder={t('takeawaysPlaceholder')}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
