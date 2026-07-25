import { useEffect, useState } from 'react';

interface CallTimerProps {
  duration: number;
  isActive: boolean;
}

export default function CallTimer({ duration, isActive }: CallTimerProps) {
  const [display, setDisplay] = useState('00:00');

  useEffect(() => {
    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    setDisplay(
      `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    );
  }, [duration]);

  if (!isActive) return null;

  return (
    <div className="flex items-center gap-2 text-white/80">
      <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse" />
      <span className="text-sm font-mono tracking-wider">{display}</span>
    </div>
  );
}
