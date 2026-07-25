/**
 * useChat Hook
 * 管理消息列表、发送消息、流式接收AI回复
 */

import { useState, useRef, useCallback } from 'react';
import {
  ChatMessage,
  ChatMode,
  ChatLevel,
  aiService,
  generateId,
} from '../services/ai';
import { useChatContext } from '../context/ChatContext';

interface UseChatOptions {
  mode: ChatMode;
  language?: string;
  scenario?: string;
  level?: ChatLevel;
  systemPrompt?: string;
}

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  sendMessage: (content: string) => Promise<void>;
  stopGeneration: () => void;
  regenerateLast: () => Promise<void>;
  sessionId: string | null;
}

export function useChat(options: UseChatOptions): UseChatReturn {
  const { mode, language, scenario, level, systemPrompt } = options;
  const {
    activeSession,
    activeSessionId,
    createNewSession,
    addMessage,
    updateLastAssistantMessage,
  } = useChatContext();

  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const accumulatedRef = useRef('');

  // Ensure there's an active session
  const sessionId = activeSessionId;

  const messages = activeSession?.messages || [];

  // Ensure session exists on mount
  const ensureSession = useCallback((): string => {
    if (activeSessionId) return activeSessionId;
    const session = createNewSession(mode, {
      language,
      scenario,
      level,
      systemPrompt,
    });
    return session.id;
  }, [activeSessionId, createNewSession, mode, language, scenario, level, systemPrompt]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    // Create user message
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    };

    // Ensure session exists
    const currentSessionId = ensureSession();

    // Add user message
    addMessage(currentSessionId, userMessage);

    // Create assistant message placeholder
    const assistantMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isStreaming: true,
    };
    addMessage(currentSessionId, assistantMessage);

    // Start streaming
    setIsLoading(true);
    setIsStreaming(true);
    accumulatedRef.current = '';

    const controller = new AbortController();
    abortRef.current = controller;

    // Build message history for context
    const allMessages = [
      ...(activeSession?.messages || []),
      userMessage,
    ];

    try {
      await aiService.streamChat(
        allMessages,
        mode,
        language,
        {
          onToken: (token) => {
            accumulatedRef.current += token;
            updateLastAssistantMessage(currentSessionId, accumulatedRef.current, true);
          },
          onComplete: (fullContent) => {
            const finalContent = fullContent || accumulatedRef.current;
            updateLastAssistantMessage(currentSessionId, finalContent, false);
            setIsLoading(false);
            setIsStreaming(false);
          },
          onError: (error) => {
            console.error('AI stream error:', error);
            const fallback = accumulatedRef.current || 'Sorry, an error occurred. Please try again.';
            updateLastAssistantMessage(currentSessionId, fallback, false);
            setIsLoading(false);
            setIsStreaming(false);
          },
        },
        controller.signal
      );
    } catch (error) {
      console.error('Chat error:', error);
      setIsLoading(false);
      setIsStreaming(false);
    }
  }, [
    isLoading,
    activeSession,
    mode,
    language,
    ensureSession,
    addMessage,
    updateLastAssistantMessage,
  ]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setIsStreaming(false);
  }, []);

  const regenerateLast = useCallback(async () => {
    if (!activeSession || isLoading) return;

    // Find last user message
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMsg) return;

    await sendMessage(lastUserMsg.content);
  }, [activeSession, messages, isLoading, sendMessage]);

  return {
    messages,
    isLoading,
    isStreaming,
    sendMessage,
    stopGeneration,
    regenerateLast,
    sessionId: sessionId,
  };
}

export default useChat;
