import type { Language } from '../types';

export const t = (lang: Language, ps: string, en: string): string =>
  lang === 'ps' ? ps : en;

export const CATEGORIES = [
  { id: 'all', ps: 'ټولې میوې', en: 'All Fruits' },
  { id: 'apples', ps: 'مڼې', en: 'Apples' },
  { id: 'grapes', ps: 'انګور', en: 'Grapes' },
  { id: 'pomegranates', ps: 'انار', en: 'Pomegranates' },
  { id: 'stone_fruits', ps: 'خوباني او شفتالو', en: 'Apricots & Peaches' },
  { id: 'dry_fruits', ps: 'وچې میوې', en: 'Dry Fruits' },
] as const;

export const NAV_PRIMARY = [
  { id: 'market', ps: 'بازار', en: 'Market' },
  { id: 'rates', ps: 'نرخونه', en: 'Rates' },
  { id: 'farmers', ps: 'بزګران', en: 'Farmers' },
  { id: 'reports', ps: 'راپورونه', en: 'Reports' },
  { id: 'support', ps: 'شکایات', en: 'Support' },
] as const;

export const WORKSPACE_TABS = [
  { id: 'market', ps: 'میوې او بازار', en: 'Catalog' },
  { id: 'rates', ps: 'ورځني نرخونه', en: 'Daily Rates' },
  { id: 'alerts', ps: 'ختمېدو او سټاک خبرتیاوې', en: 'Expiry & Stock Alerts' },
  { id: 'compare', ps: 'پرتله کول', en: 'Compare' },
  { id: 'history', ps: 'د نرخونو تاریخچه', en: 'Price History' },
  { id: 'invoices', ps: 'QR انوائسونه', en: 'QR Invoices' },
  { id: 'farmers', ps: 'د بزګرانو پروفایل', en: 'Farmers' },
  { id: 'reports', ps: 'PDF / Excel راپورونه', en: 'Reports' },
  { id: 'trust', ps: 'دوکه بازۍ مخنیوی', en: 'Trust Guard' },
  { id: 'backup', ps: 'بیک اپ / بحالي', en: 'Backup & Restore' },
  { id: 'support', ps: 'اړیکه او شکایات', en: 'Contact & Complaints' },
  { id: 'sitemap', ps: 'د پاڼو نقشه', en: 'Sitemap' },
] as const;
