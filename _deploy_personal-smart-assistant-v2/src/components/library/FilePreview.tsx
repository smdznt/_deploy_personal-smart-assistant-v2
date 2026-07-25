/**
 * 文件预览组件
 * 支持图片、视频、音频、文档、文字预览
 */

import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileItem, getFileContent } from '../../services/libraryStorage';

interface FilePreviewProps {
  file: FileItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function FilePreview({ file, isOpen, onClose }: FilePreviewProps) {
  const { t } = useTranslation();
  const [content, setContent] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState(1);

  useEffect(() => {
    if (file?.contentUrl) {
      getFileContent(file.contentUrl).then(result => {
        if (typeof result === 'string') {
          setContent(result);
        }
      });
    } else {
      setContent(null);
    }
    setImageZoom(1);
  }, [file]);

  if (!isOpen || !file) return null;

  const renderPreview = () => {
    switch (file.type) {
      case 'image':
        return (
          <div className="flex items-center justify-center p-4 overflow-auto max-h-[60vh]">
            {content ? (
              <img
                src={content}
                alt={file.name}
                className="max-w-full rounded-lg shadow-md transition-transform"
                style={{ transform: `scale(${imageZoom})` }}
              />
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <span className="text-6xl mb-2">📷</span>
                <span className="text-sm">{file.name}</span>
              </div>
            )}
          </div>
        );

      case 'video':
        return (
          <div className="flex items-center justify-center p-4">
            {content ? (
              <video
                src={content}
                controls
                className="max-w-full rounded-lg shadow-md max-h-[50vh]"
              >
                {t('common.labels.videoNotSupported')}
              </video>
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <span className="text-6xl mb-2">🎬</span>
                <span className="text-sm">{file.name}</span>
              </div>
            )}
          </div>
        );

      case 'audio':
        return (
          <div className="flex flex-col items-center p-8">
            <span className="text-6xl mb-6">🎵</span>
            <p className="text-lg font-medium text-slate-700 mb-4">{file.name}</p>
            {content ? (
              <audio src={content} controls className="w-full max-w-md">
                {t('common.labels.audioNotSupported')}
              </audio>
            ) : (
              <p className="text-sm text-slate-400">{file.name}</p>
            )}
          </div>
        );

      case 'text':
        return (
          <div className="p-4 overflow-auto max-h-[60vh]">
            <div className="bg-slate-50 rounded-lg p-4 whitespace-pre-wrap text-sm text-slate-700 font-mono">
              {file.textContent || content || t('smartLibrary.file.noSummary')}
            </div>
          </div>
        );

      case 'document':
        return (
          <div className="flex flex-col items-center p-8">
            <span className="text-6xl mb-4">📄</span>
            <p className="text-lg font-medium text-slate-700 mb-2">{file.name}</p>
            <p className="text-sm text-slate-500">{file.mimeType}</p>
            <div className="mt-4 px-4 py-2 bg-blue-50 rounded-lg text-sm text-blue-700">
              {t('smartLibrary.file.preview')}
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center p-8">
            <span className="text-6xl mb-4">📎</span>
            <p className="text-lg font-medium text-slate-700">{file.name}</p>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <span className="text-xl">
              {file.type === 'image' ? '📷' : file.type === 'video' ? '🎬' : file.type === 'audio' ? '🎵' : file.type === 'text' ? '📝' : '📄'}
            </span>
            <h2 className="text-lg font-semibold text-slate-800 truncate max-w-md">{file.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            {/* Image zoom controls */}
            {file.type === 'image' && (
              <>
                <button
                  onClick={() => setImageZoom(prev => Math.max(0.5, prev - 0.25))}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  −
                </button>
                <span className="text-xs text-slate-500 w-12 text-center">{Math.round(imageZoom * 100)}%</span>
                <button
                  onClick={() => setImageZoom(prev => Math.min(3, prev + 0.25))}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600"
                >
                  +
                </button>
              </>
            )}
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500">
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {renderPreview()}
        </div>
      </div>
    </div>
  );
}
