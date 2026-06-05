import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Settings, Volume2, ChevronDown, ChevronUp } from 'lucide-react';
import type { Card } from '../types';

interface PomodoroTimerProps {
  cards: Card[];
  activeCardId: string | null;
  onSelectActiveCard: (cardId: string | null) => void;
  onLogTime: (cardId: string, minutes: number) => void;
  // Global timer state hoisted to App
  isRunning: boolean;
  setIsRunning: (run: boolean) => void;
  timeRemaining: number;
  setTimeRemaining: (time: number | ((prev: number) => number)) => void;
  mode: 'work' | 'break';
  setMode: (mode: 'work' | 'break') => void;
  workDuration: number;
  setWorkDuration: (dur: number) => void;
  breakDuration: number;
  setBreakDuration: (dur: number) => void;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  cards,
  activeCardId,
  onSelectActiveCard,
  onLogTime,
  isRunning,
  setIsRunning,
  timeRemaining,
  setTimeRemaining,
  mode,
  setMode,
  workDuration,
  setWorkDuration,
  breakDuration,
  setBreakDuration,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [showSettings, setShowSettings] = useState(false);


  // Play premium synthesized chime
  const playSynthesizedChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;

      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.25, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };

      // C-major arpeggio: C5, E5, G5, C6
      playTone(523.25, now, 0.5);
      playTone(659.25, now + 0.12, 0.5);
      playTone(783.99, now + 0.24, 0.5);
      playTone(1046.50, now + 0.36, 0.7);
    } catch (e) {
      console.error('Failed to play synthesized chime:', e);
    }
  };

  // Timer Tick Effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Timer finished
            setIsRunning(false);
            playSynthesizedChime();

            // Auto log time to linked card
            if (mode === 'work' && activeCardId) {
              onLogTime(activeCardId, workDuration);
            }

            // Switch Mode
            const nextMode = mode === 'work' ? 'break' : 'work';
            setMode(nextMode);
            return (nextMode === 'work' ? workDuration : breakDuration) * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, activeCardId, workDuration, breakDuration]);

  // Handle manual settings updates
  const handleDurationChange = (type: 'work' | 'break', value: string) => {
    const val = parseInt(value) || 1;
    if (type === 'work') {
      setWorkDuration(val);
      if (mode === 'work') {
        setTimeRemaining(val * 60);
        setIsRunning(false);
      }
    } else {
      setBreakDuration(val);
      if (mode === 'break') {
        setTimeRemaining(val * 60);
        setIsRunning(false);
      }
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeRemaining((mode === 'work' ? workDuration : breakDuration) * 60);
  };

  const handleSkip = () => {
    setIsRunning(false);
    const nextMode = mode === 'work' ? 'break' : 'work';
    setMode(nextMode);
    setTimeRemaining((nextMode === 'work' ? workDuration : breakDuration) * 60);
  };

  // SVG ring configurations
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const totalSeconds = (mode === 'work' ? workDuration : breakDuration) * 60;
  const strokeDashoffset = totalSeconds > 0 
    ? circumference - (timeRemaining / totalSeconds) * circumference 
    : 0;

  // Format countdown string
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Filter only TODO and DOING cards for linkage
  const linkableCards = cards.filter(c => c.columnId !== 'col-3');

  return (
    <div className={`fixed bottom-6 right-6 glass-modal rounded-3xl transition-all duration-300 border border-slate-200/50 shadow-2xl flex flex-col z-40 select-none ${
      isMinimized ? 'w-48 p-3' : 'w-80 p-5'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100/50 mb-3">
        <div className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${mode === 'work' ? 'bg-[#c2410c] pulse-timer' : 'bg-emerald-500'}`} />
          <span className="text-xs font-extrabold text-slate-800 tracking-wide uppercase">
            {mode === 'work' ? 'Deep Work' : 'Break Time'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => playSynthesizedChime()}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            title="Test sound"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            {isMinimized ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Minimized Layout */}
      {isMinimized ? (
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-slate-800 tracking-tight">{formatTime(timeRemaining)}</span>
          <div className="flex gap-1">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className="p-1.5 rounded-lg bg-[#c2410c]/5 text-[#c2410c] hover:bg-[#c2410c]/10 cursor-pointer"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-[#c2410c] stroke-none" />}
            </button>
            <button
              onClick={handleSkip}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Full Layout */
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-5 justify-between">
            {/* Visual Circular Timer */}
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  className="stroke-slate-100"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  className={`transition-all duration-300 ${
                    mode === 'work' ? 'stroke-[#c2410c]' : 'stroke-emerald-500'
                  }`}
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[16px] font-extrabold text-slate-800 tracking-tight">
                {formatTime(timeRemaining)}
              </span>
            </div>

            {/* Timer Controls */}
            <div className="flex flex-col gap-2 w-full">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRunning(!isRunning)}
                  className={`flex-1 py-2 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                    isRunning 
                      ? 'bg-slate-800 hover:bg-slate-900' 
                      : 'bg-[#c2410c] hover:bg-[#a1350a]'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white stroke-none" />
                      <span>Focus</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="flex-1 py-1.5 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-500 hover:text-slate-700 text-[10px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
                <button
                  onClick={handleSkip}
                  className="flex-1 py-1.5 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-500 hover:text-slate-700 text-[10px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
                  title="Skip session"
                >
                  <SkipForward className="w-3 h-3" />
                  <span>Skip</span>
                </button>
              </div>
            </div>
          </div>

          {/* Linked Task Selector */}
          <div className="flex flex-col gap-1.5 border-t border-slate-100/50 pt-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Link Active Task</span>
            <select
              value={activeCardId || ''}
              onChange={(e) => onSelectActiveCard(e.target.value || null)}
              className="glass-input text-xs font-bold text-slate-700 p-2.5 rounded-xl cursor-pointer outline-none w-full"
            >
              <option value="">-- No Linked Task --</option>
              {linkableCards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.title} ({card.tag})
                </option>
              ))}
            </select>
          </div>

          {/* Settings button & settings sub-form */}
          <div className="border-t border-slate-100/50 pt-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Interval Customizer</span>
            </button>

            {showSettings && (
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-dashed border-slate-100">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Work (min)</label>
                  <input
                    type="number"
                    min="1"
                    value={workDuration}
                    onChange={(e) => handleDurationChange('work', e.target.value)}
                    className="glass-input text-xs font-bold p-1.5 rounded-lg w-full text-slate-700 text-center"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">Break (min)</label>
                  <input
                    type="number"
                    min="1"
                    value={breakDuration}
                    onChange={(e) => handleDurationChange('break', e.target.value)}
                    className="glass-input text-xs font-bold p-1.5 rounded-lg w-full text-slate-700 text-center"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
