import { useTranslation } from 'react-i18next';

export default function Profile() {
  const { t } = useTranslation();

  const stats = [
    { label: t('profile.statistics.totalChats'), value: '128', icon: '💬' },
    { label: t('profile.statistics.totalFiles'), value: '56', icon: '📁' },
    { label: t('profile.statistics.totalTasks'), value: '34', icon: '✅' },
    { label: t('profile.statistics.daysActive'), value: '45', icon: '📅' },
  ];

  const achievementCategories = [
    { key: 'profile.achievements.badgeCategories.usage', icon: '⭐', progress: 75 },
    { key: 'profile.achievements.badgeCategories.learning', icon: '📚', progress: 60 },
    { key: 'profile.achievements.badgeCategories.language', icon: '🌍', progress: 45 },
    { key: 'profile.achievements.badgeCategories.social', icon: '🤝', progress: 30 },
    { key: 'profile.achievements.badgeCategories.special', icon: '🏆', progress: 15 },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
            U
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{t('profile.title')}</h1>
            <p className="text-slate-500">{t('profile.subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="card p-5 text-center animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
            <span className="text-2xl block mb-2">{stat.icon}</span>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Growth Curve */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{t('profile.growth.title')}</h3>
        <div className="h-48 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl flex items-center justify-center">
          <div className="text-center">
            <span className="text-4xl block mb-2">📈</span>
            <p className="text-sm text-slate-500">{t('profile.growth.learningTrend')}</p>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{t('profile.achievements.title')}</h3>
        <div className="space-y-4">
          {achievementCategories.map((cat, index) => (
            <div key={index} className="flex items-center gap-4">
              <span className="text-xl">{cat.icon}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700">{t(cat.key)}</span>
                  <span className="text-xs text-slate-400">{cat.progress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${cat.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
