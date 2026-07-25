/**
 * AI 自动分类组件
 * 显示分类过程、结果预览、确认分类
 */

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FileItem, Directory, getAllDirectories } from '../../services/libraryStorage';
import { ClassificationResult, ClassificationProgress } from '../../services/aiClassifier';

interface AutoClassifierProps {
  pendingClassifications: Map<string, ClassificationResult>;
  directories: Directory[];
  files: FileItem[];
  onConfirm: (fileId: string, directoryId?: string, tags?: string[]) => void;
  onDismiss: (fileId: string) => void;
  onSmartOrganize: () => void;
  classificationProgress: ClassificationProgress | null;
  isUploading: boolean;
}

export default function AutoClassifier({
  pendingClassifications,
  directories,
  files,
  onConfirm,
  onDismiss,
  onSmartOrganize,
  classificationProgress,
  isUploading,
}: AutoClassifierProps) {
  const { t } = useTranslation();
  const [selectedDirOverrides, setSelectedDirOverrides] = useState<Record<string, string>>({});
  const [selectedTagOverrides, setSelectedTagOverrides] = useState<Record<string, string[]>>({});
  const [showDirectoryPicker, setShowDirectoryPicker] = useState<string | null>(null);

  const pendingEntries = Array.from(pendingClassifications.entries());

  const handleConfirm = useCallback((fileId: string) => {
    const dirOverride = selectedDirOverrides[fileId];
    const tagOverride = selectedTagOverrides[fileId];
    onConfirm(fileId, dirOverride, tagOverride);
  }, [onConfirm, selectedDirOverrides, selectedTagOverrides]);

  const handleOverrideDir = useCallback((fileId: string, dirId: string) => {
    setSelectedDirOverrides(prev => ({ ...prev, [fileId]: dirId }));
    setShowDirectoryPicker(null);
  }, []);

  const getDirectoryName = (id: string): string => {
    const dir = directories.find(d => d.id === id);
    return dir?.name || id;
  };

  const getDirectoryIcon = (id: string): string => {
    const dir = directories.find(d => d.id === id);
    return dir?.icon || '📁';
  };

  const getFileById = (id: string): FileItem | undefined => {
    return files.find(f => f.id === id);
  };

  if (pendingEntries.length === 0 && !classificationProgress) return null;

  return (
    <div className="space-y-4">
      {/* Smart Organize Progress */}
      {classificationProgress && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-200">
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg ${
              classificationProgress.stage === 'complete' ? 'bg-green-100' : 'bg-purple-100 animate-pulse'
            }`}>
              {classificationProgress.stage === 'complete' ? '✅' : '🤖'}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-700">
                {classificationProgress.stage === 'analyzing' && t('smartLibrary.classify.analyzing')}
                {classificationProgress.stage === 'matching' && t('smartLibrary.classify.matching')}
                {classificationProgress.stage === 'complete' && t('smartLibrary.classify.complete')}
              </p>
              {classificationProgress.currentFile && (
                <p className="text-xs text-slate-500 truncate">{classificationProgress.currentFile}</p>
              )}
            </div>
            <span className="text-sm font-medium text-purple-600">
              {classificationProgress.classified}/{classificationProgress.total}
            </span>
          </div>
          <div className="h-2 bg-white/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${classificationProgress.total > 0 ? (classificationProgress.progress / classificationProgress.total) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Pending Classifications */}
      {pendingEntries.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
            <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <span>🤖</span> {t('smartLibrary.classify.autoClassify')}
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                {pendingEntries.length}
              </span>
            </h4>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingEntries.map(([fileId, result]) => {
              const file = getFileById(fileId);
              const finalDirId = selectedDirOverrides[fileId] || result.suggestedDirectoryId;

              return (
                <div key={fileId} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    {/* File icon */}
                    <span className="text-xl mt-0.5">
                      {file?.type === 'image' ? '📷' : file?.type === 'video' ? '🎬' : file?.type === 'audio' ? '🎵' : file?.type === 'text' ? '📝' : '📄'}
                    </span>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{file?.name || fileId}</p>

                      {/* Suggested directory */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-slate-500">→</span>
                        <button
                          onClick={() => setShowDirectoryPicker(showDirectoryPicker === fileId ? null : fileId)}
                          className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs hover:bg-blue-100 transition-colors"
                        >
                          <span>{getDirectoryIcon(finalDirId)}</span>
                          <span>{getDirectoryName(finalDirId)}</span>
                          <span className="text-blue-400 ml-1">▾</span>
                        </button>

                        {/* Confidence */}
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          result.confidence >= 0.8 ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {Math.round(result.confidence * 100)}%
                        </span>
                      </div>

                      {/* Directory picker dropdown */}
                      {showDirectoryPicker === fileId && (
                        <div className="mt-2 bg-white border border-slate-200 rounded-lg shadow-lg p-2 max-h-48 overflow-y-auto">
                          {directories.map(dir => (
                            <button
                              key={dir.id}
                              onClick={() => handleOverrideDir(fileId, dir.id)}
                              className={`w-full px-2 py-1.5 text-left text-xs rounded flex items-center gap-2 hover:bg-blue-50 ${
                                finalDirId === dir.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
                              }`}
                            >
                              <span>{dir.icon || '📁'}</span>
                              <span>{dir.name}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Suggested tags */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {result.suggestedTags.map(tag => (
                          <span key={tag} className="text-xs bg-slate-100 text-slate-600 rounded-full px-2 py-0.5">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Summary */}
                      {result.summary && (
                        <p className="text-xs text-slate-500 mt-2 line-clamp-2">{result.summary}</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleConfirm(fileId)}
                        className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-medium hover:bg-green-600 transition-colors"
                      >
                        ✓ {t('smartLibrary.classify.confirmClassification')}
                      </button>
                      <button
                        onClick={() => onDismiss(fileId)}
                        className="px-2 py-1.5 text-slate-400 hover:text-red-500 rounded-lg text-xs transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
