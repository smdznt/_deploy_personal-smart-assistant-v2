import { useTranslation } from 'react-i18next';

export default function LifeAssistant() {
  const { t } = useTranslation();

  const modules = [
    {
      titleKey: 'life.food.title',
      icon: '🍜',
      color: 'from-orange-400 to-red-500',
      description: t('life.food.recommend'),
    },
    {
      titleKey: 'life.health.title',
      icon: '❤️',
      color: 'from-pink-400 to-rose-500',
      description: t('life.health.healthTips'),
    },
    {
      titleKey: 'life.schedule.title',
      icon: '📅',
      color: 'from-blue-400 to-indigo-500',
      description: t('life.schedule.today'),
    },
    {
      titleKey: 'life.finance.title',
      icon: '💰',
      color: 'from-emerald-400 to-teal-500',
      description: t('life.finance.statistics'),
    },
    {
      titleKey: 'life.weather.title',
      icon: '🌤️',
      color: 'from-cyan-400 to-blue-500',
      description: t('life.weather.todayForecast'),
    },
    {
      titleKey: 'life.shopping.title',
      icon: '🛒',
      color: 'from-violet-400 to-purple-500',
      description: t('life.shopping.total'),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('life.title')}</h1>
        <p className="text-slate-500">{t('life.subtitle')}</p>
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
            <p className="text-sm text-slate-500">{module.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
