/**
 * 文件列表视图组件
 * 表格形式展示，支持排序、筛选
 */

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FileItem, Directory, formatFileSize } from '../../services/libraryStorage';
import { SortField, SortOrder } from '../../hooks/useLibrary';

interface FileListProps {
  files: FileItem[];
  directories: Directory[];
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  onOpenFile: (file: FileItem) => void;
  onDeleteFile: (id: string) => void;
  onMoveFile: (id: string, directoryId: string) => void;
  onRenameFile: (id: string, name: string) => void;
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

function getTypeName(type: FileItem['type'], t: (key: string) => string): string {
  const map: Record<string, string> = {
    image: 'smartLibrary.categories.photos',
    video: 'smartLibrary.categories.videos',
    audio: 'common.labels.audio',
    text: 'common.labels.text',
    document: 'smartLibrary.categories.documents',
  };
  return t(map[type] || 'common.labels.other');
}

export default function FileList({
  files,
  directories,
  sortField,
  sortOrder,
  onSort,
  onOpenFile,
  onDeleteFile,
  onMoveFile,
  onRenameFile,
}: FileListProps) {
  const { t } = useTranslation();
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [moveTargetId, setMoveTargetId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const handleSortIcon = (field: SortField) => {
    if (sortField !== field) return '↕';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  const handleStartRename = useCallback((file: FileItem) => {
    setRenamingId(file.id);
    setRenameValue(file.name);
  }, []);

  const handleFinishRename = useCallback(() => {
    if (renamingId && renameValue.trim()) {
      onRenameFile(renamingId, renameValue.trim());
    }
    setRenamingId(null);
  }, [renamingId, renameValue, onRenameFile]);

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
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th
                className="px-4 py-3 font-medium cursor-pointer hover:text-blue-600"
                onClick={() => onSort('name')}
              >
                {t('common.labels.name')} {handleSortIcon('name')}
              </th>
              <th
                className="px-4 py-3 font-medium cursor-pointer hover:text-blue-600"
                onClick={() => onSort('type')}
              >
                {t('smartLibrary.file.type')} {handleSortIcon('type')}
              </th>
              <th
                className="px-4 py-3 font-medium cursor-pointer hover:text-blue-600"
                onClick={() => onSort('size')}
              >
                {t('smartLibrary.file.size')} {handleSortIcon('size')}
              </th>
              <th className="px-4 py-3 font-medium">{t('smartLibrary.file.tags')}</th>
              <th
                className="px-4 py-3 font-medium cursor-pointer hover:text-blue-600"
                onClick={() => onSort('updatedAt')}
              >
                {t('smartLibrary.file.modified')} {handleSortIcon('updatedAt')}
              </th>
              <th className="px-4 py-3 font-medium w-24">{t('common.labels.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {files.map(file => (
              <tr
                key={file.id}
                className="border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer"
                onClick={() => onOpenFile(file)}
                draggable
                onDragStart={(e) => handleDragStart(e, file)}
              >
                {/* Name */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getFileIcon(file)}</span>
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
                        className="px-1 text-sm border border-blue-400 rounded outline-none"
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className="font-medium text-slate-700 truncate max-w-[200px]">{file.name}</span>
                    )}
                  </div>
                </td>

                {/* Type */}
                <td className="px-4 py-3 text-slate-500">
                  {getTypeName(file.type, t)}
                </td>

                {/* Size */}
                <td className="px-4 py-3 text-slate-500">
                  {formatFileSize(file.size)}
                </td>

                {/* Tags */}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {file.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-blue-50 text-blue-600 rounded-full px-2 py-0.5">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>

                {/* Modified */}
                <td className="px-4 py-3 text-slate-500">
                  {new Date(file.updatedAt).toLocaleDateString()}
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); onOpenFile(file); }}
                      className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-blue-600"
                      title={t('smartLibrary.file.preview')}
                    >
                      👁️
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMoveTargetId(file.id);
                        setShowMoveModal(true);
                      }}
                      className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-blue-600"
                      title={t('smartLibrary.file.move')}
                    >
                      📂
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStartRename(file); }}
                      className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-blue-600"
                      title={t('smartLibrary.file.rename')}
                    >
                      ✏️
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(t('smartLibrary.deleteConfirm', { name: file.name }))) {
                          onDeleteFile(file.id);
                        }
                      }}
                      className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"
                      title={t('smartLibrary.file.delete')}
                    >
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
                  onClick={() => {
                    if (moveTargetId) onMoveFile(moveTargetId, dir.id);
                    setShowMoveModal(false);
                  }}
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
