/**
 * 智能资料库存储服务
 * 使用 localStorage + IndexedDB 管理文件数据
 * 文件元数据存 localStorage
 * 文件内容（Base64/URL）存 IndexedDB
 */

// ============ Types ============

export interface FileItem {
  id: string;
  name: string;
  type: 'document' | 'image' | 'video' | 'audio' | 'text';
  mimeType: string;
  size: number;
  directoryId: string;
  tags: string[];
  thumbnail?: string;
  contentUrl?: string;
  textContent?: string;
  aiSummary?: string;
  aiTags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Directory {
  id: string;
  name: string;
  parentId: string | null;
  icon?: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
}

// ============ Constants ============

const DIRECTORIES_KEY = 'smart_library_directories';
const FILES_KEY = 'smart_library_files';
const DB_NAME = 'SmartLibraryDB';
const DB_VERSION = 1;
const STORE_NAME = 'fileContents';

// ============ Default Directories ============

const DEFAULT_DIRECTORIES: Directory[] = [
  { id: 'work', name: '工作文档', parentId: null, icon: '💼', color: '#3b82f6', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'work-reports', name: '报告', parentId: 'work', icon: '📊', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'work-proposals', name: '方案', parentId: 'work', icon: '📋', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'work-meetings', name: '会议资料', parentId: 'work', icon: '🤝', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'learning', name: '学习资料', parentId: null, icon: '📚', color: '#10b981', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'learning-notes', name: '课程笔记', parentId: 'learning', icon: '📝', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'learning-papers', name: '论文', parentId: 'learning', icon: '📄', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'learning-refs', name: '参考材料', parentId: 'learning', icon: '📖', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'life', name: '生活资料', parentId: null, icon: '🏠', color: '#f59e0b', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'life-photos', name: '照片', parentId: 'life', icon: '📷', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'life-videos', name: '视频', parentId: 'life', icon: '🎬', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'life-docs', name: '文档', parentId: 'life', icon: '📄', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'projects', name: '项目资料', parentId: null, icon: '🚀', color: '#8b5cf6', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'uncategorized', name: '未分类', parentId: null, icon: '📦', color: '#6b7280', createdAt: Date.now(), updatedAt: Date.now() },
];

// ============ IndexedDB ============

let dbInstance: IDBDatabase | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

export async function saveFileContent(key: string, content: string | Blob): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(content, key);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function getFileContent(key: string): Promise<string | Blob | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(key);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

export async function deleteFileContent(key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(key);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// ============ Directory Operations ============

function getDirectories(): Directory[] {
  const data = localStorage.getItem(DIRECTORIES_KEY);
  if (!data) {
    localStorage.setItem(DIRECTORIES_KEY, JSON.stringify(DEFAULT_DIRECTORIES));
    return DEFAULT_DIRECTORIES;
  }
  return JSON.parse(data);
}

function saveDirectories(dirs: Directory[]): void {
  localStorage.setItem(DIRECTORIES_KEY, JSON.stringify(dirs));
}

export function createDirectory(name: string, parentId: string | null, icon?: string, color?: string): Directory {
  const dirs = getDirectories();
  const newDir: Directory = {
    id: `dir-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    parentId,
    icon: icon || '📁',
    color,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  dirs.push(newDir);
  saveDirectories(dirs);
  return newDir;
}

export function renameDirectory(id: string, newName: string): Directory | null {
  const dirs = getDirectories();
  const dir = dirs.find(d => d.id === id);
  if (!dir) return null;
  dir.name = newName;
  dir.updatedAt = Date.now();
  saveDirectories(dirs);
  return dir;
}

export function deleteDirectory(id: string): boolean {
  const dirs = getDirectories();
  const files = getFiles();

  // Move files in this directory to uncategorized
  files.forEach(f => {
    if (f.directoryId === id) {
      f.directoryId = 'uncategorized';
      f.updatedAt = Date.now();
    }
  });
  saveFiles(files);

  // Move child directories to root
  dirs.forEach(d => {
    if (d.parentId === id) {
      d.parentId = null;
      d.updatedAt = Date.now();
    }
  });

  const filtered = dirs.filter(d => d.id !== id);
  saveDirectories(filtered);
  return true;
}

export function moveDirectory(id: string, newParentId: string | null): Directory | null {
  const dirs = getDirectories();
  const dir = dirs.find(d => d.id === id);
  if (!dir) return null;
  dir.parentId = newParentId;
  dir.updatedAt = Date.now();
  saveDirectories(dirs);
  return dir;
}

export function getDirectoriesByParent(parentId: string | null): Directory[] {
  return getDirectories().filter(d => d.parentId === parentId);
}

export function getDirectoryById(id: string): Directory | undefined {
  return getDirectories().find(d => d.id === id);
}

export function getAllDirectories(): Directory[] {
  return getDirectories();
}

// ============ File Operations ============

function getFiles(): FileItem[] {
  const data = localStorage.getItem(FILES_KEY);
  if (!data) return [];
  return JSON.parse(data);
}

function saveFiles(files: FileItem[]): void {
  localStorage.setItem(FILES_KEY, JSON.stringify(files));
}

export function createFile(file: Omit<FileItem, 'id' | 'createdAt' | 'updatedAt'>): FileItem {
  const files = getFiles();
  const newFile: FileItem = {
    ...file,
    id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  files.push(newFile);
  saveFiles(files);
  return newFile;
}

export function getFileById(id: string): FileItem | undefined {
  return getFiles().find(f => f.id === id);
}

export function getFilesByDirectory(directoryId: string): FileItem[] {
  return getFiles().filter(f => f.directoryId === directoryId);
}

export function getAllFiles(): FileItem[] {
  return getFiles();
}

export function updateFile(id: string, updates: Partial<FileItem>): FileItem | null {
  const files = getFiles();
  const file = files.find(f => f.id === id);
  if (!file) return null;
  Object.assign(file, updates, { updatedAt: Date.now() });
  saveFiles(files);
  return file;
}

export function deleteFile(id: string): boolean {
  const files = getFiles();
  const file = files.find(f => f.id === id);
  if (!file) return false;

  // Delete content from IndexedDB
  if (file.contentUrl) {
    deleteFileContent(file.contentUrl);
  }

  const filtered = files.filter(f => f.id !== id);
  saveFiles(filtered);
  return true;
}

export function moveFile(id: string, newDirectoryId: string): FileItem | null {
  return updateFile(id, { directoryId: newDirectoryId });
}

// ============ Search & Filter ============

export function searchFiles(query: string): FileItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return getFiles().filter(f =>
    f.name.toLowerCase().includes(q) ||
    f.tags.some(tag => tag.toLowerCase().includes(q)) ||
    (f.aiSummary && f.aiSummary.toLowerCase().includes(q)) ||
    (f.textContent && f.textContent.toLowerCase().includes(q))
  );
}

export function getFilesByType(type: FileItem['type']): FileItem[] {
  return getFiles().filter(f => f.type === type);
}

export function getFilesByTag(tag: string): FileItem[] {
  return getFiles().filter(f => f.tags.includes(tag));
}

export function getUncategorizedFiles(): FileItem[] {
  return getFiles().filter(f => f.directoryId === 'uncategorized');
}

export function getFilesWithoutTags(): FileItem[] {
  return getFiles().filter(f => f.tags.length === 0);
}

// ============ Statistics ============

export interface DirectoryStats {
  fileCount: number;
  totalSize: number;
  lastModified: number;
}

export function getDirectoryStats(directoryId: string): DirectoryStats {
  const files = getFiles().filter(f => f.directoryId === directoryId);
  return {
    fileCount: files.length,
    totalSize: files.reduce((sum, f) => sum + f.size, 0),
    lastModified: files.length > 0 ? Math.max(...files.map(f => f.updatedAt)) : 0,
  };
}

export function getAllStats(): { totalFiles: number; totalSize: number; lastOrganized: number } {
  const files = getFiles();
  return {
    totalFiles: files.length,
    totalSize: files.reduce((sum, f) => sum + f.size, 0),
    lastOrganized: Number(localStorage.getItem('smart_library_last_organized') || 0),
  };
}

export function setLastOrganizedTime(): void {
  localStorage.setItem('smart_library_last_organized', String(Date.now()));
}

// ============ Utility ============

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function getFileTypeFromMime(mimeType: string): FileItem['type'] {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.startsWith('text/')) return 'text';
  if (
    mimeType.includes('pdf') ||
    mimeType.includes('word') ||
    mimeType.includes('excel') ||
    mimeType.includes('spreadsheet') ||
    mimeType.includes('presentation') ||
    mimeType.includes('powerpoint') ||
    mimeType.includes('document')
  ) return 'document';
  return 'document';
}

export function getFileTypeFromName(name: string): FileItem['type'] {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];
  const videoExts = ['mp4', 'webm', 'mov', 'avi', 'mkv'];
  const audioExts = ['mp3', 'wav', 'm4a', 'ogg', 'flac', 'aac'];
  const docExts = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'];
  const textExts = ['txt', 'md', 'markdown', 'csv', 'json', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx'];

  if (imageExts.includes(ext)) return 'image';
  if (videoExts.includes(ext)) return 'video';
  if (audioExts.includes(ext)) return 'audio';
  if (docExts.includes(ext)) return 'document';
  if (textExts.includes(ext)) return 'text';
  return 'document';
}

// ============ Init ============

export function initLibrary(): void {
  const dirs = localStorage.getItem(DIRECTORIES_KEY);
  if (!dirs) {
    localStorage.setItem(DIRECTORIES_KEY, JSON.stringify(DEFAULT_DIRECTORIES));
  }
  if (!localStorage.getItem(FILES_KEY)) {
    localStorage.setItem(FILES_KEY, JSON.stringify([]));
  }
}
