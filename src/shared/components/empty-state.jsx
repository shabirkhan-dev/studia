import React from 'react';

export default function EmptyState({
  icon,
  title,
  subtitle,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) {
  return (
    <div className="es-wrap">
      <div className="es-art" aria-hidden="true">
        <div className="es-halo" />
        <div className="es-tile">
          <i className={`hgi hgi-stroke ${icon}`} />
        </div>
        <span className="es-dot es-dot-a" />
        <span className="es-dot es-dot-b" />
      </div>
      <h4 className="es-title">{title}</h4>
      <p className="es-sub">{subtitle}</p>
      {(primaryLabel || secondaryLabel) && (
        <div className="es-actions">
          {primaryLabel && (
            <button type="button" onClick={onPrimary} className="toolbar-pill btn-primary">
              <i className="hgi hgi-stroke hgi-add-01 ico-sm" />
              <span>{primaryLabel}</span>
            </button>
          )}
          {secondaryLabel && (
            <button type="button" onClick={onSecondary} className="toolbar-pill">
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
