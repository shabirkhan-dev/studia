import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function ProfileModal() {
  const { state, setState, t, displayStudentName } = useLibrary();
  const { closeModal, showToast } = useUI();

  const [name, setName] = useState(state.studentName || displayStudentName);
  const [newTerm, setNewTerm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = name.trim();
    const addedTerm = newTerm.trim();
    setState((prev) => {
      const nextTerms =
        addedTerm && !prev.terms.includes(addedTerm) ? [...prev.terms, addedTerm] : prev.terms;
      return {
        ...prev,
        studentName: cleaned,
        terms: nextTerms,
        term: addedTerm || prev.term,
      };
    });
    closeModal();
    showToast(t('toastProfileSaved'));
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{t('profileTitle')}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>

      <label className="flex flex-col gap-1 text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
        <span>{t('displayName')}</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('yourName')}
          className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        />
      </label>

      <label className="flex flex-col gap-1 text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
        <span>{t('addTermOptional')}</span>
        <input
          type="text"
          value={newTerm}
          onChange={(e) => setNewTerm(e.target.value)}
          placeholder={t('termPlaceholder')}
          className="w-full px-3 py-2 rounded-xl text-[13px] border-0 outline-none"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
        />
      </label>

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={closeModal} className="toolbar-pill">
          {t('cancel')}
        </button>
        <button type="submit" className="toolbar-pill btn-primary">
          {t('save')}
        </button>
      </div>
    </form>
  );
}
