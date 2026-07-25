/**
 * i18n 语言资源注册文件
 * 注册所有支持的语言包
 */

import zh from './zh.json';
import en from './en.json';
import ja from './ja.json';
import ko from './ko.json';
import fr from './fr.json';
import es from './es.json';
import de from './de.json';
import ru from './ru.json';
import ar from './ar.json';
import pt from './pt.json';

/**
 * 支持的语言配置
 */
export const supportedLanguages = [
  { code: 'zh', name: '中文', nativeName: '中文', dir: 'ltr' as const },
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' as const },
  { code: 'ja', name: '日本語', nativeName: '日本語', dir: 'ltr' as const },
  { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr' as const },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' as const },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' as const },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' as const },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' as const },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' as const },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' as const },
];

/**
 * 语言代码类型
 */
export type LanguageCode = typeof supportedLanguages[number]['code'];

/**
 * 语言资源映射
 */
export const resources: Record<string, { translation: Record<string, unknown> }> = {
  zh: { translation: zh },
  en: { translation: en },
  ja: { translation: ja },
  ko: { translation: ko },
  fr: { translation: fr },
  es: { translation: es },
  de: { translation: de },
  ru: { translation: ru },
  ar: { translation: ar },
  pt: { translation: pt },
};

/**
 * 默认语言
 */
export const defaultLanguage: LanguageCode = 'zh';

/**
 * 获取语言的书写方向
 */
export function getLanguageDirection(code: LanguageCode): 'ltr' | 'rtl' {
  const lang = supportedLanguages.find((l) => l.code === code);
  return lang?.dir ?? 'ltr';
}

/**
 * 检测用户浏览器语言并匹配支持的语言
 */
export function detectBrowserLanguage(): LanguageCode {
  if (typeof navigator === 'undefined') return defaultLanguage;

  const browserLangs = navigator.languages ?? [navigator.language];
  const supportedCodes = supportedLanguages.map((l) => l.code);

  for (const lang of browserLangs) {
    // 精确匹配
    const exact = lang.toLowerCase().slice(0, 2);
    if (supportedCodes.includes(exact)) {
      return exact as LanguageCode;
    }
  }

  return defaultLanguage;
}

export default resources;
