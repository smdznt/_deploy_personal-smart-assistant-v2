import { useTranslation } from 'react-i18next';
import type { ClipboardDetection, ClipboardAction } from '../../hooks/useClipboardMonitor';

interface ClipboardSmartActionProps {
  detection: ClipboardDetection | null;
  isVisible: boolean;
  onAction: (action: ClipboardAction) => void;
  onClose: () => void;
}

/** 内容类型图标映射 */
const typeIcons: Record<string, string> = {
  url: '🔗',
  phone: '📞',
  address: '📍',
  tracking: '📦',
  currency: '💱',
  foreignText: '🌐',
  code: '💻',
  email: '📧',
  text: '📝',
};

/** 内容类型名称映射 */
const typeLabels: Record<string, string> = {
  url: 'URL',
  phone: 'Phone',
  address: 'Address',
  tracking: 'Tracking',
  currency: 'Currency',
  foreignText: 'Foreign Text',
  code: 'Code',
  email: 'Email',
  text: 'Text',
};

/**
 * 剪贴板智能操作浮动组件
 * 检测剪贴板变化后，底部弹出浮动操作条
 */
export default function ClipboardSmartAction({ detection, isVisible, onAction, onClose }: ClipboardSmartActionProps) {
  const { t } = useTranslation();

  if (!detection || !isVisible) return null;

  const contentPreview = detection.content.length > 40
    ? detection.content.substring(0, 40) + '...'
    : detection.content;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 animate-slide-up-sm pb-[env(safe-area-inset-bottom)]">
      <div className="mx-4 mb-4 rounded-2xl bg-slate-900/95 backdrop-blur-xl shadow-2xl border border-slate-700/50 overflow-hidden">
        {/* 顶部：检测到的内容 */}
        <div className="px-4 pt-3 pb-2 flex items-center gap-3">
          <span className="text-xl">{typeIcons[detection.contentType] || '📝'}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-400 font-medium">
              {t('clipboard.detected')} · {typeLabels[detection.contentType]}
            </p>
            <p className="text-sm text-white truncate mt-0.5">{contentPreview}</p>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 hover:bg-slate-600 hover:text-white transition-colors"
            aria-label={t('common.buttons.close')}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 底部：操作按钮 */}
        <div className="px-4 pb-3 flex gap-2">
          {detection.actions.map((action, index) => (
            <button
              key={`${action.type}-${index}`}
              onClick={() => onAction(action)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors active:scale-95"
            >
              <span>{action.icon}</span>
              <span>{t(action.label)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
