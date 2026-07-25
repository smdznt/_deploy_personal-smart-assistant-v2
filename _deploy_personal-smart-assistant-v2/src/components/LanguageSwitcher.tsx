import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import { supportedLanguages, type LanguageCode, getLanguageDirection } from '../locales';

const languageFlags: Record<string, string> = {
  zh: '🇨🇳',
  en: '🇬🇧',
  ja: '🇯🇵',
  ko: '🇰🇷',
  fr: '🇫🇷',
  es: '🇪🇸',
  de: '🇩🇪',
  ru: '🇷🇺',
  ar: '🇸🇦',
  pt: '🇧🇷',
};

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentLang = i18n.language as LanguageCode;

  const changeLanguage = (code: LanguageCode) => {
    const direction = getLanguageDirection(code);
    document.documentElement.dir = direction;
    document.documentElement.lang = code;
    i18next.changeLanguage(code);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentFlag = languageFlags[currentLang] || '🌐';
  const currentNativeName = supportedLanguages.find(l => l.code === currentLang)?.nativeName || currentLang;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-sm"
        aria-label="Switch language"
      >
        <span className="text-lg">{currentFlag}</span>
        <span className="text-slate-700 font-medium">{currentNativeName}</span>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute end-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-fade-in">
          {supportedLanguages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => changeLanguage(lang.code)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50 transition-colors ${
                currentLang === lang.code ? 'bg-blue-50 text-blue-600 font-medium' : 'text-slate-700'
              }`}
            >
              <span className="text-lg">{languageFlags[lang.code] || '🌐'}</span>
              <span>{lang.nativeName}</span>
              {currentLang === lang.code && (
                <svg className="w-4 h-4 ms-auto text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
