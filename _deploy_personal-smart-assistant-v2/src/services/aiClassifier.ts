/**
 * AI 自动分类服务
 * Mock AI 分类器 - 根据文件名、类型、内容分析并推荐分类
 */

import { FileItem, Directory, getAllDirectories, getAllFiles, updateFile } from './libraryStorage';

// ============ Types ============

export interface ClassificationResult {
  suggestedDirectoryId: string;
  suggestedTags: string[];
  summary: string;
  confidence: number;
}

export interface ClassificationProgress {
  stage: 'idle' | 'analyzing' | 'matching' | 'complete';
  currentFile?: string;
  progress: number;
  total: number;
  classified: number;
}

// ============ Classification Rules ============

const KEYWORD_RULES: Record<string, { directoryId: string; tags: string[] }> = {
  // 工作文档 - 报告
  '报告': { directoryId: 'work-reports', tags: ['报告', '工作'] },
  '总结': { directoryId: 'work-reports', tags: ['总结', '工作'] },
  'report': { directoryId: 'work-reports', tags: ['报告', '工作'] },
  'summary': { directoryId: 'work-reports', tags: ['总结', '工作'] },
  '年度': { directoryId: 'work-reports', tags: ['年度', '报告'] },
  '季度': { directoryId: 'work-reports', tags: ['季度', '报告'] },
  '月报': { directoryId: 'work-reports', tags: ['月报', '报告'] },

  // 工作文档 - 方案
  '方案': { directoryId: 'work-proposals', tags: ['方案', '工作'] },
  '计划': { directoryId: 'work-proposals', tags: ['计划', '工作'] },
  'proposal': { directoryId: 'work-proposals', tags: ['方案', '工作'] },
  'plan': { directoryId: 'work-proposals', tags: ['计划', '工作'] },
  '策略': { directoryId: 'work-proposals', tags: ['策略', '方案'] },

  // 工作文档 - 会议
  '会议': { directoryId: 'work-meetings', tags: ['会议', '工作'] },
  'meeting': { directoryId: 'work-meetings', tags: ['会议', '工作'] },
  '纪要': { directoryId: 'work-meetings', tags: ['会议纪要'] },
  '议程': { directoryId: 'work-meetings', tags: ['议程', '会议'] },

  // 学习资料 - 课程笔记
  '笔记': { directoryId: 'learning-notes', tags: ['笔记', '学习'] },
  '课程': { directoryId: 'learning-notes', tags: ['课程', '学习'] },
  'note': { directoryId: 'learning-notes', tags: ['笔记', '学习'] },
  'lecture': { directoryId: 'learning-notes', tags: ['课程', '学习'] },
  '学习': { directoryId: 'learning-notes', tags: ['学习'] },

  // 学习资料 - 论文
  '论文': { directoryId: 'learning-papers', tags: ['论文', '学术'] },
  'paper': { directoryId: 'learning-papers', tags: ['论文', '学术'] },
  '研究': { directoryId: 'learning-papers', tags: ['研究', '学术'] },
  'thesis': { directoryId: 'learning-papers', tags: ['论文', '学术'] },

  // 学习资料 - 参考材料
  '参考': { directoryId: 'learning-refs', tags: ['参考', '学习'] },
  '教程': { directoryId: 'learning-refs', tags: ['教程', '学习'] },
  'tutorial': { directoryId: 'learning-refs', tags: ['教程', '学习'] },
  '指南': { directoryId: 'learning-refs', tags: ['指南', '参考'] },
  'guide': { directoryId: 'learning-refs', tags: ['指南', '参考'] },
  '手册': { directoryId: 'learning-refs', tags: ['手册', '参考'] },

  // 生活资料 - 照片
  '照片': { directoryId: 'life-photos', tags: ['照片', '生活'] },
  'photo': { directoryId: 'life-photos', tags: ['照片', '生活'] },
  '自拍': { directoryId: 'life-photos', tags: ['自拍', '照片'] },

  // 生活资料 - 视频
  '视频': { directoryId: 'life-videos', tags: ['视频', '生活'] },
  'video': { directoryId: 'life-videos', tags: ['视频', '生活'] },
  'vlog': { directoryId: 'life-videos', tags: ['Vlog', '视频'] },

  // 项目资料
  '项目': { directoryId: 'projects', tags: ['项目'] },
  'project': { directoryId: 'projects', tags: ['项目'] },
  '需求': { directoryId: 'projects', tags: ['需求', '项目'] },
  '设计': { directoryId: 'projects', tags: ['设计', '项目'] },
  '开发': { directoryId: 'projects', tags: ['开发', '项目'] },
};

// ============ Content Analysis ============

