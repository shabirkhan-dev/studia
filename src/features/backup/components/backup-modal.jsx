import React, { useState, useEffect } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { getBookmarkletCode } from '@/features/backup/utils/importers';
import { copyText, downloadFile } from '@/shared/utils/helpers';
import { promptInstallApp, subscribeInstallReady } from '@/app/pwa/register-sw';

export default function BackupModal({ onTriggerJsonImport, onTriggerBibImport, onTriggerBmImport }) {
  const { state, isUr, t, courseName } = useLibrary();
  const { closeModal, showToast, resetToCleanVault, resetToDemoVault } = useUI();

  const defaultTarget = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
    ? state.courses[0]?.id || 'cs301'
    : state.activeCourseId;
  const [targetCourse, setTargetCourse] = useState(defaultTarget);
  const [canInstall, setCanInstall] = useState(false);
  const bmCode = getBookmarkletCode();

  useEffect(() => subscribeInstallReady(setCanInstall), []);

  const handleInstall = async () => {
    const accepted = await promptInstallApp();
    if (accepted) {
      showToast(isUr ? 'اسٹوڈیا انسٹال ہو گیا!' : 'Studia installed for offline use!');
      closeModal();
    }
  };

  return (
    <div className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">
          {isUr ? 'بیک اپ، امپورٹ اور بک مارکلیٹ' : 'Backup, Import & Offline App'}
        </h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      {canInstall && (
        <div
          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl"
          style={{ background: 'var(--badge-bg)' }}
        >
          <span className="text-[12px] font-heading">
            {isUr ? 'آف لائن ایپ کے طور پر انسٹال کریں' : 'Install Studia for 100% offline use'}
          </span>
          <button type="button" onClick={handleInstall} className="toolbar-pill btn-primary h-[28px] text-[11.5px]">
            <i className="hgi hgi-stroke hgi-download-01 ico-sm" />
            <span>{isUr ? 'انسٹال' : 'Install App'}</span>
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="text-[11.5px] font-heading" style={{ color: 'var(--text-muted)' }}>
          {isUr ? 'مقامی لائبریری بیک اپ' : 'Local-First Vault (.json)'}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              downloadFile('studia_library_backup.json', JSON.stringify(state, null, 2));
              showToast(isUr ? 'بیک اپ فائل ڈاؤن لوڈ ہو گئی' : 'Downloaded studia_library_backup.json');
              closeModal();
            }}
            className="toolbar-pill btn-primary justify-center h-[34px]"
          >
            <i className="hgi hgi-stroke hgi-download-01 ico-sm" />
            <span>{isUr ? 'JSON ڈاؤن لوڈ' : 'Download .json'}</span>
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
            <span>{isUr ? 'JSON امپورٹ' : 'Import .json'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2.5" style={{ borderTop: '1px solid var(--divider)' }}>
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-heading" style={{ color: 'var(--text-muted)' }}>
            {isUr ? 'مقالات اور بک مارکس امپورٹ کریں' : 'Import Papers & Browser Bookmarks'}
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
            <span>Import .bib (BibTeX)</span>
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
            <span>Chrome Bookmarks</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2.5" style={{ borderTop: '1px solid var(--divider)' }}>
        <div className="text-[11.5px] font-heading" style={{ color: 'var(--text-muted)' }}>
          {isUr ? 'فوری محفوظ بک مارکلیٹ' : '1-Click Browser Quick-Capture Bookmarklet'}
        </div>
        <p className="text-[11.5px] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
          {isUr
            ? 'اس بٹن کو اپنے براؤزر کی بک مارکس بار میں ڈریگ کریں یا کوڈ کاپی کریں تاکہ کسی بھی ویب پیج کو ایک کلک میں محفوظ کر سکیں۔'
            : 'Drag this pill to your browser bookmarks bar (or copy it) to save any arXiv paper, YouTube lecture, or article into Studia in one click:'}
        </p>
        <div className="flex items-center gap-2">
          <a
            href={bmCode}
            onClick={(e) => e.preventDefault()}
            className="toolbar-pill btn-primary no-underline flex-1 justify-center h-[32px] text-[11.5px]"
            title="Drag to your bookmarks bar"
          >
            <i className="hgi hgi-stroke hgi-sparkles ico-sm" />
            <span>Save to Studia</span>
          </a>
          <button
            type="button"
            onClick={() => {
              copyText(bmCode);
              showToast('Copied bookmarklet URL');
            }}
            className="toolbar-pill h-[32px] text-[11.5px]"
          >
            <i className="hgi hgi-stroke hgi-copy-01 ico-sm" />
            <span>Copy</span>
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
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={resetToCleanVault}
            className="text-[12px] font-heading bg-transparent border-0 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {isUr ? 'خالی والٹ' : 'Clean Vault'}
          </button>
          <button
            type="button"
            onClick={resetToDemoVault}
            className="text-[12px] font-heading text-[#f23843] bg-transparent border-0 cursor-pointer"
          >
            {isUr ? 'ڈیمو ڈیٹا' : 'Load Demo'}
          </button>
        </div>
      </div>
    </div>
  );
}
