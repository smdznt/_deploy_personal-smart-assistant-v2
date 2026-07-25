import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams, useNavigate } from 'react-router-dom';

interface ShareContent {
  title?: string;
  text?: string;
  url?: string;
  files?: File[];
  type: 'text' | 'url' | 'image' | 'file';
}

interface ProcessingSuggestion {
  icon: string;
  labelKey: string;
  action: string;
}

/**
 * 分享接收处理页面
 * 处理来自其他 App 的分享内容（PWA share_target）
 */
export default function ShareReceiver() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [content, setContent] = useState<ShareContent | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);
  const [suggestions, setSuggestions] = useState<ProcessingSuggestion[]>([]);

  // 分析分享内容类型
  const analyzeContent = useCallback((sharedContent: ShareContent): ProcessingSuggestion[] => {
    const result: ProcessingSuggestion[] = [];

    switch (sharedContent.type) {
      case 'url':
        result.push(
          { icon: '🔗', labelKey: 'share.actions.openLink', action: 'open' },
          { icon: '📝', labelKey: 'share.actions.summarize', action: 'summarize' },
          { icon: '🔖', labelKey: 'share.actions.bookmark', action: 'bookmark' },
          { icon: '💬', labelKey: 'share.actions.chatAbout', action: 'chat' }
        );
        break;

      case 'text':
        result.push(
          { icon: '📝', labelKey: 'share.actions.summarize', action: 'summarize' },
          { icon: '🌐', labelKey: 'share.actions.translate', action: 'translate' },
          { icon: '📁', labelKey: 'share.actions.saveToLibrary', action: 'save' },
          { icon: '💬', labelKey: 'share.actions.chatAbout', action: 'chat' }
        );
        break;

      case 'image':
        result.push(
          { icon: '🔍', labelKey: 'share.actions.summarize', action: 'recognize' },
          { icon: '📁', labelKey: 'share.actions.saveToLibrary', action: 'save' },
          { icon: '💬', labelKey: 'share.actions.chatAbout', action: 'chat' }
        );
        break;

      case 'file':
        result.push(
          { icon: '📁', labelKey: 'share.actions.saveToLibrary', action: 'save' },
          { icon: '📝', labelKey: 'share.actions.summarize', action: 'summarize' },
          { icon: '💬', labelKey: 'share.actions.chatAbout', action: 'chat' }
        );
        break;
    }

    return result;
  }, []);

  // 处理分享内容
  useEffect(() => {
    const processShareData = async () => {
      let sharedContent: ShareContent | null = null;

      // 从 URL 参数获取（GET method）
      const title = searchParams.get('title');
      const text = searchParams.get('text');
      const url = searchParams.get('url');

      if (title || text || url) {
        const contentType: ShareContent['type'] = url && !text ? 'url' : 'text';
        sharedContent = { title, text, url, type: contentType };
      }

      // 如果没有 URL 参数，检查 FormData（POST method, multipart/form-data）
      if (!sharedContent) {
        try {
          const formData = new URLSearchParams(window.location.search);
          const formTitle = formData.get('title');
          const formText = formData.get('text');
          const formUrl = formData.get('url');

          if (formTitle || formText || formUrl) {
            const contentType: ShareContent['type'] = formUrl ? 'url' : 'text';
            sharedContent = { title: formTitle || undefined, text: formText || undefined, url: formUrl || undefined, type: contentType };
          }
        } catch {
          // ignore
        }
      }

      // 降级：检查 URL hash 或 query 中是否有 data 参数
      if (!sharedContent) {
        const data = searchParams.get('data');
        if (data) {
          try {
            const decoded = decodeURIComponent(data);
            const isUrl = /^https?:\/\//i.test(decoded);
            sharedContent = {
              text: decoded,
              type: isUrl ? 'url' : 'text',
            };
          } catch {
            // ignore
          }
        }
      }

      if (sharedContent) {
        setContent(sharedContent);
        setIsProcessing(true);

        // 模拟 AI 分析
        setTimeout(() => {
          const result = analyzeContent(sharedContent!);
          setSuggestions(result);
          setIsProcessing(false);
        }, 800);
      } else {
        setIsProcessing(false);
      }
    };

    processShareData();
  }, [searchParams, analyzeContent]);

  // 处理用户操作
  const handleAction = useCallback((action: string) => {
    if (!content) return;

    const textContent = content.text || content.url || content.title || '';

    switch (action) {
      case 'open':
        if (content.url) {
          window.open(content.url, '_blank');
        }
        break;
      case 'summarize':
        navigate(`/chat?q=${encodeURIComponent(t('share.actions.summarize') + ': ' + textContent)}`);
        break;
      case 'translate':
        navigate(`/chat?mode=translate&text=${encodeURIComponent(textContent)}`);
        break;
      case 'save':
        navigate('/library/smart?action=save&text=' + encodeURIComponent(textContent));
        break;
      case 'bookmark':
        navigate('/library/smart?action=bookmark&url=' + encodeURIComponent(content.url || ''));
        break;
      case 'chat':
        navigate(`/chat?q=${encodeURIComponent(textContent)}`);
        break;
      case 'recognize':
        navigate(`/chat?mode=recognize&text=${encodeURIComponent(textContent)}`);
        break;
      default:
        navigate(`/chat?q=${encodeURIComponent(textContent)}`);
    }
  }, [content, navigate, t]);

  // 无内容时的空状态
  if (!content && !isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-6">
        <span className="text-6xl mb-4">📤</span>
        <h2 className="text-lg font-semibold text-slate-700 mb-2">{t('share.title')}</h2>
        <p className="text-sm text-slate-500 text-center">
          {t('share.noContent', '从其他应用分享内容到此处')}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 pb-24">
      {/* 页面头部 */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">{t('share.title')}</h1>
      </div>

      {/* 内容卡片 */}
      {content && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
          {content.title && (
            <h3 className="text-base font-semibold text-slate-800 mb-2">{content.title}</h3>
          )}
          {content.url && (
            <a
              href={content.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-indigo-600 hover:text-indigo-700 underline break-all block mb-2"
            >
              {content.url}
            </a>
          )}
          {content.text && (
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {content.text.length > 500 ? content.text.substring(0, 500) + '...' : content.text}
            </p>
          )}

          {/* 内容类型标签 */}
          <div className="mt-3 flex gap-2">
            <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-600 rounded-full">
              {content.type === 'url' ? '🔗 URL' : content.type === 'text' ? '📝 Text' : content.type === 'image' ? '🖼 Image' : '📎 File'}
            </span>
          </div>
        </div>
      )}

      {/* AI 分析状态 */}
      {isProcessing && (
        <div className="flex flex-col items-center py-8">
          <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm text-slate-500">{t('share.processing')}</p>
        </div>
      )}

      {/* 操作建议 */}
      {!isProcessing && suggestions.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 mb-3">{t('share.suggestedActions', 'AI 建议')}</h3>
          <div className="grid grid-cols-2 gap-3">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.action}
                onClick={() => handleAction(suggestion.action)}
                className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all active:scale-95 shadow-sm"
              >
                <span className="text-2xl">{suggestion.icon}</span>
                <span className="text-sm font-medium text-slate-700">{t(suggestion.labelKey)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
