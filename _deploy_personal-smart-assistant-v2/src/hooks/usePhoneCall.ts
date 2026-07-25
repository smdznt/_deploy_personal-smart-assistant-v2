/**
 * usePhoneCall Hook
 * Manages phone call state, speech recognition, and speech synthesis
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  ChatMessage,
  CallHistoryItem,
  getLangTag,
  checkSpeechSupport,
  getAIResponse,
  resetResponseIndex,
  generateCorrections,
  generateScores,
  loadCallHistory,
  saveCallHistory,
} from '../services/phoneAI';

export type CallPhase = 'setup' | 'dialing' | 'active' | 'ended';

interface UsePhoneCallOptions {
  scenario: string;
  role: string;
  language: string;
}

interface UsePhoneCallReturn {
  phase: CallPhase;
  messages: ChatMessage[];
  duration: number;
  isMuted: boolean;
  isSpeaker: boolean;
  isAISpeaking: boolean;
  isUserSpeaking: boolean;
  isSupported: { recognition: boolean; synthesis: boolean };
  corrections: { original: string; corrected: string; explanation: string }[];
  scores: { fluency: number; vocabulary: number; grammar: number; overall: number } | null;
  startCall: () => void;
  endCall: () => void;
  toggleMute: () => void;
  toggleSpeaker: () => void;
  history: CallHistoryItem[];
  deleteHistoryItem: (id: string) => void;
  reloadHistory: () => void;
}

export function usePhoneCall(options: UsePhoneCallOptions): UsePhoneCallReturn {
  const { scenario, role, language } = options;

  const [phase, setPhase] = useState<CallPhase>('setup');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [corrections, setCorrections] = useState<
    { original: string; corrected: string; explanation: string }[]
  >([]);
  const [scores, setScores] = useState<{
    fluency: number;
    vocabulary: number;
    grammar: number;
    overall: number;
  } | null>(null);
  const [history, setHistory] = useState<CallHistoryItem[]>([]);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const aiTurnRef = useRef<boolean>(true);
  const isListeningRef = useRef<boolean>(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const isSupported = checkSpeechSupport();

  // Load history on mount
  useEffect(() => {
    setHistory(loadCallHistory());
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const startTimer = useCallback(() => {
    setDuration(0);
    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const speakAI = useCallback(
    (text: string) => {
      if (!isSupported.synthesis) return;
      const synth = window.speechSynthesis;
      synthRef.current = synth;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getLangTag(language);
      utterance.rate = 0.9;
      utterance.pitch = 1.0;

      // Try to find a voice matching the language
      const voices = synth.getVoices();
      const langTag = getLangTag(language);
      const matchingVoice = voices.find((v) => v.lang.startsWith(langTag.split('-')[0]));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onstart = () => setIsAISpeaking(true);
      utterance.onend = () => {
        setIsAISpeaking(false);
        // After AI speaks, start listening for user
        startListening();
      };
      utterance.onerror = () => {
        setIsAISpeaking(false);
        startListening();
      };

      synth.cancel();
      synth.speak(utterance);
    },
    [language, isSupported.synthesis]
  );

  const processUserInput = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}-user`,
        sender: 'user',
        text: text.trim(),
        timestamp: Date.now(),
        lang: language,
      };

      setMessages((prev) => [...prev, userMsg]);

      // Get AI response after a short delay
      setTimeout(() => {
        const aiText = getAIResponse(scenario, language);
        const aiMsg: ChatMessage = {
          id: `msg-${Date.now()}-ai`,
          sender: 'ai',
          text: aiText,
          timestamp: Date.now(),
          lang: language,
        };
        setMessages((prev) => [...prev, aiMsg]);
        speakAI(aiText);
      }, 800);
    },
    [scenario, language, speakAI]
  );

  const startListening = useCallback(() => {
    if (!isSupported.recognition || isListeningRef.current) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = getLangTag(language);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListeningRef.current = true;
      setIsUserSpeaking(true);
    };

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (event.results[event.results.length - 1].isFinal) {
        processUserInput(transcript);
      }
    };

    recognition.onerror = () => {
      isListeningRef.current = false;
      setIsUserSpeaking(false);
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      setIsUserSpeaking(false);
    };

    recognitionRef.current = recognition;

    // Delay starting to avoid overlap with AI speech
    setTimeout(() => {
      try {
        recognition.start();
      } catch {
        // Recognition might already be running
      }
    }, 300);
  }, [language, isSupported.recognition, processUserInput]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      isListeningRef.current = false;
    }
    setIsUserSpeaking(false);
  }, []);

  const startCall = useCallback(() => {
    resetResponseIndex();
    setMessages([]);
    setCorrections([]);
    setScores(null);
    setDuration(0);
    setIsMuted(false);
    setIsSpeaker(false);
    setPhase('dialing');

    // Simulate dialing delay
    setTimeout(() => {
      setPhase('active');
      startTimer();

      // AI speaks first greeting
      const greeting = getAIResponse(scenario, language);
      const greetingMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        sender: 'ai',
        text: greeting,
        timestamp: Date.now(),
        lang: language,
      };
      setMessages((prev) => [...prev, greetingMsg]);

      // Speak the greeting
      setTimeout(() => {
        speakAI(greeting);
      }, 500);
    }, 2000);
  }, [scenario, language, startTimer, speakAI]);

  const endCall = useCallback(() => {
    setPhase('ended');
    stopTimer();
    stopListening();
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsAISpeaking(false);

    // Calculate scores and corrections
    setMessages((currentMessages) => {
      const newScores = generateScores(currentMessages);
      const newCorrections = generateCorrections(currentMessages, language);
      setScores(newScores);
      setCorrections(newCorrections);

      // Save to history
      const historyItem: CallHistoryItem = {
        id: `call-${Date.now()}`,
        scenario,
        role,
        language,
        duration,
        messages: currentMessages,
        scores: newScores,
        corrections: newCorrections,
        createdAt: Date.now(),
      };

      const currentHistory = loadCallHistory();
      saveCallHistory([historyItem, ...currentHistory]);
      setHistory([historyItem, ...currentHistory]);

      return currentMessages;
    });
  }, [scenario, role, language, duration, stopTimer, stopListening]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      if (!prev) {
        // Muting - stop listening
        stopListening();
      } else {
        // Unmuting - restart listening if in active phase
        if (phase === 'active' && !isAISpeaking) {
          startListening();
        }
      }
      return !prev;
    });
  }, [phase, isAISpeaking, stopListening, startListening]);

  const toggleSpeaker = useCallback(() => {
    setIsSpeaker((prev) => !prev);
  }, []);

  const deleteHistoryItem = useCallback((id: string) => {
    const current = loadCallHistory();
    const filtered = current.filter((item) => item.id !== id);
    saveCallHistory(filtered);
    setHistory(filtered);
  }, []);

  const reloadHistory = useCallback(() => {
    setHistory(loadCallHistory());
  }, []);

  return {
    phase,
    messages,
    duration,
    isMuted,
    isSpeaker,
    isAISpeaking,
    isUserSpeaking,
    isSupported,
    corrections,
    scores,
    startCall,
    endCall,
    toggleMute,
    toggleSpeaker,
    history,
    deleteHistoryItem,
    reloadHistory,
  };
}

export default usePhoneCall;
