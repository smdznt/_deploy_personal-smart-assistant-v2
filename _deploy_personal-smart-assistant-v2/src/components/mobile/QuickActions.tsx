import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface QuickActionsProps {
  className?: string;
}

interface ActionItem {
  icon: string;
  labelKey: string;
  path: string;
  gradient: string;
}

const actions: ActionItem[] = [
  {
    icon: '💬',
    labelKey: 'quickActions.newChat',
    path: '/chat',
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    icon: '📞',
    labelKey: 'quickActions.call',
    path: '/phone',
    gradient: 'from-green-500 to-emerald-600',
  },
  {
    icon: '📷',
    labelKey: 'quickActions.camera',
    path: '/camera',
    gradient: 'from-pink-500 to-rose-600',
  },
  {
    icon: '🎤',
    labelKey: 'quickActions.voice',
    path: '/voice',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: '📋',
    labelKey: 'quickActions.clipboard',
    path: '/integrations',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    icon: '🔍',
    labelKey: 'quickActions.search',
    path: '/',
    gradient: 'from-cyan-500 to-teal-600',
  },
];

/**
 * 快捷操作面板
 * 用于首页快捷入口
 */
export default function QuickActions({ className = '' }: QuickActionsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={className}>
      <h3 className="text-sm font-semibold text-slate-500 mb-3">{t('quickActions.title')}</h3>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {actions.map((action) => (
          <button
            key={action.path + action.labelKey}
            onClick={() => navigate(action.path)}
            className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all active:scale-95 shadow-sm hover:shadow-md"
          >
            <span className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center text-xl shadow-md`}>
              {action.icon}
            </span>
            <span className="text-xs font-medium text-slate-600">{t(action.labelKey)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
