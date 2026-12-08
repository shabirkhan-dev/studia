import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

const SHORTCUT_ROWS = [
  ['N', 'shortcutAdd'],
  ['⌘K', 'shortcutSearch'],
  ['J / K', 'shortcutMove'],
  ['Space', 'shortcutReader'],
  ['X', 'shortcutToggleMastered'],
  ['S', 'shortcutPin'],
  ['?', 'shortcutSheet'],
  ['Esc', 'shortcutClose'],
];

export default function ShortcutsModal() {
  const { t } = useLibrary();
  const { closeModal } = useUI();

  return (
    <div className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{t('shortcutsTitle')}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>
      <div className="flex flex-col divide-y" style={{ borderColor: 'var(--divider)' }}>
        {SHORTCUT_ROWS.map(([k, key]) => (
          <div key={k} className="py-2 flex items-center justify-between text-[12.5px]">
            <span style={{ color: 'var(--text-secondary)' }}>{t(key)}</span>
            <kbd className="num px-2 py-0.5 rounded-md text-[11px] font-heading" style={{ background: 'var(--badge-bg)' }}>
              {k}
            </kbd>
          </div>
        ))}
      </div>
    </div>
  );
}
