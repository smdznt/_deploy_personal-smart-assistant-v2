/**
 * 语言练习页 - 接入 AI 对话
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '../locales';

export default function LanguagePractice() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState('en');
  const [showScenarioPicker, setShowScenarioPicker] = useState(false);
  const [showLevelPicker, setShowLevelPicker] = useState(false);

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

  const scenarios = [
    { key: 'restaurant', icon: '🍽️' },
    { key: 'airport', icon: '✈️' },
    { key: 'businessMeeting', icon: '🤝' },
    { key: 'askingDirections', icon: '🗺️' },
    { key: 'hotelCheckIn', icon: '🏨' },
    { key: 'bargaining', icon: '🛍️' },
    { key: 'doctorVisit', icon: '🏥' },
    { key: 'phoneAppointment', icon: '📞' },
  ];

  const levels: Array<{ key: string; icon: string }> = [
    { key: 'beginner', icon: '🌱' },
    { key: 'intermediate', icon: '🌿' },
    { key: 'advanced', icon: '🌳' },
  ];

  const enterChat = (params: Record<string, string>) => {
    const search = new URLSearchParams(params).toString();
    navigate(`/chat?${search}`);
  };

  const practiceModes = [
    {
      titleKey: 'language.freeTalk.title',
      icon: '💬',
      descKey: 'language.freeTalk.description',
      color: 'from-blue-400 to-indigo-500',
      action: () => enterChat({ mode: 'language', lang: selectedLang }),
    },
    {
      titleKey: 'language.scenario.title',
      icon: '🎭',
      descKey: 'language.scenario.description',
      color: 'from-emerald-400 to-teal-500',
      action: () => setShowScenarioPicker(true),
    },
    {
      titleKey: 'language.grammar.title',
      icon: '📝',
      descKey: 'language.grammar.description',
      color: 'from-amber-400 to-orange-500',
      action: () => enterChat({ mode: 'language', lang: selectedLang, prompt: 'Focus on grammar correction. Analyze every sentence the user writes and point out any grammar mistakes with clear explanations.' }),
    },
    {
      titleKey: 'language.vocabulary.title',
      icon: '📚',
      descKey: 'language.vocabulary.description',
      color: 'from-violet-400 to-purple-500',
      action: () => enterChat({ mode: 'language', lang: selectedLang, prompt: 'Focus on vocabulary building. Introduce new words, provide synonyms, antonyms, and example sentences.' }),
    },
    {
      titleKey: 'language.level.title',
      icon: '📈',
      descKey: 'language.level.description',
      color: 'from-rose-400 to-pink-500',
      action: () => setShowLevelPicker(true),
    },
    {
      titleKey: 'language.pronunciation.title',
      icon: '🎤',
      descKey: 'language.pronunciation.description',
      color: 'from-cyan-400 to-blue-500',
      action: () => enterChat({ mode: 'language', lang: selectedLang, prompt: 'Focus on pronunciation practice. Provide phonetic transcriptions and tips for difficult sounds.' }),
    },
  ];

  const practiceLangs = supportedLanguages.filter(l => l.code !== 'zh');

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('language.title')}</h1>
        <p className="text-slate-500">{t('language.subtitle')}</p>
      </div>

      {/* Language Selection */}
      <div className="card p-6 mb-8">
        <h3 className="text-sm font-medium text-slate-500 mb-4">{t('language.selectLanguage')}</h3>
        <div className="flex flex-wrap gap-3">
          {practiceLangs.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLang(lang.code)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm ${
                selectedLang === lang.code
                  ? 'border-blue-400 bg-blue-50 text-blue-700 font-medium'
                  : 'border-slate-200 hover:border-blue-400 hover:bg-blue-50'
              }`}
            >
              <span>{languageFlags[lang.code]}</span>
              <span className={selectedLang === lang.code ? 'text-blue-700' : 'text-slate-700'}>
                {t(`language.supportedLanguages.${lang.code}`)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Practice Modes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {practiceModes.map((mode, index) => (
          <button
            key={index}
            onClick={mode.action}
            className="module-card animate-fade-in text-left"
            style={{ animationDelay: `${index * 0.08}s` }}
          >
            <div className={`module-icon bg-gradient-to-br ${mode.color} text-white`}>
              {mode.icon}
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">
              {t(mode.titleKey)}
            </h3>
            <p className="text-sm text-slate-500">{t(mode.descKey)}</p>
          </button>
        ))}
      </div>

      {/* Scenario Picker Modal */}
      {showScenarioPicker && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowScenarioPicker(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-800 mb-4">{t('language.scenario.title')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {scenarios.map(s => (
                <button
                  key={s.key}
                  onClick={() => {
                    setShowScenarioPicker(false);
                    enterChat({ mode: 'language', lang: selectedLang, scenario: s.key });
                  }}
                  className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-left"
                >
                  <span className="text-xl">{s.icon}</span>
                  <span className="text-sm text-slate-700">{t(`language.scenario.scenarios.${s.key}`)}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowScenarioPicker(false)}
              className="mt-4 w-full py-2.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              {t('common.buttons.cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Level Picker Modal */}
      {showLevelPicker && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowLevelPicker(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-800 mb-4">{t('language.level.selectLevel')}</h3>
            <div className="space-y-3">
              {levels.map(l => (
                <button
                  key={l.key}
                  onClick={() => {
                    setShowLevelPicker(false);
                    enterChat({ mode: 'language', lang: selectedLang, level: l.key });
                  }}
                  className="flex items-center gap-3 w-full p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-left"
                >
                  <span className="text-2xl">{l.icon}</span>
                  <div>
                    <span className="text-sm font-semibold text-slate-700 block">{t(`language.level.levels.${l.key}`)}</span>
                    <span className="text-xs text-slate-500">{t(`language.level.levelDescription.${l.key}`)}</span>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowLevelPicker(false)}
              className="mt-4 w-full py-2.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              {t('common.buttons.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
