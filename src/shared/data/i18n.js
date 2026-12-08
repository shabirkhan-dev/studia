import en from './locales/en.json';
import ur from './locales/ur.json';
import de from './locales/de.json';
import ar from './locales/ar.json';
import es from './locales/es.json';
import fr from './locales/fr.json';

export const I18N = { en, ur, de, ar, es, fr };

export const LANG_OPTIONS = [
  { code: 'en', label: 'English', short: 'EN', rtl: false },
  { code: 'ur', label: 'اردو', short: 'اردو', rtl: true },
  { code: 'de', label: 'Deutsch', short: 'DE', rtl: false },
  { code: 'ar', label: 'العربية', short: 'العربية', rtl: true },
  { code: 'es', label: 'Español', short: 'ES', rtl: false },
  { code: 'fr', label: 'Français', short: 'FR', rtl: false }
];
