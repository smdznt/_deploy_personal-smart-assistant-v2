/**
 * 智能摘要组件
 * AI 为文件生成摘要，支持图片描述、文档摘要等
 */

import { useTranslation } from 'react-i18next';
import { FileItem } from '../../services/libraryStorage';

interface SmartSummaryProps {
  file: FileItem | null;
}

export default function SmartSummary({ file }: SmartSummaryProps) {
  const { t } = useTranslation();

  if (!file) return null;

  const hasSummary = file.aiSummary && file.aiSummary.length > 0;

  const getSummaryIcon = () => {
    switch (file.type) {
      case 'image': return '🖼️';
      case 'video': return '🎞️';
      case 'audio': return '🎙️';
      case 'text': return '📝';
      case 'document': return '📋';
      default: return '✨';
    }
  };

  const getSummaryLabel = () => {
    switch (file.type) {
      case 'image': return '图片描述';
      case 'video': return '视频摘要';
      case 'audio': return '音频转写';
      case 'text': return '内容摘要';
      case 'document': return '文档摘要';
      default: return t('smartLibrary.file.summary');
    }
  };

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
        <span>✨</span> {t('smartLibrary.file.summary')}
      </h4>

      {hasSummary ? (
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-3 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm">{getSummaryIcon()}</span>
            <span className="text-xs font-medium text-blue-700">{getSummaryLabel()}</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{file.aiSummary}</p>
        </div>
      ) : (
        <div className="bg-slate-50 rounded-lg p-4 text-center border border-slate-200">
          <span className="text-2xl block mb-2">🤖</span>
          <p className="text-sm text-slate-400">{t('smartLibrary.file.noSummary')}</p>
          <p className="text-xs text-slate-300 mt-1">
            {t('smartLibrary.classify.start')} {t('smartLibrary.classify.title')}
          </p>
        </div>
      )}

      {/* Text content preview for text files */}
      {file.type === 'text' && file.textContent && (
        <div className="mt-3">
          <h5 className="text-xs font-medium text-slate-500 mb-1">{t('common.labels.content')}</h5>
          <div className="bg-slate-50 rounded-lg p-3 max-h-48 overflow-y-auto">
            <p className="text-sm text-slate-600 whitespace-pre-wrap font-mono leading-relaxed">
              {file.textContent.substring(0, 500)}
              {file.textContent.length > 500 && '...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
