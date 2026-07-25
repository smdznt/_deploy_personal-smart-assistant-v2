import { useTranslation } from 'react-i18next';

export default function WorkAssistant() {
  const { t } = useTranslation();

  const modules = [
    {
      titleKey: 'work.document.title',
      icon: '📝',
      color: 'from-blue-400 to-indigo-500',
      descKey: 'work.document.aiWriting',
    },
    {
      titleKey: 'work.data.title',
      icon: '📊',
      color: 'from-emerald-400 to-cyan-500',
      descKey: 'work.data.insights',
    },
    {
      titleKey: 'work.brainstorm.title',
      icon: '💡',
      color: 'from-amber-400 to-orange-500',
      descKey: 'work.brainstorm.aiSuggest',
    },
    {
      titleKey: 'work.project.title',
      icon: '📋',
      color: 'from-violet-400 to-purple-500',
      descKey: 'work.project.kanban',
    },
    {
      titleKey: 'work.knowledge.title',
      icon: '🔍',
      color: 'from-teal-400 to-emerald-500',
      descKey: 'work.knowledge.searchPlaceholder',
    },
    {
      titleKey: 'work.email_assistant.title',
      icon: '✉️',
      color: 'from-rose-400 to-pink-500',
      descKey: 'work.email_assistant.aiPolish',
    },
    {
      titleKey: 'work.meeting.title',
      icon: '🎙️',
      color: 'from-sky-400 to-blue-500',
      descKey: 'work.meeting.aiSummary',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('work.title')}</h1>
        <p className="text-slate-500">{t('work.subtitle')}</p>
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
    </div>
  );
}