function analyzeFileName(name: string): { keywords: string[]; extension: string } {
  const baseName = name.replace(/\.[^.]+$/, '');
  const extension = name.split('.').pop()?.toLowerCase() || '';
  const words = baseName.split(/[\s\-_.,;:]+/).filter(w => w.length > 0);
  return { keywords: words.map(w => w.toLowerCase()), extension };
}

function matchKeywords(keywords: string[], fileName: string): { directoryId: string; tags: string[] } | null {
  for (const [keyword, rule] of Object.entries(KEYWORD_RULES)) {
    if (fileName.toLowerCase().includes(keyword) || keywords.some(k => k.includes(keyword))) {
      return rule;
    }
  }
  return null;
}

function getTypeBasedDirectory(type: FileItem['type']): string {
  switch (type) {
    case 'image': return 'life-photos';
    case 'video': return 'life-videos';
    case 'audio': return 'uncategorized';
    case 'document': return 'uncategorized';
    case 'text': return 'uncategorized';
    default: return 'uncategorized';
  }
}

function generateSummary(file: FileItem): string {
  const typeNames: Record<string, string> = {
    image: '图片',
    video: '视频',
    audio: '音频',
    document: '文档',
    text: '文字资料',
  };

  const typeName = typeNames[file.type] || '文件';
  const baseName = file.name.replace(/\.[^.]+$/, '');

  if (file.textContent && file.textContent.length > 0) {
    const content = file.textContent;
    const firstSentence = content.split(/[。！？.!?]/)[0];
    if (firstSentence.length > 10) {
      return `${typeName}「${baseName}」：${firstSentence.substring(0, 100)}${content.length > 100 ? '...' : ''}`;
    }
    return `${typeName}「${baseName}」包含 ${content.length} 个字符的内容`;
  }

  return `${typeName}文件「${baseName}」，大小 ${(file.size / 1024).toFixed(1)} KB`;
}

// ============ Main Classification ============

export function classifyFile(
  name: string,
  type: FileItem['type'],
  mimeType: string,
  textContent?: string
): ClassificationResult {
  const { keywords } = analyzeFileName(name);
  const fileName = name.toLowerCase();

  // Try keyword matching first
  let match = matchKeywords(keywords, fileName);

  // Also check text content if available
  if (!match && textContent) {
    const contentKeywords = textContent.substring(0, 500).toLowerCase();
    for (const [keyword, rule] of Object.entries(KEYWORD_RULES)) {
      if (contentKeywords.includes(keyword)) {
        match = rule;
        break;
      }
    }
  }

  const suggestedDirectoryId = match?.directoryId || getTypeBasedDirectory(type);
  const suggestedTags = match?.tags || getDefaultTags(type);
  const summary = generateSummary({ name, type, mimeType, size: 0, tags: [], directoryId: '', id: '', createdAt: 0, updatedAt: 0, textContent });

  return {
    suggestedDirectoryId,
    suggestedTags,
    summary,
    confidence: match ? 0.85 : 0.5,
  };
}

function getDefaultTags(type: FileItem['type']): string[] {
  const typeTags: Record<string, string[]> = {
    image: ['图片'],
    video: ['视频'],
    audio: ['音频'],
    document: ['文档'],
    text: ['文字'],
  };
  return typeTags[type] || ['其他'];
}

// ============ Batch Classification ============

export async function classifyMultipleFiles(
  files: FileItem[],
  onProgress?: (progress: ClassificationProgress) => void
): Promise<Map<string, ClassificationResult>> {
  const results = new Map<string, ClassificationResult>();
  const total = files.length;
  let classified = 0;

  for (const file of files) {
    // Report progress
    onProgress?.({
      stage: 'analyzing',
      currentFile: file.name,
      progress: classified,
      total,
      classified,
    });

    // Simulate AI processing delay
    await delay(300 + Math.random() * 400);

    // Classify
    const result = classifyFile(file.name, file.type, file.mimeType, file.textContent);
    results.set(file.id, result);

    classified++;

    // Report matching stage
    onProgress?.({
      stage: 'matching',
      currentFile: file.name,
      progress: classified,
      total,
      classified,
    });

    await delay(200);
  }

  // Complete
  onProgress?.({
    stage: 'complete',
    progress: total,
    total,
    classified: total,
  });

  return results;
}

export function applyClassification(fileId: string, result: ClassificationResult): void {
  updateFile(fileId, {
    directoryId: result.suggestedDirectoryId,
    tags: result.suggestedTags,
    aiSummary: result.summary,
    aiTags: result.suggestedTags,
  });
}

// ============ Utilities ============

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function getClassificationStats(): Record<string, number> {
  const files: FileItem[] = getAllFiles();
  const stats: Record<string, number> = {};

  files.forEach(f => {
    const dir = f.directoryId;
    stats[dir] = (stats[dir] || 0) + 1;
  });

  return stats;
}
