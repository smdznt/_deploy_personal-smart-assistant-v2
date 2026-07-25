import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

type IntegrationStatus = 'available' | 'needs-permission' | 'unavailable' | 'connected';
type IntegrationCategory = 'system' | 'third-party';

interface Integration {
  id: string;
  name: string;
  icon: string;
  description: string;
  status: IntegrationStatus;
  category: IntegrationCategory;
}

const integrations: Integration[] = [
  {
    id: 'clipboard',
    name: 'clipboard.title',
    icon: '📋',
    description: 'clipboard.desc',
    status: 'available',
    category: 'system',
  },
  {
    id: 'camera',
    name: 'camera.title',
    icon: '📷',
    description: 'camera.desc',
    status: 'available',
    category: 'system',
  },
  {
    id: 'share',
    name: 'share.title',
    icon: '📤',
    description: 'share.desc',
    status: 'available',
    category: 'system',
  },
  {
    id: 'notifications',
    name: 'notifications.title',
    icon: '🔔',
    description: 'notifications.desc',
    status: 'available',
    category: 'system',
  },
  {
    id: 'contacts',
    name: 'contacts.title',
    icon: '👥',
    description: 'contacts.desc',
    status: 'needs-permission',
    category: 'system',
  },
  {
    id: 'calendar',
    name: 'calendar.title',
    icon: '📅',
    description: 'calendar.desc',
    status: 'needs-permission',
    category: 'system',
  },
  {
    id: 'maps',
    name: 'maps.title',
    icon: '🗺️',
    description: 'maps.desc',
    status: 'available',
    category: 'third-party',
  },
  {
    id: 'music',
    name: 'music.title',
    icon: '🎵',
    description: 'music.desc',
    status: 'available',
    category: 'third-party',
  },
  {
    id: 'translate',
    name: 'translate.title',
    icon: '🌐',
    description: 'translate.desc',
    status: 'available',
    category: 'third-party',
  },
  {
    id: 'email',
    name: 'email.title',
    icon: '📧',
    description: 'email.desc',
    status: 'available',
    category: 'third-party',
  },
  {
    id: 'notes',
    name: 'notes.title',
    icon: '📝',
    description: 'notes.desc',
    status: 'available',
    category: 'third-party',
  },
  {
    id: 'health',
    name: 'health.title',
    icon: '❤️',
    description: 'health.desc',
    status: 'needs-permission',
    category: 'third-party',
  },
];

/**
 * 应用联动管理页面
 * 展示可联动的应用列表和状态
 */
export default function AppIntegrations() {
  const { t } = useTranslation();
  const [connections, setConnections] = useState<Record<string, IntegrationStatus>>(() => {
    const initial: Record<string, IntegrationStatus> = {};
    integrations.forEach((item) => {
      initial[item.id] = item.status;
    });
    return initial;
  });
  const [activeTab, setActiveTab] = useState<'all' | IntegrationCategory>('all');

  const handleToggle = useCallback(async (id: string) => {
    const currentStatus = connections[id];

    if (currentStatus === 'connected') {
      // 断开连接
      setConnections((prev) => ({ ...prev, [id]: integrations.find((i) => i.id === id)?.status || 'available' }));
      // 触觉反馈
      if (navigator.vibrate) navigator.vibrate(50);
      return;
    }

    if (currentStatus === 'needs-permission') {
      // 请求权限
      try {
        switch (id) {
          case 'contacts':
            if ('contacts' in navigator) {
              // Contact Picker API（仅 Chromium）
              // @ts-expect-error Contact Picker API
              const contacts = await navigator.contacts.select(['name', 'email', 'tel'], { multiple: true });
              if (contacts && contacts.length > 0) {
                setConnections((prev) => ({ ...prev, [id]: 'connected' }));
              }
            } else {
              alert(t('common.status.permissionDenied'));
            }
            break;

          case 'calendar':
            // 降级方案：使用本地存储模拟
            setConnections((prev) => ({ ...prev, [id]: 'connected' }));
            break;

          case 'notifications':
            if ('Notification' in window) {
              const permission = await Notification.requestPermission();
              if (permission === 'granted') {
                setConnections((prev) => ({ ...prev, [id]: 'connected' }));
              }
            }
            break;

          case 'health':
            // 降级方案
            setConnections((prev) => ({ ...prev, [id]: 'connected' }));
            break;

          default:
            setConnections((prev) => ({ ...prev, [id]: 'connected' }));
        }
      } catch {
        // 权限被拒绝
      }
    } else {
      // 直接连接
      setConnections((prev) => ({ ...prev, [id]: 'connected' }));
    }

    // 触觉反馈
    if (navigator.vibrate) navigator.vibrate([30, 50, 30]);
  }, [connections, t]);

  const filteredIntegrations = activeTab === 'all'
    ? integrations
    : integrations.filter((i) => i.category === activeTab);

  const getStatusBadge = (status: IntegrationStatus) => {
    switch (status) {
      case 'connected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-emerald-700 bg-emerald-100 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {t('integrations.connected')}
          </span>
        );
      case 'needs-permission':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-amber-700 bg-amber-100 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            {t('integrations.needsPermission')}
          </span>
        );
      case 'unavailable':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-slate-500 bg-slate-100 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            —
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-slate-600 bg-slate-100 rounded-full">
            {t('integrations.disconnected')}
          </span>
        );
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* 页面头部 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{t('integrations.title')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('integrations.subtitle')}</p>
      </div>

      {/* 标签切换 */}
      <div className="flex gap-2 mb-6">
        {(['all', 'system', 'third-party'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {tab === 'all' ? t('common.labels.all') : tab === 'system' ? t('integrations.system') : t('integrations.thirdParty')}
          </button>
        ))}
      </div>

      {/* 联动卡片列表 */}
      <div className="grid gap-3">
        {filteredIntegrations.map((item) => {
          const currentStatus = connections[item.id];
          const isConnected = currentStatus === 'connected';

          return (
            <div
              key={item.id}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                isConnected
                  ? 'bg-indigo-50/50 border-indigo-200 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              {/* 图标 */}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${
                isConnected ? 'bg-indigo-100' : 'bg-slate-100'
              }`}>
                {item.icon}
              </div>

              {/* 信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">{t(`integration.${item.id}.name`, item.name)}</h3>
                  {getStatusBadge(currentStatus)}
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{t(`integration.${item.id}.desc`, item.description)}</p>
              </div>

              {/* 开关 */}
              <button
                onClick={() => handleToggle(item.id)}
                className={`relative w-12 h-7 rounded-full transition-all flex-shrink-0 ${
                  isConnected ? 'bg-indigo-500' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-all ${
                    isConnected ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
