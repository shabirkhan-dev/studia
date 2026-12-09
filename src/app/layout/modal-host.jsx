import React, { useEffect, useRef } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { createDefaultState } from '@/shared/data/defaults';
import { parseBackupPayload, parseBibTeX, parseBookmarksHTML } from '@/features/backup/utils/importers';
import { base64ToBlob, idbClearAllFiles, idbPutFile } from '@/features/library/utils/file-db';
import { sanitizeLibraryState } from '@/shared/utils/state-sanitizer';
import AddResourceModal from '@/features/library/components/add-resource-modal';
import AddCourseModal from '@/features/library/components/add-course-modal';
import ExamDateModal from '@/features/library/components/exam-date-modal';
import CourseCoverModal from '@/features/library/components/course-cover-modal';
import StudyBlockModal from '@/features/schedule/components/study-block-modal';
import BackupModal from '@/features/backup/components/backup-modal';
import SearchModal from '@/features/assistant/components/search-modal';
import ShortcutsModal from '@/shared/components/shortcuts-modal';
import ProfileModal from '@/shared/components/profile-modal';

export default function ModalHost() {
  const { setState, t } = useLibrary();
  const { activeModal, closeModal, switchView, showToast } = useUI();

  const jsonInputRef = useRef(null);
  const bibInputRef = useRef(null);
  const bmInputRef = useRef(null);
  const modalCardRef = useRef(null);
  const importTargetCourseRef = useRef('cs301');

  const isModalOpen = Boolean(activeModal);

  // Move focus into the dialog on open and restore it to the trigger on
  // close, so keyboard/screen-reader users land inside the modal.
  useEffect(() => {
    if (!isModalOpen) return undefined;
    const previouslyFocused = document.activeElement;
    const frame = requestAnimationFrame(() => {
      const card = modalCardRef.current;
      const firstField = card?.querySelector('input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
      const firstFocusable = firstField || card?.querySelector('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
      firstFocusable?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus({ preventScroll: true });
    };
  }, [isModalOpen]);

  const trapModalTab = (event) => {
    if (event.key !== 'Tab') return;
    const card = modalCardRef.current;
    if (!card) return;
    const focusables = [...card.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    )].filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const dialogLabel = (() => {
    if (!activeModal) return undefined;
    if (activeModal.type === 'studyBlock') {
      return activeModal.payload?.block ? t('editStudyBlock') : t('newStudyBlock');
    }
    const labels = {
      addResource: t('addResource'),
      addCourse: t('newCourseTitle'),
      examDate: t('saveExamDate'),
      backup: t('backupTitle'),
      search: t('searchPlaceholder'),
      shortcuts: t('shortcutsTitle'),
      profile: t('profileTitle'),
    };
    return labels[activeModal.type];
  })();

  const handleJsonImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        const payload = parseBackupPayload(parsed);
        const sanitizedState = payload
          ? sanitizeLibraryState(payload.state, createDefaultState())
          : null;
        if (!sanitizedState) {
          showToast(t('errInvalidBackup'));
          return;
        }
        // Restore attached files together with the state. Legacy backups
        // carry no files, so clear IndexedDB first: stale blobs under the
        // same ids must never render under an imported resource's title.
        try {
          await idbClearAllFiles();
          for (const file of payload.files) {
            const blob = base64ToBlob(file.data, file.type);
            await idbPutFile(
              file.id,
              new File([blob], file.name || file.id, { type: file.type || blob.type })
            );
          }
        } catch (restoreError) {
          console.error('Studia: restoring attached files from backup failed.', restoreError);
          showToast(t('errFileLoad'));
        }
        setState(sanitizedState);
        showToast(t('toastImported', { n: sanitizedState.resources.length }));
      } catch (err) {
        console.error('Studia: backup import failed.', err);
        showToast(t('errJsonParse'));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleBibImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBibTeX(String(reader.result || ''));
      if (!parsed.length) {
        showToast(t('errNoBibtex'));
        return;
      }
      const cid = importTargetCourseRef.current || 'thesis';
      const now = Date.now();
      const newItems = parsed.map((item, i) => ({
        id: `r_bib_${now}_${i}`,
        title: item.title,
        courseId: cid,
        type: item.type,
        url: item.url,
        duration: '30m',
        pages: '',
        due: '',
        dueStyle: '',
        flag: 'none',
        pinned: false,
        mastered: false,
        progress: 0,
        tags: item.tags,
        checklist: [],
        notes: item.notes,
      }));
      setState((prev) => ({ ...prev, resources: [...newItems, ...prev.resources] }));
      switchView('course', cid);
      showToast(t('toastImportedBib', { n: parsed.length }));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleBmImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBookmarksHTML(String(reader.result || ''));
      if (!parsed.length) {
        showToast(t('errNoBookmarks'));
        return;
      }
      const cid = importTargetCourseRef.current || 'cs301';
      const now = Date.now();
      const newItems = parsed.map((item, i) => ({
        id: `r_bm_${now}_${i}`,
        title: item.title,
        courseId: cid,
        type: item.type,
        url: item.url,
        duration: '15m',
        pages: '',
        due: '',
        dueStyle: '',
        flag: 'none',
        pinned: false,
        mastered: false,
        progress: 0,
        tags: item.tags,
        checklist: [],
        notes: item.notes,
      }));
      setState((prev) => ({ ...prev, resources: [...newItems, ...prev.resources] }));
      switchView('course', cid);
      showToast(t('toastImportedBm', { n: parsed.length }));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderModalContent = () => {
    if (!activeModal) return null;
    switch (activeModal.type) {
      case 'addResource':
        return <AddResourceModal defaultCourseId={activeModal.payload?.defaultCourseId} />;
      case 'addCourse':
        return <AddCourseModal />;
      case 'examDate':
        return <ExamDateModal courseId={activeModal.payload?.courseId} />;
      case 'courseCover':
        return <CourseCoverModal courseId={activeModal.payload?.courseId} />;
      case 'studyBlock':
        return (
          <StudyBlockModal
            key={
              activeModal.payload?.block?.id ||
              `${activeModal.payload?.weekKey}-${activeModal.payload?.defaultDayIdx}-${activeModal.payload?.defaultStart}-${activeModal.payload?.defaultEnd}`
            }
            block={activeModal.payload?.block}
            weekKey={activeModal.payload?.weekKey}
            defaultDayIdx={activeModal.payload?.defaultDayIdx}
            defaultStart={activeModal.payload?.defaultStart}
            defaultEnd={activeModal.payload?.defaultEnd}
          />
        );
      case 'backup':
        return (
          <BackupModal
            onTriggerJsonImport={() => jsonInputRef.current?.click()}
            onTriggerBibImport={(cid) => {
              importTargetCourseRef.current = cid;
              bibInputRef.current?.click();
            }}
            onTriggerBmImport={(cid) => {
              importTargetCourseRef.current = cid;
              bmInputRef.current?.click();
            }}
          />
        );
      case 'search':
        return <SearchModal />;
      case 'shortcuts':
        return <ShortcutsModal />;
      case 'profile':
        return <ProfileModal />;
      default:
        return null;
    }
  };

  return (
    <>
      {activeModal && (
        <div
          id="modal-backdrop"
          className="fixed inset-0 bg-black/35 backdrop-blur-[2px] z-[80] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target.id === 'modal-backdrop') closeModal();
          }}
          onKeyDown={trapModalTab}
        >
          <div
            id="modal-card"
            ref={modalCardRef}
            role="dialog"
            aria-modal="true"
            aria-label={dialogLabel}
            className="rounded-2xl shadow-2xl w-full max-w-[470px] overflow-hidden"
            style={{
              background: 'var(--popover-bg)',
              border: '1px solid var(--card-border)',
              color: 'var(--text-primary)',
            }}
          >
            {renderModalContent()}
          </div>
        </div>
      )}

      <input ref={jsonInputRef} type="file" accept=".json" onChange={handleJsonImport} className="hidden" />
      <input ref={bibInputRef} type="file" accept=".bib,.txt" onChange={handleBibImport} className="hidden" />
      <input ref={bmInputRef} type="file" accept=".html,.htm" onChange={handleBmImport} className="hidden" />
    </>
  );
}
