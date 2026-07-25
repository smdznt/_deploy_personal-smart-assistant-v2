/**
 * Chat 全局上下文
 * 管理多个对话 session
 */

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import {
  ChatSession,
  ChatMessage,
  ChatMode,
  ChatLevel,
  loadSessions,
  saveSessions,
  createSession,
  generateId,
} from '../services/ai';

interface ChatContextValue {
  sessions: ChatSession[];
  activeSessionId: string | null;
  activeSession: ChatSession | null;
  createNewSession: (mode: ChatMode, options?: {
    language?: string;
    scenario?: string;
    level?: ChatLevel;
    systemPrompt?: string;
    initialMessage?: string;
  }) => ChatSession;
  setActiveSession: (id: string) => void;
  deleteSession: (id: string) => void;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  updateMessage: (sessionId: string, messageId: string, updates: Partial<ChatMessage>) => void;
  updateLastAssistantMessage: (sessionId: string, content: string, isStreaming: boolean) => void;
  clearAllSessions: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  // Persist sessions to localStorage
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  const createNewSession = useCallback((
    mode: ChatMode,
    options: {
      language?: string;
      scenario?: string;
      level?: ChatLevel;
      systemPrompt?: string;
      initialMessage?: string;
    } = {}
  ): ChatSession => {
    const session = createSession(mode, options);
    setSessions(prev => [session, ...prev]);
    setActiveSessionId(session.id);
    return session;
  }, []);

  const setActiveSession = useCallback((id: string) => {
    setActiveSessionId(id);
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  }, [activeSessionId]);

  const addMessage = useCallback((sessionId: string, message: ChatMessage) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const updated = {
        ...s,
        messages: [...s.messages, message],
        updatedAt: Date.now(),
        title: s.messages.length === 0 && message.role === 'user'
          ? message.content.slice(0, 30)
          : s.title,
      };
      return updated;
    }));
  }, []);

  const updateMessage = useCallback((
    sessionId: string,
    messageId: string,
    updates: Partial<ChatMessage>
  ) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      return {
        ...s,
        messages: s.messages.map(m => m.id === messageId ? { ...m, ...updates } : m),
        updatedAt: Date.now(),
      };
    }));
  }, []);

  const updateLastAssistantMessage = useCallback((
    sessionId: string,
    content: string,
    isStreaming: boolean
  ) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const messages = [...s.messages];
      const lastIdx = messages.length - 1;
      if (lastIdx >= 0 && messages[lastIdx].role === 'assistant') {
        messages[lastIdx] = { ...messages[lastIdx], content, isStreaming };
      }
      return { ...s, messages, updatedAt: Date.now() };
    }));
  }, []);

  const clearAllSessions = useCallback(() => {
    setSessions([]);
    setActiveSessionId(null);
  }, []);

  return (
    <ChatContext.Provider value={{
      sessions,
      activeSessionId,
      activeSession,
      createNewSession,
      setActiveSession,
      deleteSession,
      addMessage,
      updateMessage,
      updateLastAssistantMessage,
      clearAllSessions,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return ctx;
}

export default ChatContext;
