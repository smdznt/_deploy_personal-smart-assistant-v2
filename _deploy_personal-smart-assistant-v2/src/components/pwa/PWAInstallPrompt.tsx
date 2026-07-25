import { useTranslation } from 'react-i18next';
import { useInstallPWA } from '../../hooks/useInstallPWA';

/**
 * PWA 安装引导组件
 * 底部滑出安装提示条，非侵入式
 */
export default function PWAInstallPrompt() {
  const { t } = useTranslation();
  const { isInstallable, isInstalled, showPrompt, handleInstall, dismissPrompt, isIOS, isIOSSafari } = useInstallPWA();

  if (isInstalled || !showPrompt || !isInstallable) {
    return null;
  }

  // iOS Safari 特殊提示
  if (isIOSSafari) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-50 animate-slide-up pb-[env(safe-area-inset-bottom)]">
        <div className="mx-4 mb-4 rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border border-slate-200/50 overflow-hidden">
          <div className="p-5">
            <div className="flex items-start gap-4">
              {/* App 图标 */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl flex-shrink-0 shadow-lg">
                ✨
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-slate-800 mb-1">
                  {t('pwa.install.title')}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {t('pwa.install.iosInstructions')}
                </p>
              </div>

              {/* 关闭按钮 */}
              <button
                onClick={dismissPrompt}
                className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors flex-shrink-0"
                aria-label={t('common.buttons.close')}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* iOS 分享图标提示 */}
            <div className="mt-4 flex items-center gap-2 text-sm text-indigo-600">
              <span className="text-lg">
                <svg className="w-5 h-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </span>
              <span>↑ {t('pwa.install.subtitle')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 通用安装提示
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 animate-slide-up pb-[env(safe-area-inset-bottom)]">
      <div className="mx-4 mb-4 rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border border-slate-200/50 overflow-hidden">
        <div className="p-4">
          <div className="flex items-center gap-4">
            {/* App 图标 */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl flex-shrink-0 shadow-lg">
              ✨
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-slate-800">
                {t('pwa.install.title')}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {t('pwa.install.subtitle')}
              </p>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={dismissPrompt}
                className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors rounded-lg hover:bg-slate-100"
              >
                {t('pwa.install.dismiss')}
              </button>
              <button
                onClick={handleInstall}
                className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg hover:from-indigo-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all active:scale-95"
              >
                {t('pwa.install.button')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
