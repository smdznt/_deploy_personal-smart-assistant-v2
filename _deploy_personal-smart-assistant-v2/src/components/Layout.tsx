import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import Sidebar from './Sidebar';
import LanguageSwitcher from './LanguageSwitcher';
import PWAInstallPrompt from './pwa/PWAInstallPrompt';
import VoiceAssistant from './mobile/VoiceAssistant';
import { useTranslation } from 'react-i18next';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import { useDeepLink } from '../services/deepLink';
import { restoreScheduledNotifications } from '../services/notificationService';

export default function Layout() {
  const { t } = useTranslation();
  const { deviceType, networkStatus } = useDeviceDetection();
  useDeepLink();

  const isMobile = deviceType === 'mobile';

  // 注册 Service Worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.log('SW registration failed:', err);
      });
    }

    // 恢复调度通知
    restoreScheduledNotifications();
  }, []);

  // 更新 meta theme-color
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', '#6366f1');
    }
  }, []);

  return (
    <div className={`app-container ${isMobile ? 'mobile-layout' : 'desktop-layout'}`}>
      {/* 侧边栏 / 底部 Tab */}
      <Sidebar />

      {/* 主内容区 */}
      <div className={`main-wrapper ${isMobile ? 'pb-20' : ''}`}>
        {/* 顶部栏 */}
        <header className="topbar sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-slate-100 px-4 md:px-6 py-3 safe-top">
          <div className="flex items-center gap-4">
            {/* 手机端：离线状态指示 */}
            {isMobile && networkStatus === 'offline' && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-medium rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                {t('device.offline')}
              </span>
            )}

            <h2 className="text-lg font-semibold text-slate-800">{t('home.title')}</h2>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <button className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium hover:shadow-md transition-shadow">
              U
            </button>
          </div>
        </header>

        {/* 主内容 */}
        <main className="content-area animate-fade-in">
          <Outlet />
        </main>
      </div>

      {/* PWA 安装引导 */}
      <PWAInstallPrompt />

      {/* 手机端悬浮语音助手 */}
      {isMobile && <VoiceAssistant />}
    </div>
  );
}
