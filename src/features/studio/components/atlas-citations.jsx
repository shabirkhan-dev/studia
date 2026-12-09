import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { formatCitation } from '@/features/studio/utils/citations';
import { copyText } from '@/shared/utils/helpers';

export default function AtlasCitations({ agent: ag }) {
  const { state, setState, t, getCourse, courseName } = useLibrary();
  const { showToast } = useUI();

  const cId = ['All', 'Pinned', 'Mastered'].includes(state.activeCourseId)
    ? state.courses[0]?.id || 'cs301'
    : state.activeCourseId;
  const items = state.resources.filter((r) => r.courseId === cId);
  const bibText = items
    .map((r) => formatCitation(r, getCourse(r.courseId), state.term, state.citationFormat))
    .join('\n\n');

  return (
    <div className="max-w-[740px] w-full mx-auto flex flex-col gap-5 view-animate">
      <div className="surface-card p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
            style={{ background: ag.color }}
          >
            <i className={`hgi hgi-stroke ${ag.icon} ico-lg`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-heading">{ag.name}</h2>
              <span className="role-badge">{t(ag.roleKey)}</span>
            </div>
            <p className="text-[12.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {t(ag.bioKey)}
            </p>
          </div>
        </div>
      </div>

      <div className="surface-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {['apa', 'mla', 'bibtex'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, citationFormat: f }))}
                className="px-3 py-1 rounded-full text-[12px] font-heading uppercase border-0 cursor-pointer"
                style={{
                  background: state.citationFormat === f ? '#0386fc' : 'var(--badge-bg)',
                  color: state.citationFormat === f ? '#fff' : 'var(--text-secondary)',
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={cId}
              onChange={(e) => setState((prev) => ({ ...prev, activeCourseId: e.target.value }))}
              className="text-[12px] font-heading rounded-full px-3 py-1 border-0 outline-none"
              style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)' }}
            >
              {state.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {courseName(c)}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!bibText.trim()}
              onClick={async () => {
                const copied = await copyText(bibText);
                showToast(
                  copied
                    ? t('toastCopiedBib', { format: state.citationFormat.toUpperCase() })
                    : t('copyFailed')
                );
              }}
              className="toolbar-pill btn-primary"
            >
              <i className="hgi hgi-stroke hgi-copy-01 ico-sm" />
              <span>{t('copyAll')}</span>
            </button>
          </div>
        </div>
        <pre
          dir="ltr"
          className="p-4 rounded-xl text-[12px] leading-relaxed overflow-x-auto whitespace-pre-wrap m-0"
          style={{ background: 'var(--badge-bg)', color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}
        >
          {bibText || t('noCourseResources')}
        </pre>
      </div>
    </div>
  );
}
