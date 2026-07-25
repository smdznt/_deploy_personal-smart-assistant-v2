/**
 * AI 对话页面
 */

import { useSearchParams, useNavigate } from 'react-router-dom';
import ChatInterface from '../components/chat/ChatInterface';
import { ChatMode, ChatLevel } from '../services/ai';

export default function Chat() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mode = (searchParams.get('mode') as ChatMode) || 'general';
  const language = searchParams.get('lang') || undefined;
  const scenario = searchParams.get('scenario') || undefined;
  const level = (searchParams.get('level') as ChatLevel) || undefined;
  const initialMessage = searchParams.get('message') || undefined;
  const systemPrompt = searchParams.get('prompt') || undefined;

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="h-[calc(100vh-var(--topbar-height))] -m-6 flex flex-col">
      <ChatInterface
        mode={mode}
        language={language}
        scenario={scenario}
        level={level}
        systemPrompt={systemPrompt}
        initialMessage={initialMessage}
        onBack={handleBack}
      />
    </div>
  );
}
