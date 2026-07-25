/**
 * 智能资料库 Hook
 * 管理目录树、文件列表、上传、搜索等状态
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  FileItem,
  Directory,
  initLibrary,
  getAllDirectories,
  getFilesByDirectory,
  getAllFiles,
  searchFiles,
  createFile,
  updateFile,
  deleteFile as deleteFileService,
  createDirectory,
  renameDirectory,
  deleteDirectory as deleteDirectoryService,
  moveFile,
  moveDirectory,
  getDirectoryStats,
  getAllStats,
  getUncategorizedFiles,
  getFilesWithoutTags,
  saveFileContent,
  formatFileSize,
  getFileTypeFromMime,
  getFileTypeFromName,
  setLastOrganizedTime,
} from '../services/libraryStorage';
import {
  classifyFile,
  classifyMultipleFiles,
  applyClassification,
  ClassificationResult,
  ClassificationProgress,
} from '../services/aiClassifier';

// ============ Types ============

export type ViewMode = 'grid' | 'list';
export type SortField = 'name' | 'size' | 'updatedAt' | 'type';
export type SortOrder = 'asc' | 'desc';

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'uploading' | 'classifying' | 'complete' | 'error';
  classificationResult?: ClassificationResult;
}

export interface LibraryState {
  // Directory
  directories: Directory[];
  currentDirectoryId: string | null;
  expandedDirectories: Set<string>;

  // Files
  files: FileItem[];
  viewMode: ViewMode;

  // Search & Filter
  searchQuery: string;
  filterType: FileItem['type'] | 'all';
  filterTag: string | null;
  sortField: SortField;
  sortOrder: SortOrder;

  // Upload
  uploadProgressList: UploadProgress[];
  isUploading: boolean;

  // Classification
  classificationProgress: ClassificationProgress | null;

  // Stats
  stats: { totalFiles: number; totalSize: number; lastOrganized: number };
}

// ============ Hook ============

export function useLibrary() {
  const [directories, setDirectories] = useState<Directory[]>([]);
  const [currentDirectoryId, setCurrentDirectoryId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FileItem['type'] | 'all'>('all');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [uploadProgressList, setUploadProgressList] = useState<UploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [classificationProgress, setClassificationProgress] = useState<ClassificationProgress | null>(null);
  const [stats, setStats] = useState({ totalFiles: 0, totalSize: 0, lastOrganized: 0 });
  const [pendingClassifications, setPendingClassifications] = useState<Map<string, ClassificationResult>>(new Map());

  // Init
  useEffect(() => {
    initLibrary();
    refreshDirectories();
    refreshStats();
  }, []);

  // Refresh
  const refreshDirectories = useCallback(() => {
    setDirectories(getAllDirectories());
  }, []);

  const refreshStats = useCallback(() => {
    setStats(getAllStats());
  }, []);

  // Current files
  const currentFiles = useMemo(() => {
    let files: FileItem[];

    if (searchQuery) {
      files = searchFiles(searchQuery);
    } else if (currentDirectoryId === null) {
      files = getAllFiles();
    } else {
      files = getFilesByDirectory(currentDirectoryId);
    }

    // Filter by type
    if (filterType !== 'all') {
      files = files.filter(f => f.type === filterType);
    }

    // Filter by tag
    if (filterTag) {
      files = files.filter(f => f.tags.includes(filterTag));
    }

    // Sort
    files.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'size':
          cmp = a.size - b.size;
          break;
        case 'updatedAt':
          cmp = a.updatedAt - b.updatedAt;
          break;
        case 'type':
          cmp = a.type.localeCompare(b.type);
          break;
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return files;
  }, [currentDirectoryId, searchQuery, filterType, filterTag, sortField, sortOrder, directories]);

  // Directory operations
  const selectDirectory = useCallback((id: string | null) => {
    setCurrentDirectoryId(id);
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleCreateDirectory = useCallback((name: string, parentId: string | null) => {
    createDirectory(name, parentId);
    refreshDirectories();
  }, [refreshDirectories]);

  const handleRenameDirectory = useCallback((id: string, name: string) => {
    renameDirectory(id, name);
    refreshDirectories();
  }, [refreshDirectories]);

  const handleDeleteDirectory = useCallback((id: string) => {
    deleteDirectoryService(id);
    if (currentDirectoryId === id) {
      setCurrentDirectoryId(null);
    }
    refreshDirectories();
    refreshStats();
  }, [currentDirectoryId, refreshDirectories, refreshStats]);

  const handleMoveDirectory = useCallback((id: string, newParentId: string | null) => {
    moveDirectory(id, newParentId);
    refreshDirectories();
  }, [refreshDirectories]);

  // File operations
  const handleDeleteFile = useCallback((id: string) => {
    deleteFileService(id);
    refreshStats();
  }, [refreshStats]);

  const handleMoveFile = useCallback((id: string, newDirectoryId: string) => {
    moveFile(id, newDirectoryId);
  }, []);

  const handleRenameFile = useCallback((id: string, name: string) => {
    updateFile(id, { name });
  }, []);

  const handleUpdateFileTags = useCallback((id: string, tags: string[]) => {
    updateFile(id, { tags });
  }, []);

  // Upload
  const handleUploadFiles = useCallback(async (fileList: File[]) => {
    setIsUploading(true);
    const progressList: UploadProgress[] = fileList.map(f => ({
      fileName: f.name,
      progress: 0,
      status: 'uploading' as const,
    }));
    setUploadProgressList(progressList);

    const results: Array<{ fileId: string; result: ClassificationResult }> = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const fileType = getFileTypeFromMime(file.type) || getFileTypeFromName(file.name);

      try {
        // Read file content
        const content = await readFileAsDataURL(file);

        // Simulate upload progress
        for (let p = 0; p <= 100; p += 20) {
          await delay(50);
          setUploadProgressList(prev => {
            const next = [...prev];
            next[i] = { ...next[i], progress: p };
            return next;
          });
        }

        // Generate thumbnail for images
        let thumbnail: string | undefined;
        if (fileType === 'image') {
          thumbnail = content;
        }

        // Create file record
        const newFile = createFile({
          name: file.name,
          type: fileType,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          directoryId: 'uncategorized',
          tags: [],
          thumbnail,
          contentUrl: `content-${Date.now()}-${i}`,
        });

        // Save content to IndexedDB
        await saveFileContent(newFile.contentUrl!, content);

        // AI Classification
        setUploadProgressList(prev => {
          const next = [...prev];
          next[i] = { ...next[i], status: 'classifying', progress: 100 };
          return next;
        });

        await delay(500);
        const classification = classifyFile(file.name, fileType, file.type);
        results.push({ fileId: newFile.id, result: classification });

        setUploadProgressList(prev => {
          const next = [...prev];
          next[i] = {
            ...next[i],
            status: 'complete',
            progress: 100,
            classificationResult: classification,
          };
          return next;
        });

        // Store pending classification
        setPendingClassifications(prev => {
          const next = new Map(prev);
          next.set(newFile.id, classification);
          return next;
        });

      } catch (error) {
        setUploadProgressList(prev => {
          const next = [...prev];
          next[i] = { ...next[i], status: 'error', progress: 0 };
          return next;
        });
      }
    }

    setIsUploading(false);
    refreshStats();
    return results;
  }, [refreshStats]);

  // Upload text content
  const handleUploadText = useCallback(async (name: string, content: string) => {
    setIsUploading(true);

    const newFile = createFile({
      name: name || '未命名文字资料',
      type: 'text',
      mimeType: 'text/plain',
      size: new Blob([content]).size,
      directoryId: 'uncategorized',
      tags: [],
      textContent: content,
    });

    await delay(500);
    const classification = classifyFile(name || '未命名', 'text', 'text/plain', content);

    setPendingClassifications(prev => {
      const next = new Map(prev);
      next.set(newFile.id, classification);
      return next;
    });

    setIsUploading(false);
    refreshStats();

    return { fileId: newFile.id, result: classification };
  }, [refreshStats]);

  // Confirm classification
  const confirmClassification = useCallback((fileId: string, directoryId?: string, tags?: string[]) => {
    const result = pendingClassifications.get(fileId);
    if (result) {
      applyClassification(fileId, {
        ...result,
        suggestedDirectoryId: directoryId || result.suggestedDirectoryId,
        suggestedTags: tags || result.suggestedTags,
      });
      setPendingClassifications(prev => {
        const next = new Map(prev);
        next.delete(fileId);
        return next;
      });
      refreshStats();
    }
  }, [pendingClassifications, refreshStats]);

  const dismissClassification = useCallback((fileId: string) => {
    setPendingClassifications(prev => {
      const next = new Map(prev);
      next.delete(fileId);
      return next;
    });
  }, []);

  // Batch smart organize
  const handleSmartOrganize = useCallback(async () => {
    const unclassified = getUncategorizedFiles();
    const noTags = getFilesWithoutTags();
    const toOrganize = [...new Map([...unclassified, ...noTags].map(f => [f.id, f])).values()];

    if (toOrganize.length === 0) return;

    setClassificationProgress({
      stage: 'analyzing',
      progress: 0,
      total: toOrganize.length,
      classified: 0,
    });

    const results = await classifyMultipleFiles(toOrganize, (progress) => {
      setClassificationProgress(progress);
    });

    // Apply all results
    results.forEach((result, fileId) => {
      applyClassification(fileId, result);
    });

    setLastOrganizedTime();
    refreshStats();
    setClassificationProgress(null);
  }, [refreshStats]);

  // Sort & View
  const handleSort = useCallback((field: SortField) => {
    if (field === sortField) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  }, [sortField]);

  return {
    // State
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

    // Directory actions
    selectDirectory,
    toggleExpand,
    handleCreateDirectory,
    handleRenameDirectory,
    handleDeleteDirectory,
    handleMoveDirectory,
    refreshDirectories,

    // File actions
    handleDeleteFile,
    handleMoveFile,
    handleRenameFile,
    handleUpdateFileTags,

    // Upload
    handleUploadFiles,
    handleUploadText,
    confirmClassification,
    dismissClassification,

    // Smart organize
    handleSmartOrganize,

    // View
    setViewMode,
    setSearchQuery,
    setFilterType,
    setFilterTag,
    handleSort,
    refreshStats,
  };
}

// ============ Helpers ============

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
