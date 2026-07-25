import { useTranslation } from 'react-i18next';
import { phoneScenarios, aiRoles, supportedLanguages } from '../../services/phoneAI';

interface DialScreenProps {
  selectedLanguage: string;
  selectedScenario: string;
  selectedRole: string;
  onLanguageChange: (lang: string) => void;
  onScenarioChange: (scenario: string) => void;
  onRoleChange: (role: string) => void;
  onStartCall: () => void;
}

const languageFlags: Record<string, string> = {
  zh: '🇨🇳', en: '🇬🇧', ja: '🇯🇵', ko: '🇰🇷', fr: '🇫🇷',
  es: '🇪🇸', de: '🇩🇪', ru: '🇷🇺', ar: '🇸🇦', pt: '🇧🇷',
};

export default function DialScreen({
  selectedLanguage,
  selectedScenario,
  selectedRole,
  onLanguageChange,
  onScenarioChange,
  onRoleChange,
  onStartCall,
}: DialScreenProps) {
  const { t } = useTranslation();
  const practiceLangs = supportedLanguages.filter((l) => l.code !== 'zh');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl mb-4 shadow-lg shadow-blue-500/20">
            📞
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{t('phone.title')}</h1>
          <p className="text-slate-400 text-sm">{t('phone.subtitle')}</p>
        </div>

        {/* Setup Card */}
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 space-y-6 shadow-xl">
          {/* Language Selection */}
          <div>
            <h3 className="text-sm font-medium text-slate-300 mb-3">
              🌍 {t('phone.setup.selectLanguage')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {practiceLangs.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedLanguage === lang.code
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span>{languageFlags[lang.code]}</span>
                  <span className="hidden sm:inline">{t(`language.supportedLanguages.${lang.code}`)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Scenario Selection */}
          <div>
            <h3 className="text-sm font-medium text-slate-300 mb-3">
              🎭 {t('phone.setup.selectScenario')}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {phoneScenarios.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onScenarioChange(s.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-left transition-all ${
                    selectedScenario === s.id
                      ? 'bg-blue-600/20 border border-blue-500/40 text-white'
                      : 'bg-slate-700/30 border border-slate-600/30 text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  <span className="text-lg">{s.icon}</span>
                  <span className="truncate">{t(s.name)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <h3 className="text-sm font-medium text-slate-300 mb-3">
              👤 {t('phone.setup.selectRole')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {aiRoles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onRoleChange(r.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition-all ${
                    selectedRole === r.id
                      ? 'bg-purple-600/20 border border-purple-500/40 text-white'
                      : 'bg-slate-700/30 border border-slate-600/30 text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  <span className="text-lg">{r.avatar}</span>
                  <span>{t(r.name)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Start Call Button */}
          <button
            onClick={onStartCall}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-lg shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3"
          >
            <span className="text-2xl">📞</span>
            <span>{t('phone.setup.startCall')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
