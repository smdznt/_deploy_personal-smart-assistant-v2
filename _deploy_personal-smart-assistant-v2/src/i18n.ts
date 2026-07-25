/**
 * i18n 主配置文件
 * 基于 react-i18next 的国际化配置
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { resources, defaultLanguage, supportedLanguages, getLanguageDirection } from './locales';

/**
 * 日期格式配置
 */
const dateTimeFormats: Record<string, Record<string, Intl.DateTimeFormatOptions>> = {
  zh: {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    medium: { year: 'numeric', month: 'long', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit' },
  },
  en: {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    medium: { year: 'numeric', month: 'short', day: 'numeric' },
    long: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
  ja: {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    medium: { year: 'numeric', month: 'long', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit' },
  },
  ko: {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    medium: { year: 'numeric', month: 'long', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit' },
  },
  fr: {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'long', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
  es: {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'long', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
  de: {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'long', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
  ru: {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'long', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
  ar: {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'long', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
  pt: {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'long', year: 'numeric' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  },
};

/**
 * 数字格式配置
 */
const numberFormats: Record<string, Record<string, Intl.NumberFormatOptions>> = {
  zh: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'CNY' },
    percent: { style: 'percent' },
  },
  en: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'USD' },
    percent: { style: 'percent' },
  },
  ja: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'JPY' },
    percent: { style: 'percent' },
  },
  ko: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'KRW' },
    percent: { style: 'percent' },
  },
  fr: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'EUR' },
    percent: { style: 'percent' },
  },
  es: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'EUR' },
    percent: { style: 'percent' },
  },
  de: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'EUR' },
    percent: { style: 'percent' },
  },
  ru: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'RUB' },
    percent: { style: 'percent' },
  },
  ar: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'SAR' },
    percent: { style: 'percent' },
  },
  pt: {
    decimal: { style: 'decimal', minimumFractionDigits: 2 },
    currency: { style: 'currency', currency: 'BRL' },
    percent: { style: 'percent' },
  },
};

/**
 * 初始化 i18n
 */
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: defaultLanguage,
    supportedLngs: supportedLanguages.map((l) => l.code),

    // 检测配置
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'app-language',
    },

    // 插值配置
    interpolation: {
      escapeValue: false, // React 已经默认防 XSS
    },

    // 翻译配置
    defaultNS: 'translation',
    ns: ['translation'],

    // 调试模式（生产环境关闭）
    debug: process.env.NODE_ENV === 'development',

    // React 配置
    react: {
      useSuspense: true,
    },
  });

/**
 * 语言切换时更新 HTML dir 属性（RTL 支持）
 */
export function onLanguageChange(lng: string): void {
  const direction = getLanguageDirection(lng as any);
  document.documentElement.dir = direction;
  document.documentElement.lang = lng;
}

/**
 * 格式化日期工具函数
 */
export function formatDate(
  date: Date | string | number,
  format: 'short' | 'medium' | 'long' = 'medium',
  locale?: string
): string {
  const d = date instanceof Date ? date : new Date(date);
  const lng = locale ?? i18n.language;
  const options = dateTimeFormats[lng]?.[format] ?? dateTimeFormats.en[format];
  return d.toLocaleDateString(lng, options);
}

/**
 * 格式化数字工具函数
 */
export function formatNumber(
  value: number,
  format: 'decimal' | 'currency' | 'percent' = 'decimal',
  locale?: string
): string {
  const lng = locale ?? i18n.language;
  const options = numberFormats[lng]?.[format] ?? numberFormats.en[format];
  return new Intl.NumberFormat(lng, options).format(value);
}

/**
 * 格式化文件大小
 */
export function formatFileSize(bytes: number): string {
  const lng = i18n.language;
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unitIndex = 0;
  let size = bytes;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

// 监听语言变化，更新 RTL
i18n.on('languageChanged', onLanguageChange);

// 初始化时设置方向
onLanguageChange(i18n.language);

export { dateTimeFormats, numberFormats };
export default i18n;
