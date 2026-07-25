import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  CallHistoryItem,
  loadCallHistory,
  deleteCallHistoryItem,
  phoneScenarios,
  aiRoles,
} from '../services/phoneAI';

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PhoneHistory() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [history, setHistory] = useState<CallHistoryItem[]>([]);

  useEffect(() => {
    setHistory(loadCallHistory());
  }, []);

  const handleDelete = (id: string) => {
    deleteCallHistoryItem(id);
    setHistory(loadCallHistory());
  };

  const getScenarioIcon = (id: string) => {
    const s = phoneScenarios.find((s) => s.id === id);
    return s?.icon || '📞';
  };

  const getRoleAvatar = (id: string) => {
    const r = aiRoles.find((r) => r.id === id);
    return r?.avatar || '🤖';
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              📞 {t('phone.history.title')}
            </h1>
            <p className="text-slate-500">{t('phone.subtitle')}</p>
          </div>
          <button
            onClick={() => navigate('/phone')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            📞 {t('phone.title')}
          </button>
        </div>
      </div>

      {/* History List */}
      {history.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">📵</div>
          <p className="text-slate-500">{t('phone.history.noHistory')}</p>
          <button
            onClick={() => navigate('/phone')}
            className="mt-4 px-6 py-2 rounded-lg bg-blue-500/10 text-blue-500 text-sm hover:bg-blue-500/20 transition-colors"
          >
            {t('phone.setup.startCall')}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item.id}
              className="card p-5 hover:shadow-md transition-shadow animate-fade-in"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-2xl">
                    {getScenarioIcon(item.scenario)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{getRoleAvatar(item.role)}</span>
                      <h3 className="font-semibold text-slate-800">
                        {t(`phone.scenarios.${item.scenario}`) || item.scenario}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>⏱ {formatDuration(item.duration)}</span>
                      <span>💬 {item.messages.length} msgs</span>
                      <span>{formatDate(item.createdAt)}</span>
                    </div>
                    {item.scores && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                          {t('phone.summary.overallScore')}: {item.scores.overall}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-600">
                          {t('phone.summary.fluency')}: {item.scores.fluency}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-600">
                          {t('phone.summary.grammar')}: {item.scores.grammar}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1"
                  title={t('phone.history.delete')}
                >
                  🗑️
                </button>
              </div>

              {/* Message preview */}
              {item.messages.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="flex gap-2 text-xs text-slate-500">
                    <span className="shrink-0">
                      {item.messages[0].sender === 'ai' ? '🤖' : '🎤'}
                    </span>
                    <span className="truncate">
                      {item.messages[0].text}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
