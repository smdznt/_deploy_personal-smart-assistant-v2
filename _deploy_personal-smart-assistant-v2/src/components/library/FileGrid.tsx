/**
 * 文件网格视图组件
 * 卡片式展示，缩略图 + 文件名 + 标签
 */

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FileItem, Directory, formatFileSize, getDirectoryById } from '../../services/libraryStorage';

interface FileGridProps {
  files: FileItem[];
  directories: Directory[];
  onOpenFile: (file: FileItem) => void;
  onDeleteFile: (id: string) => void;
  onMoveFile: (id: string, directoryId: string) => void;
  onRenameFile: (id: string, name: string) => void;
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  file: FileItem | null;
}

function getFileIcon(file: FileItem): string {
  switch (file.type) {
    case 'image': return '📷';
    case 'video': return '🎬';
    case 'audio': return '🎵';
    case 'text': return '📝';
    case 'document': return '📄';
    default: return '📎';
  }
}

function getFileIconBg(file: FileItem): string {
  switch (file.type) {
    case 'image': return 'bg-pink-50';
    case 'video': return 'bg-purple-50';
    case 'audio': return 'bg-amber-50';
    case 'text': return 'bg-emerald-50';
    case 'document': return 'bg-blue-50';
    default: return 'bg-slate-50';
  }
}

export default function FileGrid({ files, directories, onOpenFile, onDeleteFile, onMoveFile, onRenameFile }: FileGridProps) {
  const { t } = useTranslation();
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ visible: false, x: 0, y: 0, file: null });
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [moveTargetId, setMoveTargetId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const handleContextMenu = useCallback((e: React.MouseEvent, file: FileItem) => {
    e.preventDefault();
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY, file });
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(prev => ({ ...prev, visible: false }));
  }, []);

  const handleStartRename = useCallback((file: FileItem) => {
    setRenamingId(file.id);
    setRenameValue(file.name);
    closeContextMenu();
  }, [closeContextMenu]);

  const handleFinishRename = useCallback(() => {
    if (renamingId && renameValue.trim()) {
      onRenameFile(renamingId, renameValue.trim());
    }
    setRenamingId(null);
  }, [renamingId, renameValue, onRenameFile]);

  const handleMove = useCallback(() => {
    if (contextMenu.file) {
      setMoveTargetId(contextMenu.file.id);
      setShowMoveModal(true);
    }
    closeContextMenu();
  }, [contextMenu.file, closeContextMenu]);

  const handleConfirmMove = useCallback((dirId: string) => {
    if (moveTargetId) {
      onMoveFile(moveTargetId, dirId);
    }
    setShowMoveModal(false);
    setMoveTargetId(null);
  }, [moveTargetId, onMoveFile]);

  // Drag & Drop
  const handleDragStart = useCallback((e: React.DragEvent, file: FileItem) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'file', id: file.id }));
  }, []);

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <span className="text-6xl mb-4">📭</span>
        <p className="text-lg font-medium">{t('smartLibrary.emptyState.title')}</p>
        <p className="text-sm">{t('smartLibrary.emptyState.subtitle')}</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
        {files.map(file => (
          <div
            key={file.id}
            className="group relative bg-white rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer overflow-hidden"
            onClick={() => onOpenFile(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
            draggable
            onDragStart={(e) => handleDragStart(e, file)}
          >
            {/* Thumbnail / Icon */}
            <div className={`aspect-square flex items-center justify-center ${getFileIconBg(file)} relative overflow-hidden`}>
              {file.type === 'image' && file.thumbnail ? (
                <img src={file.thumbnail} alt={file.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl">{getFileIcon(file)}</span>
              )}
              {/* File type badge */}
              <span className="absolute top-2 right-2 text-xs bg-white/80 backdrop-blur-sm rounded px-1.5 py-0.5 text-slate-500">
                {file.mimeType.split('/').pop()?.toUpperCase()}
              </span>
            </div>

            {/* Info */}
            <div className="p-3">
              {renamingId === file.id ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={handleFinishRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFinishRename();
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  className="w-full px-1 text-sm border border-blue-400 rounded outline-none"
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <p className="text-sm font-medium text-slate-700 truncate">{file.name}</p>
              )}
              <p className="text-xs text-slate-400 mt-1">{formatFileSize(file.size)}</p>

              {/* Tags */}
              {file.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {file.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-xs bg-blue-50 text-blue-600 rounded-full px-1.5 py-0.5">
                      {tag}
                    </span>
                  ))}
                  {file.tags.length > 2 && (
                    <span className="text-xs text-slate-400">+{file.tags.length - 2}</span>
                  )}
                </div>
              )}
            </div>

            {/* Hover actions */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
          </div>
        ))}
      </div>

      {/* Context Menu */}
      {contextMenu.visible && contextMenu.file && (
        <>
          <div className="fixed inset-0 z-40" onClick={closeContextMenu} />
          <div
            className="fixed z-50 bg-white rounded-lg shadow-lg border border-slate-200 py-1 min-w-[180px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={() => { onOpenFile(contextMenu.file!); closeContextMenu(); }}
              className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
            >
              <span>👁️</span> {t('smartLibrary.file.preview')}
            </button>
            <button
              onClick={handleMove}
              className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
            >
              <span>📂</span> {t('smartLibrary.file.move')}
            </button>
            <button
              onClick={() => { handleStartRename(contextMenu.file!); }}
              className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
            >
              <span>✏️</span> {t('smartLibrary.file.rename')}
            </button>
            <button
              onClick={() => {
                if (contextMenu.file && confirm(t('smartLibrary.deleteConfirm', { name: contextMenu.file.name }))) {
                  onDeleteFile(contextMenu.file.id);
                }
                closeContextMenu();
              }}
              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <span>🗑️</span> {t('smartLibrary.file.delete')}
            </button>
          </div>
        </>
      )}

      {/* Move Modal */}
      {showMoveModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center" onClick={() => setShowMoveModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl p-6 w-80 max-h-96 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">{t('smartLibrary.directory.moveTo')}</h3>
            <div className="space-y-1">
              {directories.map(dir => (
                <button
                  key={dir.id}
                  onClick={() => handleConfirmMove(dir.id)}
                  className="w-full px-3 py-2 text-left text-sm rounded-md hover:bg-blue-50 flex items-center gap-2 text-slate-700"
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
    </>
  );
}
