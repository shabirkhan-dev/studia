export const STORAGE_KEY = 'studia_student_resources_v3';

export const TYPE_META = {
  pdf:    { en: 'PDF', ur: 'پی ڈی ایف', icon: 'hgi-pdf-01', bg: 'rgba(240, 84, 85, 0.13)', color: '#e5484d' },
  video:  { en: 'Video', ur: 'ویڈیو', icon: 'hgi-video-01', bg: 'rgba(249, 115, 22, 0.14)', color: '#f97316' },
  link:   { en: 'Article', ur: 'مضمون', icon: 'hgi-link-04', bg: 'rgba(3, 134, 252, 0.13)', color: '#0386fc' },
  slides: { en: 'Slides', ur: 'سلائیڈز', icon: 'hgi-presentation-bar-chart-01', bg: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' },
  code:   { en: 'Code', ur: 'کوڈ', icon: 'hgi-source-code', bg: 'rgba(16, 185, 129, 0.14)', color: '#059669' },
  book:   { en: 'Book', ur: 'کتاب', icon: 'hgi-book-open-01', bg: 'rgba(234, 179, 8, 0.16)', color: '#ca8a04' },
  audio:  { en: 'Audio', ur: 'آڈیو', icon: 'hgi-headphones', bg: 'rgba(236, 72, 153, 0.14)', color: '#db2777' },
  note:   { en: 'Note', ur: 'نوٹ', icon: 'hgi-note-01', bg: 'rgba(34, 180, 98, 0.13)', color: '#18a354' },
};

export const STUDIO_TOOLS = [
  {
    id: 'sora',
    name: 'Sora',
    urName: 'سورا',
    role: 'Flashcards',
    urRole: 'فلیش کارڈز',
    color: '#0386fc',
    icon: 'hgi-cards-01',
    bio: 'Interactive flip-card deck generated directly from your saved resources & key takeaways.',
    urBio: 'آپ کے محفوظ شدہ وسائل اور نوٹس سے خودکار فلیش کارڈز تیار کرتا ہے۔',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    urName: 'اٹلس',
    role: 'Citations',
    urRole: 'حوالہ جات',
    color: '#8b5cf6',
    icon: 'hgi-quote-up',
    bio: 'One-click APA, MLA, and BibTeX bibliography generator for any course in your library.',
    urBio: 'کسی بھی کورس کے لیے ایک کلک میں APA، MLA اور BibTeX حوالہ جات بنائیں۔',
  },
  {
    id: 'nova',
    name: 'Nova',
    urName: 'نووا',
    role: 'Auto-Plan',
    urRole: 'خودکار پلانر',
    color: '#f97316',
    icon: 'hgi-calendar-03',
    bio: 'Auto-schedules your unmastered high-priority resources into open weekly study slots.',
    urBio: 'آپ کے اہم اور نامکمل اسباق کو خودکار طریقے سے ہفتہ وار شیڈول میں شامل کرتا ہے۔',
  },
];
