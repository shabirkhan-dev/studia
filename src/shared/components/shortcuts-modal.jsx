import React from 'react';
import { useUI } from '@/app/providers/ui-context';

const SHORTCUT_ROWS = [
  ['N', 'Add new resource'],
  ['⌘K', 'Quick search library & #tags'],
  ['J / K', 'Move focus down / up resource list'],
  ['Space', 'Open Split-Pane Study Reader'],
  ['X', 'Toggle Mastered on focused item'],
  ['S', 'Pin / Star focused item'],
  ['?', 'Open this shortcuts sheet'],
  ['Esc', 'Close reader, popover, or modal'],
];

export default function ShortcutsModal() {
  const { closeModal } = useUI();

  return (
    <div className="p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">Keyboard Shortcuts</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>
      <div className="flex flex-col divide-y" style={{ borderColor: 'var(--divider)' }}>
        {SHORTCUT_ROWS.map(([k, desc]) => (
          <div key={k} className="py-2 flex items-center justify-between text-[12.5px]">
            <span style={{ color: 'var(--text-secondary)' }}>{desc}</span>
            <kbd className="num px-2 py-0.5 rounded-md text-[11px] font-heading" style={{ background: 'var(--badge-bg)' }}>
              {k}
            </kbd>
          </div>
        ))}
      </div>
    </div>
  );
}
