/**
 * 文件上传组件
 * 支持拖拽上传、多文件上传、粘贴文字
 */

import { useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ClassificationResult } from '../../services/aiClassifier';
import { UploadProgress } from '../../hooks/useLibrary';

interface FileUploadProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadFiles: (files: File[]) => Promise<Array<{ fileId: string; result: ClassificationResult }> | void>;
  onUploadText: (name: string, content: string) => Promise<{ fileId: string; result: ClassificationResult }>;
  uploadProgressList: UploadProgress[];
  isUploading: boolean;
}

export default function FileUpload({ isOpen, onClose, onUploadFiles, onUploadText, uploadProgressList, isUploading }: FileUploadProps) {
  const { t } = useTranslation();
  const [isDragOver, setIsDragOver] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textName, setTextName] = useState('');
  const [textContent, setTextContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onUploadFiles(files);
    }
  }, [onUploadFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onUploadFiles(files);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onUploadFiles]);

  const handlePasteText = useCallback(async () => {
    if (!textContent.trim()) return;
    await onUploadText(textName || '未命名文字资料', textContent);
    setTextName('');
    setTextContent('');
    setShowTextInput(false);
  }, [textName, textContent, onUploadText]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">{t('smartLibrary.upload.title')}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500">
            ✕
          </button>
        </div>

        <div className="p-6">
          {/* Drop Zone */}
          {!showTextInput && (
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                isDragOver
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <span className="text-5xl block mb-4">📤</span>
              <p className="text-slate-600 font-medium mb-2">{t('smartLibrary.upload.dragDrop')}</p>
              <p className="text-sm text-slate-400 mb-4">{t('smartLibrary.upload.supportedFormats')}</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
              >
                {t('common.buttons.upload')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.jpg,.jpeg,.png,.gif,.webp,.svg,.mp4,.webm,.mov,.mp3,.wav,.m4a,.ogg"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          )}

          {/* Text Input */}
          {showTextInput && (
            <div className="space-y-3">
              <input
                type="text"
                value={textName}
                onChange={(e) => setTextName(e.target.value)}
                placeholder={t('common.labels.name')}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder={t('smartLibrary.upload.pasteText')}
                rows={8}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handlePasteText}
                  disabled={!textContent.trim()}
                  className="flex-1 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {t('common.buttons.save')}
                </button>
                <button
                  onClick={() => setShowTextInput(false)}
                  className="px-4 py-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm text-slate-600"
                >
                  {t('common.buttons.cancel')}
                </button>
              </div>
            </div>
          )}

          {/* Toggle text input */}
          {!showTextInput && (
            <button
              onClick={() => setShowTextInput(true)}
              className="mt-4 w-full py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
            >
              📝 {t('smartLibrary.upload.pasteText')}
            </button>
          )}

          {/* Upload Progress */}
          {uploadProgressList.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="text-sm font-medium text-slate-700">
                {isUploading ? t('smartLibrary.upload.uploading') : t('smartLibrary.upload.classifying')}
              </h4>
              {uploadProgressList.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-slate-50 rounded-lg p-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 truncate">{item.fileName}</p>
                    <div className="mt-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          item.status === 'error' ? 'bg-red-500' :
                          item.status === 'complete' ? 'bg-green-500' :
                          item.status === 'classifying' ? 'bg-purple-500 animate-pulse' :
                          'bg-blue-500'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap ${
                    item.status === 'error' ? 'text-red-600' :
                    item.status === 'complete' ? 'text-green-600' :
                    item.status === 'classifying' ? 'text-purple-600' :
                    'text-blue-600'
                  }`}>
                    {item.status === 'error' ? t('smartLibrary.upload.failed') :
                     item.status === 'complete' ? t('smartLibrary.upload.complete') :
                     item.status === 'classifying' ? '🤖 ' + t('smartLibrary.upload.classifying') :
                     `${item.progress}%`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
