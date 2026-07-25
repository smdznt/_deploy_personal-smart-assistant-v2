/**
 * 首页 - 带 AI 对话功能
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');

  const handleSend = useCallback(() => {
    if (!inputValue.trim()) return;
    const params = new URLSearchParams();
    params.set('message', inputValue.trim());
    params.set('mode', 'general');
    navigate(`/chat?${params.toString()}`);
    setInputValue('');
  }, [inputValue, navigate]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const quickActions = [
    { icon: '💬', label: t('home.welcome.features.0'), mode: 'general' },
    { icon: '🌿', label: t('home.welcome.features.1'), mode: 'life', path: '/life' },
    { icon: '💼', label: t('home.welcome.features.2'), mode: 'work', path: '/work' },
    { icon: '📚', label: t('home.welcome.features.3'), mode: 'study', path: '/study' },
  ];

  const handleQuickAction = (action: typeof quickActions[0]) => {
    if (action.path) {
      navigate(action.path);
    } else {
      const params = new URLSearchParams();
      params.set('mode', action.mode);
      navigate(`/chat?${params.toString()}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Welcome Section */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-white text-4xl mb-6 shadow-lg">
          ✨
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-3">
          {t('home.welcome.title')}
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mx-auto">
          {t('home.welcome.subtitle')}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => handleQuickAction(action)}
            className="card p-5 text-center hover:border-blue-300 group"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <span className="text-3xl block mb-2 group-hover:scale-110 transition-transform">{action.icon}</span>
            <span className="text-sm font-medium text-slate-700">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Chat Input */}
      <div className="card p-6">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('home.inputPlaceholder')}
              className="w-full px-5 py-3.5 bg-slate-50 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-700"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className={`px-6 py-3.5 rounded-xl font-medium transition-all active:scale-95 ${
              inputValue.trim()
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-blue-200'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {t('common.buttons.send')}
          </button>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100">
          <button className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors">
            <span>🎤</span>
            <span>{t('home.voiceInput')}</span>
          </button>
          <button className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors">
            <span>🖼️</span>
            <span>{t('home.imageInput')}</span>
          </button>
          <button className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors">
            <span>📎</span>
            <span>{t('home.fileInput')}</span>
          </button>
        </div>
      </div>

      {/* Subtitle */}
      <p className="text-center text-sm text-slate-400 mt-6">
        {t('home.subtitle')}
      </p>
    </div>
  );
}
