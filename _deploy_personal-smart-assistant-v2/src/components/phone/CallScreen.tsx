import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatMessage } from '../../services/phoneAI';
import CallTimer from './CallTimer';
import WaveAnimation from './WaveAnimation';

interface CallScreenProps {
  duration: number;
  isMuted: boolean;
  isSpeaker: boolean;
  isAISpeaking: boolean;
  isUserSpeaking: boolean;
  messages: ChatMessage[];
  aiAvatar: string;
  aiRoleName: string;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
  onEndCall: () => void;
}

export default function CallScreen({
  duration,
  isMuted,
  isSpeaker,
  isAISpeaking,
  isUserSpeaking,
  messages,
  aiAvatar,
  aiRoleName,
  onToggleMute,
  onToggleSpeaker,
  onEndCall,
}: CallScreenProps) {
  const { t } = useTranslation();
  const [showSubtitles, setShowSubtitles] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-4">
        <CallTimer duration={duration} isActive={true} />
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 uppercase tracking-wider">
            {t('phone.call.connected')}
          </span>
          <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 -mt-8">
        {/* AI Avatar */}
        <div className="relative mb-6">
          <div
            className={`w-32 h-32 rounded-full flex items-center justify-center text-6xl transition-all duration-500 ${
              isAISpeaking
                ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-xl shadow-blue-500/30 scale-105'
                : 'bg-gradient-to-br from-slate-700 to-slate-800 shadow-lg'
            }`}
          >
            {aiAvatar}
          </div>
          <WaveAnimation isActive={isAISpeaking} type="ai" />
        </div>

        {/* AI Role Name */}
        <h2 className="text-xl font-semibold text-white mb-1">{aiRoleName}</h2>
        <p className="text-sm text-slate-400 mb-6">{t('phone.call.connected')}</p>

        {/* User Voice Indicator */}
        <div className="mb-8">
          <WaveAnimation isActive={isUserSpeaking && !isMuted} type="user" />
          {isMuted && (
            <p className="text-xs text-amber-400 text-center mt-1">{t('phone.call.mute')}</p>
          )}
        </div>

        {/* Latest message preview */}
        {messages.length > 0 && (
          <div className="w-full max-w-sm">
            <div
              className={`text-center text-sm px-4 py-2 rounded-xl backdrop-blur-sm ${
                messages[messages.length - 1].sender === 'ai'
                  ? 'bg-blue-500/10 text-blue-200 border border-blue-500/20'
                  : 'bg-green-500/10 text-green-200 border border-green-500/20'
              }`}
            >
              {messages[messages.length - 1].text.length > 60
                ? messages[messages.length - 1].text.slice(0, 60) + '...'
                : messages[messages.length - 1].text}
            </div>
          </div>
        )}
      </div>

      {/* Subtitle Panel */}
      {showSubtitles && (
        <div className="mx-4 mb-4 max-h-48 overflow-y-auto bg-slate-800/60 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4 space-y-2">
          <h4 className="text-xs font-medium text-slate-400 mb-2">{t('phone.subtitle')}</h4>
          {messages.map((msg) => (
            <div key={msg.id} className="flex gap-2 text-sm">
              <span className={msg.sender === 'ai' ? 'text-blue-400' : 'text-green-400'}>
                {msg.sender === 'ai' ? '🤖' : '🎤'}
              </span>
              <span className="text-slate-200">{msg.text}</span>
            </div>
          ))}
          {messages.length === 0 && (
            <p className="text-xs text-slate-500 text-center">...</p>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="px-6 pb-8 pt-4">
        <div className="flex items-center justify-center gap-4">
          {/* Mute */}
          <button
            onClick={onToggleMute}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all ${
              isMuted
                ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                : 'bg-slate-700/50 border border-slate-600/30 text-slate-300 hover:bg-slate-700'
            }`}
            title={isMuted ? t('phone.call.unmute') : t('phone.call.mute')}
          >
            {isMuted ? '🔇' : '🔈'}
          </button>

          {/* Speaker */}
          <button
            onClick={onToggleSpeaker}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all ${
              isSpeaker
                ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
                : 'bg-slate-700/50 border border-slate-600/30 text-slate-300 hover:bg-slate-700'
            }`}
            title={t('phone.call.speaker')}
          >
            {isSpeaker ? '🔊' : '🔉'}
          </button>

          {/* Subtitles toggle */}
          <button
            onClick={() => setShowSubtitles(!showSubtitles)}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all ${
              showSubtitles
                ? 'bg-purple-500/20 border border-purple-500/40 text-purple-300'
                : 'bg-slate-700/50 border border-slate-600/30 text-slate-300 hover:bg-slate-700'
            }`}
            title={t('phone.subtitle')}
          >
            💬
          </button>

          {/* Hang Up */}
          <button
            onClick={onEndCall}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-2xl text-white shadow-lg shadow-red-500/30 hover:shadow-red-500/50 hover:scale-105 active:scale-95 transition-all"
            title={t('phone.call.hangUp')}
          >
            📞
          </button>
        </div>
      </div>
    </div>
  );
}
