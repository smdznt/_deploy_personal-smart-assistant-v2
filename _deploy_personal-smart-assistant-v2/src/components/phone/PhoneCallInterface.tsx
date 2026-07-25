import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePhoneCall } from '../../hooks/usePhoneCall';
import { aiRoles, checkSpeechSupport } from '../../services/phoneAI';
import DialScreen from './DialScreen';
import CallScreen from './CallScreen';
import CallSummary from './CallSummary';

export default function PhoneCallInterface() {
  const { t } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedScenario, setSelectedScenario] = useState('free');
  const [selectedRole, setSelectedRole] = useState('friend');

  const {
    phase,
    messages,
    duration,
    isMuted,
    isSpeaker,
    isAISpeaking,
    isUserSpeaking,
    corrections,
    scores,
    startCall,
    endCall,
    toggleMute,
    toggleSpeaker,
  } = usePhoneCall({
    scenario: selectedScenario,
    role: selectedRole,
    language: selectedLanguage,
  });

  const support = checkSpeechSupport();
  const role = aiRoles.find((r) => r.id === selectedRole) || aiRoles[0];

  // Show unsupported warning
  if (!support.recognition && !support.synthesis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-4xl mb-4">
            ⚠️
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            {t('phone.permission.notSupported')}
          </h2>
          <p className="text-slate-400 text-sm">
            Please use a modern browser (Chrome, Edge, Safari) with microphone access enabled.
          </p>
        </div>
      </div>
    );
  }

  // Dialing transition
  if (phase === 'dialing') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-indigo-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-5xl animate-pulse shadow-xl shadow-blue-500/20 mb-6">
            {role.avatar}
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">{t('phone.call.dialing')}</h2>
          <p className="text-slate-400 text-sm">{t('phone.call.connecting')}</p>
          <div className="flex justify-center gap-1 mt-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active call
  if (phase === 'active') {
    return (
      <CallScreen
        duration={duration}
        isMuted={isMuted}
        isSpeaker={isSpeaker}
        isAISpeaking={isAISpeaking}
        isUserSpeaking={isUserSpeaking}
        messages={messages}
        aiAvatar={role.avatar}
        aiRoleName={t(role.name)}
        onToggleMute={toggleMute}
        onToggleSpeaker={toggleSpeaker}
        onEndCall={endCall}
      />
    );
  }

  // Call ended
  if (phase === 'ended') {
    return (
      <CallSummary
        duration={duration}
        messages={messages}
        scores={scores}
        corrections={corrections}
        onCallAgain={startCall}
        onBack={() => window.history.back()}
      />
    );
  }

  // Setup / Dial screen (default)
  return (
    <DialScreen
      selectedLanguage={selectedLanguage}
      selectedScenario={selectedScenario}
      selectedRole={selectedRole}
      onLanguageChange={setSelectedLanguage}
      onScenarioChange={setSelectedScenario}
      onRoleChange={setSelectedRole}
      onStartCall={startCall}
    />
  );
}
