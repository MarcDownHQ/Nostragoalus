import en from '../../../shared/i18n-json/en.json';
import fr from '../../../shared/i18n-json/fr.json';
import th from '../../../shared/i18n-json/th.json';
import ar from '../../../shared/i18n-json/ar.json';
import tlh from '../../../shared/i18n-json/tlh.json';

export const langs = ['en', 'fr', 'th', 'ar', 'tlh'] as const;
export type Lang = (typeof langs)[number];
export const defaultLang: Lang = 'en';

export const app = 'https://goal.arzaroth.com';
export const source = 'https://github.com/MarcDownHQ/Nostragoalus';
export const studio = 'https://marcdown.dev';
export const contact = 'contact@marcdown.dev';
export const policyDate = '2026-12-13';

export const names: Record<Lang, string> = {
  en: 'English',
  fr: 'Français',
  th: 'ไทย',
  ar: 'العربية',
  tlh: 'tlhIngan Hol',
};

export const rtl: readonly Lang[] = ['ar'];

const site = {
  en: {
    skip: 'Skip to content',
    open: 'Open Nostragoalus',
    apk: 'Download for Android',
    play: 'Play slideshow',
    pause: 'Pause slideshow',
    features: 'Features',
    scoring: 'Scoring',
    screens: 'Screens',
    privacy: 'Privacy',
    privacyNote: '',
  },
  fr: {
    skip: 'Aller au contenu',
    open: 'Ouvrir Nostragoalus',
    apk: 'Télécharger pour Android',
    play: 'Lire le diaporama',
    pause: 'Suspendre le diaporama',
    features: 'Fonctionnalités',
    scoring: 'Barème',
    screens: 'Aperçu',
    privacy: 'Confidentialité',
    privacyNote: 'en anglais',
  },
  th: {
    skip: 'ข้ามไปยังเนื้อหา',
    open: 'เปิด Nostragoalus',
    apk: 'ดาวน์โหลดสำหรับ Android',
    play: 'เล่นสไลด์',
    pause: 'หยุดสไลด์ชั่วคราว',
    features: 'ฟีเจอร์',
    scoring: 'การคิดคะแนน',
    screens: 'ภาพตัวอย่าง',
    privacy: 'ความเป็นส่วนตัว',
    privacyNote: 'ภาษาอังกฤษ',
  },
  ar: {
    skip: 'انتقل إلى المحتوى',
    open: 'افتح Nostragoalus',
    apk: 'تنزيل لأندرويد',
    play: 'تشغيل عرض الشرائح',
    pause: 'إيقاف عرض الشرائح مؤقتاً',
    features: 'المزايا',
    scoring: 'احتساب النقاط',
    screens: 'لقطات',
    privacy: 'الخصوصية',
    privacyNote: 'بالإنجليزية',
  },
  tlh: {
    skip: 'yIjaH',
    open: 'Nostragoalus yIpoSmoH',
    apk: 'AndroidvaD yISuq',
    play: 'mIlloghmey yIcha’',
    pause: 'yImev',
    features: 'laHmey',
    scoring: "mI'",
    screens: 'mIllogh',
    privacy: 'pegh',
    privacyNote: "DIvI' Hol",
  },
} satisfies Record<Lang, Record<string, string>>;

const shared = { en, fr, th, ar, tlh };

export function copy(lang: Lang) {
  const { landing, about, androidApp, faq, wrapped, footer, prefs, nav, home } = shared[lang];
  return {
    lang, landing, about, androidApp, faq, wrapped, footer, prefs,
    language: prefs.language, signIn: nav.signIn, goToMatches: home.goToMatches, site: site[lang],
  };
}

export type Copy = ReturnType<typeof copy>;

export const featureKeys = [
  'scoring',
  'joker',
  'champion',
  'bestScorer',
  'live',
  'leagues',
  'bot',
  'bracket',
  'map',
  'stats',
  'ranking',
  'competitions',
] as const;

export const tiers = [
  { points: 3, key: 'exact' },
  { points: 2, key: 'diff' },
  { points: 1, key: 'outcome' },
  { points: 0, key: 'miss' },
] as const;

export const shotKeys = ['fixtures', 'match', 'ranking', 'bot', 'leagues', 'bracket', 'map', 'team'] as const;

export function localPath(lang: Lang, path: string): string {
  return lang === defaultLang ? path : `/${lang}${path}`;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
