import { useTranslation } from 'react-i18next';

export default function LearningAssistant() {
  const { t } = useTranslation();

  const modules = [
    {
      titleKey: 'study.qa.title',
      icon: '❓',
      color: 'from-blue-400 to-cyan-500',
      descKey: 'study.qa.askPlaceholder',
    },
    {
      titleKey: 'study.reading.title',
      icon: '📖',
      color: 'from-emerald-400 to-teal-500',
      descKey: 'study.reading.generateQuestions',
    },
    {
      titleKey: 'study.writing.title',
      icon: '✍️',
      color: 'from-violet-400 to-purple-500',
      descKey: 'study.writing.polish',
    },
    {
      titleKey: 'study.flashcard.title',
      icon: '🗂️',
      color: 'from-amber-400 to-orange-500',
      descKey: 'study.flashcard.spacedRepetition',
    },
    {
      titleKey: 'study.goals.title',
      icon: '🎯',
      color: 'from-rose-400 to-pink-500',
      descKey: 'study.goals.completionRate',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('study.title')}</h1>
        <p className="text-slate-500">{t('study.subtitle')}</p>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((module, index) => (
          <div
            key={index}
            className="module-card animate-fade-in"
            style={{ animationDelay: `${index * 0.08}s` }}
          >
            <div className={`module-icon bg-gradient-to-br ${module.color} text-white`}>
              {module.icon}
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">
              {t(module.titleKey)}
            </h3>
            <p className="text-sm text-slate-500">{t(module.descKey)}</p>
          </div>
        ))}
      </div>

      {/* Motivational Quote */}
      <div className="mt-10 card p-6 text-center bg-gradient-to-r from-blue-50 to-purple-50 border-blue-100">
        <p className="text-slate-600 italic">
          "{t('study.goals.motivationalQuotes.0')}"
        </p>
      </div>
    </div>
  );
}
