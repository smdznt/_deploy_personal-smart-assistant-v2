import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

type VoiceState = 'idle' | 'listening' | 'processing';

/**
 * 语音助手全屏页面
 * 支持语音交互和快捷指令
 */
export default function VoiceFullScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [state, setState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const waveRef = useRef<HTMLDivElement>(null);

  // 开始语音识别
  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      return;
    }

    setState('listening');
    setTranscript('');
    setInterimTranscript('');

    const SpeechRecognitionAPI = (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) return;

    const recognition = new (SpeechRecognitionAPI as new () => SpeechRecognition)();
    recognition.lang = navigator.language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let final = '';
      let interim = '';

      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      setTranscript(final);
      setInterimTranscript(interim);
    };

    recognition.onend = () => {
      setState('processing');
      // 模拟 AI 处理
      setTimeout(() => {
        setState('idle');
        const text = transcript || interimTranscript;
        if (text) {
          navigate(`/chat?q=${encodeURIComponent(text)}`);
        }
      }, 500);
    };

    recognition.onerror = () => {
      setState('idle');
    };

    recognitionRef.current = recognition;
    recognition.start();

    // 触觉反馈
    if (navigator.vibrate) navigator.vibrate(30);
  }, [navigate, transcript, interimTranscript]);

  // 停止语音识别
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setState('processing');
  }, []);

  // 快捷指令
  const quickCommands = [
    { icon: '📞', label: t('voice.commands.call'), example: t('voice.commands.call') + ' 张三' },
    { icon: '🌐', label: t('voice.commands.translate'), example: t('voice.commands.translate') + ' Hello World' },
    { icon: '⏰', label: t('voice.commands.remind'), example: t('voice.commands.remind') + ' 下午3点开会' },
    { icon: '🔍', label: t('voice.commands.search'), example: t('voice.commands.search') + ' 天气预报' },
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 z-50 flex flex-col">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between px-4 py-3 safe-top">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-white font-semibold">{t('voice.fullscreen.title', '语音助手')}</h1>
        <div className="w-10" />
      </div>

      {/* 中间语音区域 */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {/* 语音波纹动画 */}
        <div className="relative mb-8">
          {/* 外圈脉冲 */}
          {state === 'listening' && (
            <>
              <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping" style={{ animationDuration: '1.5s' }} />
              <div className="absolute -inset-4 rounded-full bg-indigo-500/10 animate-ping" style={{ animationDuration: '2s' }} />
            </>
          )}

          {/* 主按钮 */}
          <button
            onMouseDown={state === 'idle' ? startListening : undefined}
            onMouseUp={state === 'listening' ? stopListening : undefined}
            onTouchStart={state === 'idle' ? startListening : undefined}
            onTouchEnd={state === 'listening' ? stopListening : undefined}
            className={`relative w-32 h-32 rounded-full flex items-center justify-center transition-all ${
              state === 'listening'
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 scale-110 shadow-2xl shadow-indigo-500/30'
                : state === 'processing'
                ? 'bg-gradient-to-br from-amber-500 to-orange-600 animate-pulse'
                : 'bg-gradient-to-br from-indigo-600 to-purple-700 hover:scale-105 shadow-xl shadow-indigo-500/20'
            }`}
          >
            {state === 'listening' ? (
              <div ref={waveRef} className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-white rounded-full animate-voice-bar"
                    style={{
                      height: `${16 + Math.random() * 24}px`,
                      animationDelay: `${i * 0.15}s`,
                    }}
                  />
                ))}
              </div>
            ) : state === 'processing' ? (
              <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </button>
        </div>

        {/* 状态文字 */}
        <p className={`text-lg font-medium mb-2 ${
          state === 'listening' ? 'text-indigo-300' : state === 'processing' ? 'text-amber-300' : 'text-slate-400'
        }`}>
          {state === 'idle' ? t('voice.tapToSpeak', '点击说话') : state === 'listening' ? t('voice.listening') : t('voice.processing')}
        </p>

        {/* 识别结果 */}
        {(transcript || interimTranscript) && (
          <div className="mt-4 max-w-md text-center">
            <p className="text-white text-lg leading-relaxed">
              {transcript}
              <span className="text-indigo-300/70">{interimTranscript}</span>
            </p>
          </div>
        )}
      </div>

      {/* 底部快捷指令 */}
      <div className="px-4 pb-8 safe-bottom">
        <div className="grid grid-cols-2 gap-3">
          {quickCommands.map((cmd) => (
            <button
              key={cmd.example}
              onClick={() => navigate(`/chat?q=${encodeURIComponent(cmd.example)}`)}
              className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <span className="text-xl">{cmd.icon}</span>
              <span className="text-xs text-white/70 text-left">{cmd.example}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
