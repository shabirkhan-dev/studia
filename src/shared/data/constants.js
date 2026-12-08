export const STORAGE_KEY = 'studia_student_resources_v3';

export const TYPE_META = {
  pdf:    { labelKey: 'typePdf', icon: 'hgi-pdf-01', bg: 'rgba(240, 84, 85, 0.13)', color: '#e5484d' },
  video:  { labelKey: 'typeVideo', icon: 'hgi-video-01', bg: 'rgba(249, 115, 22, 0.14)', color: '#f97316' },
  link:   { labelKey: 'typeArticle', icon: 'hgi-link-04', bg: 'rgba(3, 134, 252, 0.13)', color: '#0386fc' },
  slides: { labelKey: 'typeSlides', icon: 'hgi-presentation-bar-chart-01', bg: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' },
  code:   { labelKey: 'typeCode', icon: 'hgi-source-code', bg: 'rgba(16, 185, 129, 0.14)', color: '#059669' },
  book:   { labelKey: 'typeBook', icon: 'hgi-book-open-01', bg: 'rgba(234, 179, 8, 0.16)', color: '#ca8a04' },
  audio:  { labelKey: 'typeAudio', icon: 'hgi-headphones', bg: 'rgba(236, 72, 153, 0.14)', color: '#db2777' },
  note:   { labelKey: 'typeNote', icon: 'hgi-note-01', bg: 'rgba(34, 180, 98, 0.13)', color: '#18a354' },
};

export const STUDIO_TOOLS = [
  {
    id: 'sora',
    name: 'Sora',
    roleKey: 'roleFlashcards',
    bioKey: 'bioSora',
    color: '#0386fc',
    icon: 'hgi-cards-01',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    roleKey: 'roleCitations',
    bioKey: 'bioAtlas',
    color: '#8b5cf6',
    icon: 'hgi-quote-up',
  },
  {
    id: 'nova',
    name: 'Nova',
    roleKey: 'roleAutoPlan',
    bioKey: 'bioNova',
    color: '#f97316',
    icon: 'hgi-calendar-03',
  },
];
