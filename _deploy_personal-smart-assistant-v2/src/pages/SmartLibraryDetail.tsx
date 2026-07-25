/**
 * 文件详情页
 * 文件预览、AI 摘要、标签、文件信息、操作
 */

import { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FileItem,
  Directory,
  getFileById,
  getAllDirectories,
  updateFile,
  deleteFile as deleteFileService,
  formatFileSize,
  getFileContent,
} from '../services/libraryStorage';
import TagManager from '../components/library/TagManager';
import SmartSummary from '../components/library/SmartSummary';

export default function SmartLibraryDetail() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [file, setFile] = useState<FileItem | null>(null);
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [content, setContent] = useState<string | null>(null);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  useEffect(() => {
    if (id) {
      const f = getFileById(id);
      if (f) {
        setFile(f);
        setRenameValue(f.name);
        // Load content
        if (f.contentUrl) {
          getFileContent(f.contentUrl).then(result => {
            if (typeof result === 'string') setContent(result);
          });
        }
      }
    }
    setDirectories(getAllDirectories());
  }, [id]);

  const handleUpdateTags = useCallback((fileId: string, tags: string[]) => {
    updateFile(fileId, { tags });
    if (id) {
      const updated = getFileById(id);
      if (updated) setFile(updated);
    }
  }, [id]);

  const handleDelete = useCallback(() => {
    if (file && confirm(t('smartLibrary.deleteConfirm', { name: file.name }))) {
      deleteFileService(file.id);
      navigate('/library/smart');
    }
  }, [file, navigate, t]);

  const handleMove = useCallback((dirId: string) => {
    if (file) {
      updateFile(file.id, { directoryId: dirId });
      const updated = getFileById(file.id);
      if (updated) setFile(updated);
      setShowMoveModal(false);
    }
  }, [file]);

  const handleRename = useCallback(() => {
    if (file && renameValue.trim()) {
      updateFile(file.id, { name: renameValue.trim() });
      const updated = getFileById(file.id);
      if (updated) setFile(updated);
    }
    setIsRenaming(false);
  }, [file, renameValue]);

  const handleDownload = useCallback(async () => {
    if (!file) return;
    const data = file.contentUrl ? await getFileContent(file.contentUrl) : null;
    if (data && typeof data === 'string') {
      const link = document.createElement('a');
      link.href = data;
      link.download = file.name;
      link.click();
    } else if (file.textContent) {
      const blob = new Blob([file.textContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
    }
  }, [file]);

  const getDirectoryPath = useCallback((dirId: string): string => {
    const parts: string[] = [];
    let current = directories.find(d => d.id === dirId);
    while (current) {
      parts.unshift(current.name);
      current = current.parentId ? directories.find(d => d.id === current!.parentId) : undefined;
    }
    return parts.join(' / ');
  }, [directories]);

  const renderPreview = () => {
    if (!file) return null;

    switch (file.type) {
      case 'image':
        return content ? (
          <div className="flex items-center justify-center bg-slate-100 rounded-xl p-4 min-h-[300px]">
            <img src={content} alt={file.name} className="max-w-full max-h-[400px] rounded-lg shadow-md" />
          </div>
        ) : (
          <div className="flex items-center justify-center bg-slate-100 rounded-xl p-8 min-h-[300px]">
            <span className="text-6xl">📷</span>
          </div>
        );

      case 'video':
        return content ? (
          <div className="flex items-center justify-center bg-black rounded-xl overflow-hidden min-h-[300px]">
            <video src={content} controls className="max-w-full max-h-[400px]">
              Video not supported
            </video>
          </div>
        ) : (
          <div className="flex items-center justify-center bg-slate-100 rounded-xl p-8 min-h-[300px]">
            <span className="text-6xl">🎬</span>
          </div>
        );

      case 'audio':
        return (
          <div className="flex flex-col items-center bg-gradient-to-b from-purple-50 to-blue-50 rounded-xl p-8 min-h-[200px]">
            <span className="text-6xl mb-4">🎵</span>
            {content ? (
              <audio src={content} controls className="w-full max-w-md">
                Audio not supported
              </audio>
            ) : (
              <p className="text-sm text-slate-400">{file.name}</p>
            )}
          </div>
        );

      case 'text':
        return (
          <div className="bg-slate-50 rounded-xl p-6 min-h-[300px] max-h-[500px] overflow-y-auto">
            <pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed">
              {file.textContent || t('smartLibrary.file.noSummary')}
            </pre>
          </div>
        );

      case 'document':
        return (
          <div className="flex flex-col items-center justify-center bg-blue-50 rounded-xl p-8 min-h-[300px]">
            <span className="text-6xl mb-4">📄</span>
            <p className="text-lg font-medium text-slate-700">{file.name}</p>
            <p className="text-sm text-slate-500 mt-1">{file.mimeType}</p>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center bg-slate-100 rounded-xl p-8 min-h-[200px]">
            <span className="text-6xl">📎</span>
          </div>
        );
    }
  };

  if (!file) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <span className="text-6xl block mb-4">🔍</span>
          <p className="text-lg text-slate-500">{t('smartLibrary.search.noResults')}</p>
          <button
            onClick={() => navigate('/library/smart')}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
          >
            {t('common.buttons.back')}
          </button>
        </div>
      </div>
    );
  }

  const currentDir = directories.find(d => d.id === file.directoryId);

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/library/smart')}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500"
          >
            ←
          </button>
          <div className="flex-1 min-w-0">
            {isRenaming ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRename();
                    if (e.key === 'Escape') setIsRenaming(false);
                  }}
                  className="px-2 py-1 text-lg font-semibold border border-blue-400 rounded outline-none"
                />
                <button onClick={handleRename} className="text-sm text-blue-600 hover:text-blue-700">✓</button>
              </div>
            ) : (
              <h1 className="text-lg font-semibold text-slate-800 truncate">{file.name}</h1>
            )}
            <p className="text-xs text-slate-400 mt-0.5">
              {currentDir && `${currentDir.icon || '📁'} ${getDirectoryPath(file.directoryId)}`}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsRenaming(true)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
            >
              ✏️ {t('smartLibrary.file.rename')}
            </button>
            <button
              onClick={() => setShowMoveModal(true)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
            >
              📂 {t('smartLibrary.file.move')}
            </button>
            <button
              onClick={handleDownload}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
            >
              ⬇️ {t('smartLibrary.file.download')}
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 border border-red-200 rounded-lg text-sm text-red-600 hover:bg-red-50 flex items-center gap-1.5"
            >
              🗑️ {t('smartLibrary.file.delete')}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Preview */}
          <div className="lg:col-span-2">
            {renderPreview()}
          </div>

          {/* Info Panel */}
          <div className="space-y-4">
            {/* AI Summary */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <SmartSummary file={file} />
            </div>

            {/* Tags */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <TagManager
                file={file}
                onUpdateTags={handleUpdateTags}
                filterTag={null}
                onFilterByTag={() => {}}
                allFiles={[file]}
              />
            </div>

            {/* File Info */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">{t('smartLibrary.file.detail')}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('smartLibrary.file.type')}</span>
                  <span className="text-slate-700">{file.mimeType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('smartLibrary.file.size')}</span>
                  <span className="text-slate-700">{formatFileSize(file.size)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('smartLibrary.file.created')}</span>
                  <span className="text-slate-700">{new Date(file.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{t('smartLibrary.file.modified')}</span>
                  <span className="text-slate-700">{new Date(file.updatedAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Move Modal */}
      {showMoveModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center" onClick={() => setShowMoveModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl p-6 w-80 max-h-96 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">{t('smartLibrary.directory.moveTo')}</h3>
            <div className="space-y-1">
              {directories.map(dir => (
                <button
                  key={dir.id}
                  onClick={() => handleMove(dir.id)}
                  className={`w-full px-3 py-2 text-left text-sm rounded-md hover:bg-blue-50 flex items-center gap-2 ${
                    dir.id === file.directoryId ? 'bg-blue-50 text-blue-700' : 'text-slate-700'
                  }`}
                >
                  <span>{dir.icon || '📁'}</span>
                  <span>{dir.name}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowMoveModal(false)}
              className="mt-4 w-full py-2 text-sm text-slate-500 hover:text-slate-700"
            >
              {t('common.buttons.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
