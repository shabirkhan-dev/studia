import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function Toast() {
  const { t } = useLibrary();
  const { toast, triggerUndo } = useUI();

  return (
    <div
      id="toast"
      className={`${toast.visible ? '' : 'hidden'} fixed top-14 end-4 bg-[#1c1b22] text-white text-[12px] font-heading px-3.5 py-2 rounded-xl shadow-lg z-[90] flex items-center gap-2.5`}
    >
      <i className="hgi hgi-stroke hgi-checkmark-circle-02 ico-sm text-[#22c55e]" />
      <span id="toast-msg">{toast.msg}</span>
      <button
        id="toast-undo"
        type="button"
        onClick={triggerUndo}
        className={`${toast.hasUndo ? '' : 'hidden'} px-2 py-0.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-[11px] font-heading border-0 cursor-pointer`}
      >
        {t('undo')}
      </button>
    </div>
  );
}
