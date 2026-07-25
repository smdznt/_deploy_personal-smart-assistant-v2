/**
 * 目录树组件
 * 递归渲染文件夹树，支持展开折叠、右键菜单、拖拽
 */

import { useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Directory } from '../../services/libraryStorage';

interface DirectoryTreeProps {
  directories: Directory[];
  currentDirectoryId: string | null;
  expandedIds: Set<string>;
  onSelect: (id: string | null) => void;
  onToggleExpand: (id: string) => void;
  onCreateDirectory: (name: string, parentId: string | null) => void;
  onRenameDirectory: (id: string, name: string) => void;
  onDeleteDirectory: (id: string) => void;
  onMoveDirectory: (id: string, newParentId: string | null) => void;
  onMoveFile: (fileId: string, directoryId: string) => void;
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  directoryId: string | null;
}

export default function DirectoryTree({
  directories,
  currentDirectoryId,
  expandedIds,
  onSelect,
  onToggleExpand,
  onCreateDirectory,
  onRenameDirectory,
  onDeleteDirectory,
  onMoveDirectory,
  onMoveFile,
}: DirectoryTreeProps) {
  const { t } = useTranslation();
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ visible: false, x: 0, y: 0, directoryId: null });
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const rootDirectories = directories.filter(d => d.parentId === null);

  const handleContextMenu = useCallback((e: React.MouseEvent, dirId: string | null) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY, directoryId: dirId });
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(prev => ({ ...prev, visible: false }));
  }, []);

  const handleCreateSubDirectory = useCallback(() => {
    const name = prompt(t('smartLibrary.directory.newFolder'));
    if (name?.trim()) {
      onCreateDirectory(name.trim(), contextMenu.directoryId);
    }
    closeContextMenu();
  }, [contextMenu.directoryId, onCreateDirectory, closeContextMenu, t]);

  const handleStartRename = useCallback(() => {
    if (contextMenu.directoryId) {
      const dir = directories.find(d => d.id === contextMenu.directoryId);
      if (dir) {
        setRenamingId(dir.id);
        setRenameValue(dir.name);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    }
    closeContextMenu();
  }, [contextMenu.directoryId, directories, closeContextMenu]);

  const handleFinishRename = useCallback(() => {
    if (renamingId && renameValue.trim()) {
      onRenameDirectory(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue('');
  }, [renamingId, renameValue, onRenameDirectory]);

  const handleDelete = useCallback(() => {
    if (contextMenu.directoryId) {
      const dir = directories.find(d => d.id === contextMenu.directoryId);
      if (dir && confirm(t('smartLibrary.deleteConfirm', { name: dir.name }))) {
        onDeleteDirectory(dir.id);
      }
    }
    closeContextMenu();
  }, [contextMenu.directoryId, directories, onDeleteDirectory, closeContextMenu, t]);

  // Drag & Drop
  const handleDragOver = useCallback((e: React.DragEvent, dirId: string) => {
    e.preventDefault();
    setDragOverId(dirId);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverId(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, dirId: string) => {
    e.preventDefault();
    setDragOverId(null);
    const data = e.dataTransfer.getData('application/json');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'directory' && parsed.id !== dirId) {
          onMoveDirectory(parsed.id, dirId);
        } else if (parsed.type === 'file') {
          onMoveFile(parsed.id, dirId);
        }
      } catch { /* ignore */ }
    }
  }, [onMoveDirectory, onMoveFile]);

  const handleDirectoryDragStart = useCallback((e: React.DragEvent, dir: Directory) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'directory', id: dir.id }));
  }, []);

  const renderDirectoryNode = (dir: Directory, depth: number = 0) => {
    const children = directories.filter(d => d.parentId === dir.id);
    const isExpanded = expandedIds.has(dir.id);
    const isSelected = currentDirectoryId === dir.id;
    const isDragOver = dragOverId === dir.id;
    const isRenaming = renamingId === dir.id;

    return (
      <div key={dir.id}>
        <div
          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer text-sm transition-all group
            ${isSelected ? 'bg-blue-500/15 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}
            ${isDragOver ? 'ring-2 ring-blue-400 bg-blue-50' : ''}
          `}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => {
            onSelect(dir.id);
            if (children.length > 0) onToggleExpand(dir.id);
          }}
          onContextMenu={(e) => handleContextMenu(e, dir.id)}
          onDragOver={(e) => handleDragOver(e, dir.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, dir.id)}
          draggable
          onDragStart={(e) => handleDirectoryDragStart(e, dir)}
        >
          {/* Expand icon */}
          <span className={`w-4 h-4 flex items-center justify-center text-xs transition-transform ${isExpanded ? 'rotate-90' : ''} ${children.length === 0 ? 'invisible' : ''}`}>
            ▶
          </span>

          {/* Icon */}
          <span className="text-base">{dir.icon || '📁'}</span>

          {/* Name */}
          {isRenaming ? (
            <input
              ref={inputRef}
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={handleFinishRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleFinishRename();
                if (e.key === 'Escape') { setRenamingId(null); setRenameValue(''); }
              }}
              className="flex-1 px-1 py-0 text-sm border border-blue-400 rounded outline-none bg-white"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="flex-1 truncate">{dir.name}</span>
          )}

          {/* File count badge */}
          {!isRenaming && (
            <span className="text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
              {directories.filter(d => d.parentId === dir.id).length > 0 && `${children.length}`}
            </span>
          )}
        </div>

        {/* Children */}
        {isExpanded && children.map(child => renderDirectoryNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-3 py-2 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">{t('smartLibrary.directory.rootDirectory')}</h3>
          <button
            onClick={() => {
              const name = prompt(t('smartLibrary.directory.newFolder'));
              if (name?.trim()) onCreateDirectory(name.trim(), null);
            }}
            className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title={t('smartLibrary.directory.newFolder')}
          >
            +
          </button>
        </div>
      </div>

      {/* All files */}
      <div
        className={`flex items-center gap-2 px-3 py-2 mx-2 mt-2 rounded-md cursor-pointer text-sm transition-all
          ${currentDirectoryId === null ? 'bg-blue-500/15 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}
        `}
        onClick={() => onSelect(null)}
      >
        <span className="text-base">📂</span>
        <span>{t('smartLibrary.directory.allFiles')}</span>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto px-2 py-1" onContextMenu={(e) => handleContextMenu(e, null)}>
        {rootDirectories.map(dir => renderDirectoryNode(dir))}
      </div>

      {/* Context Menu */}
      {contextMenu.visible && (
        <>
          <div className="fixed inset-0 z-40" onClick={closeContextMenu} />
          <div
            className="fixed z-50 bg-white rounded-lg shadow-lg border border-slate-200 py-1 min-w-[160px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={() => {
                const name = prompt(t('smartLibrary.directory.newFolder'));
                if (name?.trim()) onCreateDirectory(name.trim(), contextMenu.directoryId);
                closeContextMenu();
              }}
              className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
            >
              <span>📁</span> {t('smartLibrary.directory.newFolder')}
            </button>
            {contextMenu.directoryId && (
              <>
                <button
                  onClick={handleStartRename}
                  className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                >
                  <span>✏️</span> {t('smartLibrary.directory.rename')}
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <span>🗑️</span> {t('smartLibrary.directory.delete')}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
