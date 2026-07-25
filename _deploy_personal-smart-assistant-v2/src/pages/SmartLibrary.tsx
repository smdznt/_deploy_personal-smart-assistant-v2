/**
 * 智能资料库主页面
 * 左侧目录树 + 右侧文件列表 + 顶部工具栏
 */

import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLibrary } from '../hooks/useLibrary';
import DirectoryTree from '../components/library/DirectoryTree';
import FileGrid from '../components/library/FileGrid';
import FileList from '../components/library/FileList';
import FileUpload from '../components/library/FileUpload';
import FilePreview from '../components/library/FilePreview';
import AutoClassifier from '../components/library/AutoClassifier';
import TagManager from '../components/library/TagManager';
import { FileItem, formatFileSize } from '../services/libraryStorage';

export default function SmartLibrary() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showUpload, setShowUpload] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const pageRef = useRef<HTMLDivElement>(null);

  const {
    directories,
    currentDirectoryId,
    expandedIds,
    currentFiles,
    viewMode,
    searchQuery,
    filterType,
    filterTag,
    sortField,
    sortOrder,
    uploadProgressList,
    isUploading,
    classificationProgress,
    stats,
    pendingClassifications,
    selectDirectory,
    toggleExpand,
    handleCreateDirectory,
    handleRenameDirectory,
    handleDeleteDirectory,
    handleMoveDirectory,
    handleDeleteFile,
    handleMoveFile,
    handleRenameFile,
    handleUpdateFileTags,
    handleUploadFiles,
    handleUploadText,
    confirmClassification,
    dismissClassification,
    handleSmartOrganize,
    setViewMode,
    setSearchQuery,
    setFilterType,
    setFilterTag,
    handleSort,
  } = useLibrary();

  // Drag & Drop on page
  const handlePageDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handlePageDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setShowUpload(true);
      await handleUploadFiles(files);
    }
  }, [handleUploadFiles]);

  const handleOpenFile = useCallback((file: FileItem) => {
    navigate(`/library/file/${file.id}`);
  }, [navigate]);

  const handlePreviewFile = useCallback((file: FileItem) => {
    setPreviewFile(file);
    setShowPreview(true);
  }, []);

  return (
    <div
      ref={pageRef}
      className="h-full flex flex-col bg-slate-50"
      onDragOver={handlePageDragOver}
      onDrop={handlePageDrop}
    >
      {/* Top Toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-4">
          {/* Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 lg:hidden"
            >
              ☰
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-800">{t('smartLibrary.title')}</h1>
              <p className="text-xs text-slate-400">{t('smartLibrary.subtitle')}</p>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md mx-auto">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('smartLibrary.search.placeholder')}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-lg border border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* View mode toggle */}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2 py-1.5 rounded-md text-sm transition-all ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
                title={t('smartLibrary.view.grid')}
              >
                ▦
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-2 py-1.5 rounded-md text-sm transition-all ${
                  viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
                title={t('smartLibrary.view.list')}
              >
                ☰
              </button>
            </div>

            {/* Filter type */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as FileItem['type'] | 'all')}
              className="px-2 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600 outline-none"
            >
              <option value="all">{t('smartLibrary.view.filterBy')}: {t('common.labels.all')}</option>
              <option value="image">📷 {t('smartLibrary.categories.photos')}</option>
              <option value="video">🎬 {t('smartLibrary.categories.videos')}</option>
              <option value="audio">🎵 Audio</option>
              <option value="document">📄 {t('smartLibrary.categories.documents')}</option>
              <option value="text">📝 Text</option>
            </select>

            {/* Smart organize */}
            <button
              onClick={handleSmartOrganize}
              disabled={isUploading || !!classificationProgress}
              className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <span>✨</span> {t('smartLibrary.classify.title')}
            </button>

            {/* Upload */}
            <button
              onClick={() => setShowUpload(true)}
              className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors flex items-center gap-1.5"
            >
              <span>+</span> {t('common.buttons.upload')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Directory Tree */}
        {showSidebar && (
          <div className="w-64 bg-white border-r border-slate-200 overflow-y-auto flex-shrink-0 hidden lg:block">
            <DirectoryTree
              directories={directories}
              currentDirectoryId={currentDirectoryId}
              expandedIds={expandedIds}
              onSelect={selectDirectory}
              onToggleExpand={toggleExpand}
              onCreateDirectory={handleCreateDirectory}
              onRenameDirectory={handleRenameDirectory}
              onDeleteDirectory={handleDeleteDirectory}
              onMoveDirectory={handleMoveDirectory}
              onMoveFile={handleMoveFile}
            />

            {/* Tag Cloud */}
            <TagManager
              file={null}
              onUpdateTags={handleUpdateFileTags}
              filterTag={filterTag}
              onFilterByTag={setFilterTag}
              allFiles={currentFiles}
            />
          </div>
        )}

        {/* File Area */}
        <div className="flex-1 overflow-y-auto">
          {/* Search results info */}
          {searchQuery && (
            <div className="px-4 py-2 bg-blue-50 border-b border-blue-100">
              <p className="text-sm text-blue-700">
                {t('smartLibrary.search.results', { count: currentFiles.length })}
              </p>
            </div>
          )}

          {/* Classification panel */}
          {(pendingClassifications.size > 0 || classificationProgress) && (
            <div className="p-4 border-b border-slate-200 bg-white">
              <AutoClassifier
                pendingClassifications={pendingClassifications}
                directories={directories}
                files={currentFiles}
                onConfirm={confirmClassification}
                onDismiss={dismissClassification}
                onSmartOrganize={handleSmartOrganize}
                classificationProgress={classificationProgress}
                isUploading={isUploading}
              />
            </div>
          )}

          {/* File display */}
          {viewMode === 'grid' ? (
            <FileGrid
              files={currentFiles}
              directories={directories}
              onOpenFile={handleOpenFile}
              onDeleteFile={handleDeleteFile}
              onMoveFile={handleMoveFile}
              onRenameFile={handleRenameFile}
            />
          ) : (
            <FileList
              files={currentFiles}
              directories={directories}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              onOpenFile={handleOpenFile}
              onDeleteFile={handleDeleteFile}
              onMoveFile={handleMoveFile}
              onRenameFile={handleRenameFile}
            />
          )}
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="bg-white border-t border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span>{t('smartLibrary.stats.totalFiles', { count: stats.totalFiles })}</span>
          <span>{t('smartLibrary.stats.totalSize', { size: formatFileSize(stats.totalSize) })}</span>
        </div>
        <div>
          {stats.lastOrganized > 0
            ? t('smartLibrary.stats.lastOrganized', { time: new Date(stats.lastOrganized).toLocaleString() })
            : ''
          }
        </div>
      </div>

      {/* Upload Modal */}
      <FileUpload
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onUploadFiles={handleUploadFiles}
        onUploadText={handleUploadText}
        uploadProgressList={uploadProgressList}
        isUploading={isUploading}
      />

      {/* Preview Modal */}
      <FilePreview
        file={previewFile}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />
    </div>
  );
}
