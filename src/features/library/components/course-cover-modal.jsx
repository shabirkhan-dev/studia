import React from 'react';
import { useLibrary } from '@/app/providers/library-context';
import { useUI } from '@/app/providers/ui-context';
import { COVER_MESA, COVER_DUNES } from '@/shared/data/defaults';
import { sanitizeCoverUrl } from '@/shared/utils/helpers';

function compressImageToDataUrl(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function CourseCoverModal({ courseId }) {
  const { t, getCourse, courseName, updateCourse } = useLibrary();
  const { closeModal, showToast } = useUI();
  const course = getCourse(courseId);

  if (!course) return null;

  const pickCover = (cover) => {
    updateCourse(course.id, { cover });
    closeModal();
    showToast(t('toastCoverUpdated'));
  };

  const handleUpload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const compressed = await compressImageToDataUrl(f);
    updateCourse(course.id, { cover: sanitizeCoverUrl(compressed) || COVER_MESA });
    closeModal();
    showToast(t('toastCoverApplied'));
  };

  return (
    <div className="p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-heading">{t('coverTitle', { name: courseName(course) })}</h3>
        <button type="button" onClick={closeModal} className="icon-btn">
          <i className="hgi hgi-stroke hgi-cancel-01 ico-sm" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => pickCover(COVER_MESA)}
          className="h-20 rounded-xl overflow-hidden border-2 cursor-pointer p-0"
          style={{ borderColor: course.cover === COVER_MESA ? '#0386fc' : 'transparent' }}
        >
          <img src={COVER_MESA} alt={t('coverMesaAlt')} className="w-full h-full object-cover" />
        </button>
        <button
          type="button"
          onClick={() => pickCover(COVER_DUNES)}
          className="h-20 rounded-xl overflow-hidden border-2 cursor-pointer p-0"
          style={{ borderColor: course.cover === COVER_DUNES ? '#0386fc' : 'transparent' }}
        >
          <img src={COVER_DUNES} alt={t('coverDunesAlt')} className="w-full h-full object-cover" />
        </button>
      </div>
      <label
        className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed cursor-pointer text-[12.5px] font-heading"
        style={{ borderColor: 'var(--card-border)', color: 'var(--text-secondary)' }}
      >
        <i className="hgi hgi-stroke hgi-upload-01 ico-sm" />
        <span>{t('uploadCover')}</span>
        <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
      </label>
    </div>
  );
}
