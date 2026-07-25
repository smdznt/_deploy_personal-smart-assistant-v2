/**
 * 单条消息气泡组件
 */

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatMessage, GrammarCorrection, copyToClipboard, speakText, stopSpeaking } from '../../services/ai';

interface MessageBubbleProps {
  message: ChatMessage;
  onRegenerate?: () => void;
  language?: string;
}

// Simple Markdown renderer
function renderMarkdown(text: string): string {
  let html = text
    // Code blocks
    .replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre class="bg-slate-800 text-slate-100 rounded-lg p-3 my-2 overflow-x-auto text-sm font-mono"><code>$2</code></pre>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-slate-100 text-pink-600 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Blockquote
    .replace(/^>\s?(.+)$/gm, '<blockquote class="border-l-4 border-blue-300 pl-3 my-2 text-slate-500 italic">$1</blockquote>')
    // Unordered list
    .replace(/^[-*]\s+(.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    // Ordered list
    .replace(/^\d+\.\s+(.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-3 border-slate-200" />')
    // Headers
    .replace(/^###\s+(.+)$/gm, '<h3 class="text-lg font-semibold mt-3 mb-1">$1</h3>')
    .replace(/^##\s+(.+)$/gm, '<h2 class="text-xl font-semibold mt-3 mb-1">$1</h2>')
    // Tables (simple)
    .replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      if (cells.every(c => /^[\s-]+$/.test(c))) return '';
      const cellHtml = cells.map(c => `<td class="px-3 py-1 border border-slate-200">${c.trim()}</td>`).join('');
      return `<tr>${cellHtml}</tr>`;
    })
    // Line breaks
    .replace(/\n/g, '<br />');

  // Wrap consecutive <li> in <ul>
  html = html.replace(/((?:<li[^>]*>.*?<\/li>\s*(?:<br \/>)?\s*)+)/g, '<ul class="my-2 space-y-1">$1</ul>');

  return html;
}

// Render corrections
function renderCorrections(text: string, corrections?: GrammarCorrection[]): string {
  if (!corrections || corrections.length === 0) return renderMarkdown(text);
  let result = renderMarkdown(text);
  for (const c of corrections) {
    result = result.replace(
      c.original,
      `<span class="relative group cursor-pointer">
        <span class="border-b-2 border-red-400 border-dashed text-red-600 bg-red-50 px-0.5 rounded">${c.original}</span>
        <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
          <span class="block bg-slate-800 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap shadow-lg">
            ✅ ${c.corrected} — ${c.explanation}
          </span>
        </span>
      </span>`
    );
  }
  return result;
}

export default function MessageBubble({ message, onRegenerate, language }: MessageBubbleProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  const formattedContent = useMemo(() => {
    if (isUser) return renderMarkdown(message.content);
    return renderCorrections(message.content, message.corrections);
  }, [message.content, message.corrections, isUser]);

  const timestamp = useMemo(() => {
    const date = new Date(message.timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [message.timestamp]);

  const handleCopy = async () => {
    await copyToClipboard(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(message.content, language || 'en');
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 5000);
    }
  };

  return (
    <div className={`flex items-start gap-3 px-4 py-2 animate-fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      {isAssistant && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm flex-shrink-0 shadow-md">
          ✨
        </div>
      )}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0 shadow-md">
          U
        </div>
      )}

      {/* Message */}
      <div className={`max-w-[75%] min-w-0 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-3 shadow-sm ${
            isUser
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-tr-sm'
              : 'bg-white text-slate-700 rounded-tl-sm border border-slate-100'
          }`}
        >
          <div
            className={`text-sm leading-relaxed break-words ${isUser ? 'text-white' : ''}`}
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />
          {message.isStreaming && (
            <span className="inline-block w-1 h-4 bg-blue-400 animate-pulse ml-0.5 align-middle" />
          )}
        </div>

        {/* Timestamp */}
        <span className={`text-xs text-slate-400 mt-1 ${isUser ? 'text-right mr-1' : 'ml-1'}`}>
          {timestamp}
        </span>

        {/* Actions */}
        {isAssistant && !message.isStreaming && message.content && (
          <div className={`flex items-center gap-1 mt-1 ${isUser ? 'flex-row-reverse' : ''}`}>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-md transition-colors"
              title={t('chat.actions.copy')}
            >
              <span>{copied ? '✅' : '📋'}</span>
              <span>{copied ? t('common.status.copied') : t('chat.actions.copy')}</span>
            </button>
            <button
              onClick={handleSpeak}
              className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-md transition-colors"
              title={t('chat.actions.read')}
            >
              <span>{isSpeaking ? '🔊' : '🔈'}</span>
              <span>{t('chat.actions.read')}</span>
            </button>
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-md transition-colors"
                title={t('chat.actions.regenerate')}
              >
                <span>🔄</span>
                <span>{t('chat.actions.regenerate')}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
