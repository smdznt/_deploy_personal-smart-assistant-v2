/**
 * 对话历史页面
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useChatContext } from '../context/ChatContext';

export default function ChatHistory() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sessions, deleteSession, setActiveSession } = useChatContext();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      deleteSession(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const handleOpen = (session: typeof sessions[0]) => {
    setActiveSession(session.id);
    const params = new URLSearchParams();
    params.set('mode', session.mode);
    if (session.language) params.set('lang', session.language);
    if (session.scenario) params.set('scenario', session.scenario);
    if (session.level) params.set('level', session.level);
    navigate(`/chat?${params.toString()}`);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t('common.timeAgo.justNow');
    if (diffMins < 60) return t('common.timeAgo.minutesAgo', { n: diffMins });
    if (diffHours < 24) return t('common.timeAgo.hoursAgo', { n: diffHours });
    if (diffDays < 7) return t('common.timeAgo.daysAgo', { n: diffDays });
    return d.toLocaleDateString();
  };

  const modeIcons: Record<string, string> = {
    general: '💬',
    language: '🌍',
    life: '🌿',
    work: '💼',
    study: '📚',
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('chat.history')}</h1>
        <p className="text-slate-500">
          {sessions.length > 0
            ? `${sessions.length} ${t('common.units.items')}`
            : t('chat.noHistory')}
        </p>
      </div>

      {/* Session List */}
      {sessions.length === 0 ? (
        <div className="card text-center py-16">
          <span className="text-5xl block mb-4">📝</span>
          <p className="text-slate-500">{t('chat.noHistory')}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-blue-200 transition-all"
          >
            {t('chat.newChat')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session, index) => {
            const lastMsg = session.messages[session.messages.length - 1];
            const preview = lastMsg?.content?.slice(0, 80) || session.title;
            const msgCount = session.messages.filter(m => m.role === 'user').length;

            return (
              <div
                key={session.id}
                className="card p-4 hover:border-blue-300 cursor-pointer group animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={() => handleOpen(session)}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl flex-shrink-0 mt-0.5">
                    {modeIcons[session.mode] || '💬'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-slate-800 truncate">
                        {session.title}
                      </h3>
                      <span className="flex-shrink-0 px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full">
                        {t(`chat.modes.${session.mode}`)}
                      </span>
                      {session.language && (
                        <span className="flex-shrink-0 px-2 py-0.5 bg-emerald-50 text-emerald-600 text-xs rounded-full">
                          {t(`language.supportedLanguages.${session.language}`)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 truncate">{preview}...</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span>{formatTime(session.updatedAt)}</span>
                      <span>{msgCount} {t('common.units.items')}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(session.id);
                    }}
                    className={`flex-shrink-0 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                      deleteConfirm === session.id
                        ? 'bg-red-500 text-white'
                        : 'text-slate-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {deleteConfirm === session.id ? t('common.buttons.confirm') : t('common.buttons.delete')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
