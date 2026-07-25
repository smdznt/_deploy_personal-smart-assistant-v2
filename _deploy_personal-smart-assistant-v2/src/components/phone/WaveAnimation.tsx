interface WaveAnimationProps {
  isActive: boolean;
  type?: 'ai' | 'user';
}

export default function WaveAnimation({ isActive, type = 'user' }: WaveAnimationProps) {
  if (type === 'ai') {
    return (
      <div className="absolute inset-0 pointer-events-none">
        {isActive && (
          <>
            <div className="absolute inset-0 rounded-full border-2 border-blue-400/40 animate-ping" style={{ animationDuration: '1.5s' }} />
            <div className="absolute -inset-3 rounded-full border border-blue-400/20 animate-ping" style={{ animationDuration: '2s' }} />
            <div className="absolute -inset-6 rounded-full border border-purple-400/10 animate-ping" style={{ animationDuration: '2.5s' }} />
          </>
        )}
        {!isActive && (
          <div className="absolute inset-0 rounded-full border border-slate-600/30" />
        )}
      </div>
    );
  }

  // User voice waveform bars
  return (
    <div className="flex items-center justify-center gap-0.5 h-8">
      {isActive ? (
        Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="w-1 rounded-full bg-gradient-to-t from-green-400 to-emerald-300"
            style={{
              height: `${20 + Math.random() * 60}%`,
              animation: `waveBar 0.8s ease-in-out ${i * 0.05}s infinite alternate`,
            }}
          />
        ))
      ) : (
        Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="w-1 h-1 rounded-full bg-slate-500"
          />
        ))
      )}
      <style>{`
        @keyframes waveBar {
          0% { transform: scaleY(0.3); }
          100% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
