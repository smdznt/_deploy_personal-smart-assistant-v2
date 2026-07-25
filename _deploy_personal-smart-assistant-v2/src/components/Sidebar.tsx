import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDeviceDetection } from '../hooks/useDeviceDetection';

interface NavItem {
  path: string;
  labelKey: string;
  icon: string;
}

// 桌面端侧边栏导航
const desktopNavItems: NavItem[] = [
  { path: '/', labelKey: 'nav.home', icon: '🏠' },
  { path: '/life', labelKey: 'nav.life', icon: '🌿' },
  { path: '/work', labelKey: 'nav.work', icon: '💼' },
  { path: '/study', labelKey: 'nav.study', icon: '📚' },
  { path: '/language', labelKey: 'nav.language', icon: '🌍' },
  { path: '/chat/history', labelKey: 'chat.history', icon: '📝' },
  { path: '/library/smart', labelKey: 'smartLibrary.title', icon: '📁' },
  { path: '/integrations', labelKey: 'nav.integrations', icon: '🔗' },
  { path: '/profile', labelKey: 'nav.profile', icon: '👤' },
];

// 手机端底部 Tab
const mobileTabItems: NavItem[] = [
  { path: '/', labelKey: 'nav.home', icon: '🏠' },
  { path: '/chat', labelKey: 'chat.title', icon: '💬' },
  { path: '/phone', labelKey: 'nav.phone', icon: '📞' },
  { path: '/library/smart', labelKey: 'smartLibrary.title', icon: '📁' },
  { path: '/profile', labelKey: 'nav.profile', icon: '👤' },
];

export default function Sidebar() {
  const { t } = useTranslation();
  const { deviceType } = useDeviceDetection();
  const location = useLocation();
  const isMobile = deviceType === 'mobile';

  // 手机端底部 Tab 导航
  if (isMobile) {
    return (
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around px-2 py-1.5">
          {mobileTabItems.map((item) => {
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'text-indigo-600'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <span className={`text-xl transition-transform ${isActive ? 'scale-110' : ''}`}>
                  {item.icon}
                </span>
                <span className="text-[10px] font-medium">{t(item.labelKey)}</span>
                {isActive && (
                  <div className="absolute -bottom-0 w-8 h-0.5 rounded-full bg-indigo-600" />
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    );
  }

  // 桌面端侧边栏
  return (
    <aside className="sidebar fixed start-0 top-0 h-full w-[260px] bg-slate-800 text-white flex flex-col z-20">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
            S
          </div>
          <div>
            <h1 className="text-lg font-bold">Smart Assistant</h1>
            <p className="text-xs text-slate-400">AI Powered</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <ul className="space-y-1">
          {desktopNavItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30'
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                  }`
                }
              >
                <span className="nav-item-icon text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="text-sm font-medium">{t(item.labelKey)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-700/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-sm">
            ✨
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-300 truncate">{t('profile.title')}</p>
            <p className="text-xs text-slate-500">v1.1.0</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
