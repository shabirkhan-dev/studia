import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { LANG_OPTIONS } from '@/shared/data/i18n';

export default function FloatingMenus() {
  const { state, setState, isUr, t } = useLibrary();
  const { openMenu, closeMenu, setLanguage, openModal } = useUI();

  if (!openMenu) return null;

  if (openMenu.type === 'term' && openMenu.rect) {
    const r = openMenu.rect;
    const style = {
      top: `${r.bottom + 6}px`,
      left: isUr ? `${Math.max(12, r.right - 210)}px` : `${r.left}px`,
    };
    const terms = state.terms && state.terms.length ? state.terms : ['Fall 2026', 'Spring 2027'];

    return (
      <div id="term-menu" className="floating-menu w-[210px]" style={style}>
        {terms.map((tm) => (
          <button
            key={tm}
            type="button"
            onClick={() => {
              setState((prev) => ({ ...prev, term: tm }));
              closeMenu();
            }}
            className="w-full text-start px-3 py-2 rounded-lg text-[12.5px] font-heading flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 border-0 bg-transparent cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <span>{tm === 'Fall 2026' ? t('termFall') : tm === 'Spring 2027' ? t('termSpring') : tm}</span>
            {state.term === tm && <i className="hgi hgi-stroke hgi-tick-02 text-[#0386fc] ico-sm" />}
          </button>
        ))}
        <div className="my-1" style={{ borderTop: '1px solid var(--divider)' }} />
        <button
          type="button"
          onClick={() => {
            closeMenu();
            openModal('profile');
          }}
          className="w-full text-start px-3 py-1.5 rounded-lg text-[12px] font-heading flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 border-0 bg-transparent cursor-pointer text-[#0386fc]"
        >
          <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
          <span>{isUr ? 'نیا سمسٹر شامل کریں' : 'Add Term...'}</span>
        </button>
      </div>
    );
  }

  if (openMenu.type === 'lang' && openMenu.rect) {
    const r = openMenu.rect;
    const style = {
      top: `${r.bottom + 6}px`,
      left: `${Math.max(12, Math.min(window.innerWidth - 192, r.right - 180))}px`,
    };
    return (
      <div id="lang-menu" className="floating-menu w-[180px]" style={style}>
        {LANG_OPTIONS.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setLanguage(l.code)}
            className="w-full text-start px-3 py-2 rounded-lg text-[12.5px] font-heading flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 border-0 bg-transparent cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <span>{l.label}</span>
            {state.lang === l.code && <i className="hgi hgi-stroke hgi-tick-02 text-[#0386fc] ico-sm" />}
          </button>
        ))}
      </div>
    );
  }

  return null;
}
