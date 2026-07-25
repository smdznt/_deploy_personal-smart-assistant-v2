/**
 * 标签管理组件
 * 显示/添加/删除标签，按标签筛选
 */

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FileItem } from '../../services/libraryStorage';

interface TagManagerProps {
  file: FileItem | null;
  onUpdateTags: (fileId: string, tags: string[]) => void;
  filterTag: string | null;
  onFilterByTag: (tag: string | null) => void;
  allFiles: FileItem[];
}

const TAG_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-pink-100 text-pink-700',
  'bg-cyan-100 text-cyan-700',
  'bg-red-100 text-red-700',
  'bg-indigo-100 text-indigo-700',
];

function getTagColor(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

export default function TagManager({ file, onUpdateTags, filterTag, onFilterByTag, allFiles }: TagManagerProps) {
  const { t } = useTranslation();
  const [newTag, setNewTag] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);

  // Get all unique tags from all files
  const allTags = Array.from(new Set(allFiles.flatMap(f => f.tags))).sort();

  const handleAddTag = useCallback(() => {
    if (!file || !newTag.trim()) return;
    const tag = newTag.trim();
    if (!file.tags.includes(tag)) {
      onUpdateTags(file.id, [...file.tags, tag]);
    }
    setNewTag('');
    setIsAddingTag(false);
  }, [file, newTag, onUpdateTags]);

  const handleRemoveTag = useCallback((tag: string) => {
    if (!file) return;
    onUpdateTags(file.id, file.tags.filter(t => t !== tag));
  }, [file, onUpdateTags]);

  if (!file) {
    // Show tag cloud for filtering
    if (allTags.length === 0) return null;

    return (
      <div className="p-3">
        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">{t('smartLibrary.file.tags')}</h4>
        <div className="flex flex-wrap gap-1.5">
          {filterTag && (
            <button
              onClick={() => onFilterByTag(null)}
              className="text-xs px-2 py-1 rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
            >
              ✕ {t('common.buttons.clearAll')}
            </button>
          )}
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => onFilterByTag(filterTag === tag ? null : tag)}
              className={`text-xs px-2 py-1 rounded-full transition-all ${getTagColor(tag)} ${
                filterTag === tag ? 'ring-2 ring-offset-1 ring-blue-400' : 'hover:opacity-80'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // File tag management mode
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
        <span>🏷️</span> {t('smartLibrary.file.tags')}
      </h4>

      {/* Current tags */}
      <div className="flex flex-wrap gap-1.5">
        {file.tags.map(tag => (
          <span
            key={tag}
            className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${getTagColor(tag)}`}
          >
            #{tag}
            <button
              onClick={() => handleRemoveTag(tag)}
              className="w-3.5 h-3.5 flex items-center justify-center rounded-full hover:bg-black/10 text-[10px]"
            >
              ✕
            </button>
          </span>
        ))}
      </div>

      {/* Add tag */}
      {isAddingTag ? (
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTag();
              if (e.key === 'Escape') { setIsAddingTag(false); setNewTag(''); }
            }}
            placeholder={t('smartLibrary.file.addTag')}
            className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded-md outline-none focus:border-blue-400"
          />
          <button
            onClick={handleAddTag}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            {t('common.buttons.add')}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingTag(true)}
          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          <span>+</span> {t('smartLibrary.file.addTag')}
        </button>
      )}

      {/* Suggested tags from AI */}
      {file.aiTags && file.aiTags.length > 0 && (
        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-400 mb-1">AI 建议：</p>
          <div className="flex flex-wrap gap-1">
            {file.aiTags.filter(t => !file.tags.includes(t)).map(tag => (
              <button
                key={tag}
                onClick={() => onUpdateTags(file.id, [...file.tags, tag])}
                className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                + #{tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export { getTagColor };
