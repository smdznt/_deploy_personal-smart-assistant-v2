import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface QuickAction {
  icon: string;
  labelKey: string;
  path: string;
  color: string;
}

const quickActions: QuickAction[] = [
  { icon: '🗣', labelKey: 'quickActions.voice', path: '/voice', color: 'from-violet-500 to-purple-600' },
  { icon: '📷', labelKey: 'quickActions.camera', path: '/camera', color: 'from-pink-500 to-rose-600' },
  { icon: '📋', labelKey: 'quickActions.clipboard', path: '/clipboard', color: 'from-amber-500 to-orange-600' },
  { icon: '📞', labelKey: 'quickActions.call', path: '/phone', color: 'from-green-500 to-emerald-600' },
  { icon: '💬', labelKey: 'quickActions.newChat', path: '/chat', color: 'from-blue-500 to-indigo-600' },
  { icon: '🔍', labelKey: 'quickActions.search', path: '/search', color: 'from-cyan-500 to-teal-600' },
];

/**
 * 全局语音助手悬浮按钮
 * 右下角悬浮，可拖拽，长按说话
 */
export default function VoiceAssistant() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 16, y: 100 }); // bottom-right offset
  const dragStartRef = useRef({ x: 0, y: 0 });
  const posStartRef = useRef({ x: 0, y: 0 });
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // 语音指令解析
  const parseVoiceCommand = useCallback((text: string): { action: string; target: string } => {
    const lower = text.toLowerCase();

    // 打电话
    if (lower.startsWith('打电话给') || lower.startsWith('call ')) {
      const target = text.replace(/^(打电话给|call\s+)/i, '').trim();
      return { action: 'call', target };
    }

    // 翻译
    if (lower.startsWith('帮我翻译') || lower.startsWith('翻译') || lower.startsWith('translate ')) {
      const target = text.replace(/^(帮我翻译|翻译|translate\s+)/i, '').trim();
      return { action: 'translate', target };
    }

    // 提醒
    if (lower.startsWith('提醒我') || lower.startsWith('remind ')) {
      const target = text.replace(/^(提醒我|remind\s+)/i, '').trim();
      return { action: 'remind', target };
    }

    // 打开模块
    if (lower.startsWith('打开') || lower.startsWith('open ')) {
      const target = text.replace(/^(打开|open\s+)/i, '').trim();
      return { action: 'open', target };
    }

    // 默认搜索
    return { action: 'search', target: text };
  }, []);

  // 处理语音识别结果
  const handleVoiceResult = useCallback((text: string) => {
    const { action, target } = parseVoiceCommand(text);

    switch (action) {
      case 'call':
        navigate(`/phone?contact=${encodeURIComponent(target)}`);
        break;
      case 'translate':
        navigate(`/chat?mode=translate&text=${encodeURIComponent(target)}`);
        break;
      case 'remind':
        navigate(`/life?tab=schedule&action=add&title=${encodeURIComponent(target)}`);
        break;
      case 'open':
        // 尝试匹配模块
        const moduleMap: Record<string, string> = {
          '对话': '/chat', 'chat': '/chat',
          '电话': '/phone', 'phone': '/phone',
          '相机': '/camera', 'camera': '/camera',
          '资料库': '/library/smart', 'library': '/library/smart',
          '设置': '/profile', 'settings': '/profile',
          '联动': '/integrations',
        };
        const route = moduleMap[target] || '/chat';
        navigate(route);
        break;
      default:
        navigate(`/chat?q=${encodeURIComponent(text)}`);
    }
  }, [navigate, parseVoiceCommand]);

  // 开始语音识别
  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      // 降级提示
      return;
    }

    setIsListening(true);

    const SpeechRecognitionAPI = (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) return;

    const recognition = new (SpeechRecognitionAPI as new () => SpeechRecognition)();
    recognition.lang = navigator.language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      handleVoiceResult(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [handleVoiceResult]);

  // 停止语音识别
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  // 拖拽处理
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    posStartRef.current = { ...position };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [position]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPosition({
      x: Math.max(0, Math.min(window.innerWidth - 56, posStartRef.current.x + dx)),
      y: Math.max(0, Math.min(window.innerHeight - 56, posStartRef.current.y + dy)),
    });
  }, [isDragging]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);

    // 吸附到右侧边缘
    setPosition((prev) => ({
      ...prev,
      x: window.innerWidth - 72,
    }));
  }, [isDragging]);

  // 点击切换面板
  const handleToggle = useCallback(() => {
    if (!isDragging) {
      setIsOpen((prev) => !prev);
    }
  }, [isDragging]);

  return (
    <>
      {/* 快捷操作面板 */}
      {isOpen && (
        <div
          className="fixed z-40 animate-fade-in"
          style={{
            right: '16px',
            bottom: `${window.innerHeight - position.y + 70}px`,
          }}
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/50 p-3 w-56">
            <h4 className="text-xs font-semibold text-slate-500 px-2 mb-2">{t('quickActions.title')}</h4>
            <div className="grid grid-cols-3 gap-2">
              {quickActions.map((action) => (
                <button
                  key={action.path}
                  onClick={() => {
                    navigate(action.path);
                    setIsOpen(false);
                  }}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-slate-100 transition-colors active:scale-95"
                >
                  <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-lg shadow-md`}>
                    {action.icon}
                  </span>
                  <span className="text-[10px] text-slate-600 font-medium">{t(action.labelKey)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 悬浮麦克风按钮 */}
      <button
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={handleToggle}
        onDoubleClick={isListening ? stopListening : startListening}
        className={`fixed z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all active:scale-90 ${
          isListening
            ? 'bg-gradient-to-br from-red-500 to-pink-600 animate-pulse scale-110'
            : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:shadow-indigo-300/50'
        }`}
        style={{
          right: '16px',
          bottom: `calc(100vh - ${position.y + 56}px)`,
        }}
        aria-label={isListening ? t('voice.listening') : t('quickActions.voice')}
      >
        {isListening ? (
          <div className="flex items-center gap-0.5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-white rounded-full animate-voice-bar"
                style={{
                  height: `${12 + Math.random() * 12}px`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        ) : (
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>
    </>
  );
}
