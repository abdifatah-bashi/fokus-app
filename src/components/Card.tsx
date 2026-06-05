import React from 'react';
import { Clock, CheckCircle2, Play } from 'lucide-react';
import type { Card as CardType } from '../types';

interface CardProps {
  card: CardType;
  isActiveTimerCard: boolean;
  onCardClick: (cardId: string) => void;
  onStartTimer: (e: React.MouseEvent, cardId: string) => void;
  onDragStart: (e: React.DragEvent, cardId: string) => void;
}

export const Card: React.FC<CardProps> = ({
  card,
  isActiveTimerCard,
  onCardClick,
  onStartTimer,
  onDragStart,
}) => {
  const formatTime = (minutes: number) => {
    if (minutes <= 0) return '0m';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins.toString().padStart(2, '0')}m`;
    }
    return `${mins}m`;
  };

  // Tag color mapping
  const getTagStyles = (tag: string) => {
    const t = tag.toUpperCase();
    switch (t) {
      case 'STRATEGY':
        return 'bg-slate-100 text-slate-700 border border-slate-200/50';
      case 'DESIGN':
        return 'bg-violet-50 text-violet-700 border border-violet-100';
      case 'DEVELOPMENT':
        return 'bg-sky-50 text-sky-700 border border-sky-100';
      case 'MARKETING':
        return 'bg-amber-50 text-amber-700 border border-amber-100';
      case 'CONCEPT':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-200/50';
    }
  };

  const isDoing = card.columnId === 'col-2';
  const isDone = card.columnId === 'col-3';

  // Base layout styles
  let statusBorder = 'border-slate-100';
  let cardBg = 'bg-white/95';

  if (isDoing) {
    statusBorder = isActiveTimerCard ? 'border-orange-500/55' : 'border-slate-100';
    cardBg = 'bg-white/95';
  } else if (isDone) {
    statusBorder = 'border-slate-100';
    cardBg = 'bg-slate-50/70 opacity-90';
  }

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, card.id)}
      onClick={() => onCardClick(card.id)}
      className={`glass-card p-4 rounded-2xl flex flex-col gap-3 relative cursor-grab active:cursor-grabbing border ${statusBorder} ${cardBg} select-none group`}
    >
      {/* Top Tag & Actions */}
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md ${getTagStyles(card.tag)}`}>
          {card.tag}
        </span>

        {/* Status specific indicators */}
        <div className="flex items-center gap-1.5">
          {isDoing && (
            <button
              onClick={(e) => onStartTimer(e, card.id)}
              className={`p-1 rounded-full transition-all cursor-pointer ${
                isActiveTimerCard 
                  ? 'bg-orange-500 text-white pulse-timer' 
                  : 'bg-orange-50 hover:bg-orange-100 text-[#c2410c]'
              }`}
              title={isActiveTimerCard ? 'Active in Timer' : 'Link and start Pomodoro'}
            >
              {isActiveTimerCard ? (
                <Clock className="w-3 h-3 animate-spin [animation-duration:10s]" />
              ) : (
                <Play className="w-3 h-3 fill-[#c2410c] stroke-none" />
              )}
            </button>
          )}
          {isDone && (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 stroke-[2.5]" />
          )}
        </div>
      </div>

      {/* Card Title & optional indicators */}
      <div className="flex flex-col gap-1">
        <h4 className="text-[14px] font-bold text-slate-800 leading-snug group-hover:text-slate-950 transition-colors">
          {card.title}
        </h4>
        {card.description && (
          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-relaxed font-medium">
            {card.description}
          </p>
        )}
      </div>

      {/* Progress Bar for Doing (mockup styling) */}
      {isDoing && (
        <div className="w-full flex flex-col gap-1 mt-1">
          {/* Subtle custom rust progress line */}
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#c2410c] rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, Math.max(15, (card.timeTrackedMinutes / 240) * 100))}%` }} 
            />
          </div>
        </div>
      )}

      {/* Card Footer: Tracked Time */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-1">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="text-xs font-semibold text-slate-500">{formatTime(card.timeTrackedMinutes)}</span>
        </div>

        {/* Optional simulated avatar for design completeness */}
        <div className="flex -space-x-1 overflow-hidden">
          <img
            className="inline-block h-5.5 w-5.5 rounded-full ring-2 ring-white"
            src={`https://images.unsplash.com/photo-${
              card.tag === 'DEVELOPMENT' 
                ? '1534528741775-53994a69daeb' 
                : card.tag === 'DESIGN' 
                  ? '1507003211169-0a1dd7228f2d' 
                  : '1494790108377-be9c29b29330'
            }?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80`}
            alt="Assignee"
            onError={(e) => {
              // Fallback if unsplash changes or off-line
              e.currentTarget.src = `https://api.dicebear.com/7.x/initials/svg?seed=${card.tag}&backgroundColor=0f172a&textColor=ffffff`;
            }}
          />
        </div>
      </div>
    </div>
  );
};
