import { useTranslation } from 'react-i18next';
import { ChatMessage } from '../../services/phoneAI';

interface CallSummaryProps {
  duration: number;
  messages: ChatMessage[];
  scores: { fluency: number; vocabulary: number; grammar: number; overall: number } | null;
  corrections: { original: string; corrected: string; explanation: string }[];
  onCallAgain: () => void;
  onBack: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const getColor = (v: number) => {
    if (v >= 80) return 'from-green-400 to-emerald-500';
    if (v >= 60) return 'from-yellow-400 to-amber-500';
    return 'from-red-400 to-rose-500';
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="text-white font-medium">{value}</span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${getColor(value)} transition-all duration-1000`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function CallSummary({
  duration,
  messages,
  scores,
  corrections,
  onCallAgain,
  onBack,
}: CallSummaryProps) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-4 overflow-y-auto">
      <div className="max-w-lg mx-auto space-y-6 pt-8 pb-8">
        {/* Header */}
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-3xl mb-4 border border-slate-600/50">
            📞
          </div>
          <h1 className="text-2xl font-bold text-white">{t('phone.call.ended')}</h1>
          <p className="text-slate-400 mt-1">
            {t('phone.call.duration')}: {formatDuration(duration)}
          </p>
        </div>

        {/* Overall Score */}
        {scores && (
          <div className="bg-slate-800/80 backdrop-blur rounded-2xl border border-slate-700/50 p-6">
            <div className="text-center mb-4">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {scores.overall}
              </div>
              <p className="text-sm text-slate-400">{t('phone.summary.overallScore')}</p>
            </div>
            <div className="space-y-3">
              <ScoreBar label={t('phone.summary.fluency')} value={scores.fluency} />
              <ScoreBar label={t('phone.summary.vocabulary')} value={scores.vocabulary} />
              <ScoreBar label={t('phone.summary.grammar')} value={scores.grammar} />
            </div>
          </div>
        )}

        {/* Corrections */}
        <div className="bg-slate-800/80 backdrop-blur rounded-2xl border border-slate-700/50 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            📝 {t('phone.summary.corrections')}
          </h3>
          {corrections.length === 0 ? (
            <p className="text-center text-green-400 py-4">
              ✨ {t('phone.summary.noErrors')}
            </p>
          ) : (
            <div className="space-y-3">
              {corrections.map((c, i) => (
                <div key={i} className="bg-slate-900/50 rounded-lg p-3 space-y-1">
                  <p className="text-sm text-red-300 line-through">{c.original}</p>
                  <p className="text-sm text-green-300">→ {c.corrected}</p>
                  <p className="text-xs text-slate-400">{c.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transcript */}
        <div className="bg-slate-800/80 backdrop-blur rounded-2xl border border-slate-700/50 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            💬 {t('phone.summary.transcript')}
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
            {messages.map((msg) => (
              <div key={msg.id} className="flex gap-2">
                <span className="text-sm shrink-0">
                  {msg.sender === 'ai' ? '🤖' : '🎤'}
                </span>
                <div
                  className={`text-sm px-3 py-1.5 rounded-lg ${
                    msg.sender === 'ai'
                      ? 'bg-blue-500/10 text-blue-200 border border-blue-500/20'
                      : 'bg-green-500/10 text-green-200 border border-green-500/20'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <p className="text-center text-slate-500 text-sm">—</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="flex-1 py-3 rounded-xl bg-slate-700/50 border border-slate-600/30 text-slate-300 font-medium hover:bg-slate-700 transition-all"
          >
            {t('phone.call.back')}
          </button>
          <button
            onClick={onCallAgain}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium shadow-lg shadow-green-500/20 hover:shadow-green-500/40 transition-all"
          >
            {t('phone.call.callBack')}
          </button>
        </div>
      </div>
    </div>
  );
}
