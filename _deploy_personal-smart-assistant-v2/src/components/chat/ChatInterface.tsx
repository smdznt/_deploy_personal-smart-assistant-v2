/**
 * 主聊天界面组件
 */

import { useRef, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useChat } from '../../hooks/useChat';
import { ChatMode, ChatLevel } from '../../services/ai';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';

interface ChatInterfaceProps {
  mode: ChatMode;
  language?: string;
  scenario?: string;
  level?: ChatLevel;
  systemPrompt?: string;
  initialMessage?: string;
  onBack?: () => void;
}

export default function ChatInterface({
  mode,
  language,
  scenario,
  level,
  systemPrompt,
  initialMessage,
  onBack,
}: ChatInterfaceProps) {
  const { t } = useTranslation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [initialSent, setInitialSent] = useState(false);

  const {
    messages,
    isLoading,
    isStreaming,
    sendMessage,
    stopGeneration,
    regenerateLast,
  } = useChat({ mode, language, scenario, level, systemPrompt });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send initial message
  useEffect(() => {
    if (initialMessage && !initialSent && messages.length === 0) {
      setInitialSent(true);
      sendMessage(initialMessage);
    }
  }, [initialMessage, initialSent, messages.length, sendMessage]);

  // Example prompts
  const examples = t('chat.emptyState.examples', { returnObjects: true }) as string[];

  const modeLabel = t(`chat.modes.${mode}`) || mode;
  const langLabel = language ? t(`language.supportedLanguages.${language}`) : '';

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-white/80 backdrop-blur-sm">
        {onBack && (
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
          >
            ←
          </button>
        )}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm shadow">
          ✨
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-800 truncate">
            {modeLabel}
            {langLabel && <span className="text-slate-400 font-normal ml-2">· {langLabel}</span>}
            {scenario && <span className="text-slate-400 font-normal ml-2">· {scenario}</span>}
          </h3>
        </div>
        {isStreaming && (
          <button
            onClick={stopGeneration}
            className="px-3 py-1.5 text-xs bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
          >
            {t('chat.actions.stop')}
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 && !isLoading ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full px-4 py-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl mb-6 shadow-lg">
              ✨
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              {t('chat.emptyState.title')}
            </h2>
            <p className="text-sm text-slate-500 mb-8 text-center max-w-md">
              {t('chat.emptyState.subtitle')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {Array.isArray(examples) && examples.map((example, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(example)}
                  className="text-left px-4 py-3 bg-white rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all text-sm text-slate-600 hover:text-blue-600"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-1">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                language={language}
                onRegenerate={
                  msg.role === 'assistant' && !msg.isStreaming && messages.indexOf(msg) === messages.length - 1
                    ? regenerateLast
                    : undefined
                }
              />
            ))}
            {isLoading && messages[messages.length - 1]?.content === '' && (
              <TypingIndicator />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        onStop={stopGeneration}
        isLoading={isLoading}
        isStreaming={isStreaming}
        initialValue={initialMessage}
      />
    </div>
  );
}
