import React, { useState, useEffect } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { buildBackupPayload, getBookmarkletCode } from '@/features/backup/utils/importers';
import { blobToBase64, idbGetAllFiles } from '@/features/library/utils/file-db';
import { copyText, downloadFile } from '@/shared/utils/helpers';
import { promptInstallApp, subscribeInstallReady } from '@/app/pwa/register-sw';

export default function BackupModal({ onTriggerJsonImport, onTriggerBibImport, onTriggerBmImport }) {
  const { state, t, courseName } = useLibrary();
  const { closeModal, showToast, resetToCleanVault, resetToDemoVault } = useUI();

  const defaultTarget = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
    ? state.courses[0]?.id || 'cs301'
    : state.activeCourseId;
  const [targetCourse, setTargetCourse] = useState(defaultTarget);
  const [canInstall, setCanInstall] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [storageText, setStorageText] = useState('');
  const bmCode = getBookmarkletCode();

  useEffect(() => subscribeInstallReady(setCanInstall), []);

  useEffect(() => {
    let cancelled = false;
    navigator.storage?.estimate?.().then(
      ({ usage = 0, quota = 0 }) => {
        if (!cancelled && quota > 0) {
          setStorageText(`${(usage / 1048576).toFixed(1)} / ${(quota / 1048576).toFixed(0)} MB`);
        }
      },
      (error) => console.error('Studia: could not read storage estimate.', error)
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownloadBackup = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const records = await idbGetAllFiles();
      const files = [];
      for (const record of records) {
        if (!record?.blob) continue;
        try {
          files.push({
            id: record.id,
            name: record.name || record.id,
            type: record.type || record.blob.type || '',
            data: await blobToBase64(record.blob),
          });
        } catch (e) {
          console.error('Studia: skipping unreadable attached file in backup.', record.id, e);
        }
      }
      downloadFile(
        'studia_library_backup.json',
        JSON.stringify(buildBackupPayload(state, files), null, 2),
        'application/json'
      );
      showToast(t('toastBackupDownloaded'));
      closeModal();
    } finally {
      setIsExporting(false);
    }
  };

  const handleInstall = async () => {
    const accepted = await promptInstallApp();
    if (accepted) {
      showToast(t('toastPwaInstalled'));
      closeModal();
    }
  };

  return (
    <div className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{t('backupTitle')}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      {canInstall && (
        <div
          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl"
          style={{ background: 'var(--badge-bg)' }}
        >
          <span className="text-[12px] font-heading">{t('installOffline')}</span>
          <button type="button" onClick={handleInstall} className="toolbar-pill btn-primary h-[28px] text-[11.5px]">
            <i className="hgi hgi-stroke hgi-download-01 ico-sm" />
            <span>{t('installApp')}</span>
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="text-[11.5px] font-heading" style={{ color: 'var(--text-muted)' }}>
          {t('localVault')}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadBackup}
            className="toolbar-pill btn-primary justify-center h-[34px]"
          >
            <i className="hgi hgi-stroke hgi-download-01 ico-sm" />
            <span>{t('downloadJson')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTriggerJsonImport();
              closeModal();
            }}
            className="toolbar-pill justify-center h-[34px]"
          >
            <i className="hgi hgi-stroke hgi-upload-01 ico-sm" />
            <span>{t('importJson')}</span>
          </button>
        </div>
        <p className="text-[11px] leading-relaxed m-0" style={{ color: 'var(--text-muted)' }}>
          {t('backupFilesNote')}
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-2.5" style={{ borderTop: '1px solid var(--divider)' }}>
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-heading" style={{ color: 'var(--text-muted)' }}>
            {t('importPapers')}
          </span>
          <select
            value={targetCourse}
            onChange={(e) => setTargetCourse(e.target.value)}
            className="text-[11px] font-heading rounded-md px-2 py-0.5 border-0 outline-none"
            style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
          >
            {state.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {courseName(c)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onTriggerBibImport(targetCourse);
              closeModal();
            }}
            className="toolbar-pill justify-center h-[34px]"
          >
            <i className="hgi hgi-stroke hgi-quote-up ico-sm" />
            <span>{t('importBib')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTriggerBmImport(targetCourse);
              closeModal();
            }}
            className="toolbar-pill justify-center h-[34px]"
          >
            <i className="hgi hgi-stroke hgi-bookmark-01 ico-sm" />
            <span>{t('chromeBookmarks')}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2.5" style={{ borderTop: '1px solid var(--divider)' }}>
        <div className="text-[11.5px] font-heading" style={{ color: 'var(--text-muted)' }}>
          {t('bookmarkletTitle')}
        </div>
        <p className="text-[11.5px] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
          {t('bookmarkletHelp')}
        </p>
        <div className="flex items-center gap-2">
          <a
            href={bmCode}
            onClick={(e) => e.preventDefault()}
            className="toolbar-pill btn-primary no-underline flex-1 justify-center h-[32px] text-[11.5px]"
            title={t('dragBookmarks')}
          >
            <i className="hgi hgi-stroke hgi-sparkles ico-sm" />
            <span>{t('saveToStudia')}</span>
          </a>
          <button
            type="button"
            onClick={async () => {
              const copied = await copyText(bmCode);
              showToast(copied ? t('toastBookmarkletCopied') : t('copyFailed'));
            }}
            className="toolbar-pill h-[32px] text-[11.5px]"
          >
            <i className="hgi hgi-stroke hgi-copy-01 ico-sm" />
            <span>{t('copy')}</span>
          </button>
        </div>
      </div>

      <div
        className="flex items-center justify-between gap-2 pt-2.5"
        style={{ borderTop: '1px solid var(--divider)' }}
      >
        <span className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
          <bdi className="num">{state.resources.length}</bdi> {t('resourceUnit')} ·{' '}
          <bdi className="num">{state.courses.length}</bdi> {t('courses')}
          {storageText && (
            <>
              {' · '}
              {t('storageUsage')}: <bdi className="num">{storageText}</bdi>
            </>
          )}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t('confirmCleanVault'))) resetToCleanVault();
            }}
            className="text-[12px] font-heading bg-transparent border-0 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('cleanVault')}
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t('confirmLoadDemo'))) resetToDemoVault();
            }}
            className="text-[12px] font-heading text-[#f23843] bg-transparent border-0 cursor-pointer"
          >
            {t('loadDemo')}
          </button>
        </div>
      </div>
    </div>
  );
}
