import React, { useState } from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';

export default function AskBar() {
  const { state, t } = useLibrary();
  const { askCard, handleAsk, openVoicePrompt, closeAskCard } = useUI();
  const [query, setQuery] = useState('');

  const chips = [
    { label: t('chipPdf'), prompt: 'Show all PDFs' },
    { label: t('chipDue'), prompt: 'What is due soon?' },
    { label: t('chipTheme'), prompt: 'Toggle dark mode' },
    { label: t('chipLang'), prompt: state.lang === 'ur' ? 'Switch to English' : 'Switch to Urdu' },
  ];

  const onSubmit = (e) => {
    e.preventDefault();
    handleAsk(query);
    setQuery('');
  };

  const renderBody = () => {
    const p = askCard.payload;
    if (!p) return null;
    if (p.type === 'text') return <span>{p.text}</span>;
    if (p.type === 'highlight') {
      return (
        <span>
          {p.prefix}
          <strong>{p.bold}</strong>
          {p.suffix}
        </span>
      );
    }
    if (p.type === 'list') {
      return (
        <div className="flex flex-col gap-0.5">
          {typeof p.headingCount === 'number' && (
            <div>
              <bdi className="num">{p.headingCount}</bdi>
              {p.headingSuffix}
            </div>
          )}
          {p.items.map((it) => (
            <div key={it.id}>
              • {it.title}
              {it.meta && (
                <>
                  {' '}
                  (<bdi className="num">{it.meta}</bdi>)
                </>
              )}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <div
        id="ask-response-card"
        className={`${askCard.open ? '' : 'hidden'} fixed bottom-[68px] left-1/2 -translate-x-1/2 w-[min(460px,calc(100vw-32px))] rounded-2xl shadow-2xl p-3.5 z-50 text-[12.5px]`}
        style={{
          background: 'var(--popover-bg)',
          border: '1px solid var(--card-border)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 font-heading">
            <span className="w-5 h-5 rounded-full bg-[#0386fc]/15 flex items-center justify-center text-[#0386fc]">
              <i className="hgi hgi-stroke hgi-sparkles ico-sm" />
            </span>
            <span>{t('assistantName')}</span>
          </div>
          <button type="button" onClick={closeAskCard} className="icon-btn w-6 h-6">
            <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
          </button>
        </div>

        <div id="ask-response-body" className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {renderBody()}
        </div>

        <div
          id="ask-chips-row"
          className="flex flex-wrap gap-1.5 mt-2.5 pt-2"
          style={{ borderTop: '1px solid var(--divider)' }}
        >
          {chips.map((ch) => (
            <button
              key={ch.prompt}
              type="button"
              onClick={() => handleAsk(ch.prompt)}
              className="ask-chip text-[11px] px-2.5 py-1 rounded-full border-0 cursor-pointer"
              style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      <form id="ask-bar-form" className="ask-bar" autoComplete="off" onSubmit={onSubmit}>
        <i className="hgi hgi-stroke hgi-sparkles ico-md text-[#d97757]" />
        <input
          id="ask-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent border-0 outline-none text-[13px] min-w-0"
          style={{ color: 'var(--text-primary)' }}
          placeholder={t('askPlaceholder')}
        />
        <button
          id="btn-voice"
          type="button"
          onClick={openVoicePrompt}
          className="w-[32px] h-[32px] rounded-full btn-primary flex items-center justify-center shrink-0"
          title={t('tipQuickActions')}
        >
          <i className="hgi hgi-stroke hgi-mic-01 ico-md" />
        </button>
      </form>
    </>
  );
}
