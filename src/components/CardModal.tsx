import React, { useState, useEffect } from 'react';
import { X, Clock, Trash2, Tag, Layout } from 'lucide-react';
import type { Card, Column } from '../types';

interface CardModalProps {
  card: Card;
  columns: Column[];
  onClose: () => void;
  onUpdateCard: (updatedCard: Card) => void;
  onDeleteCard: (cardId: string) => void;
}

export const CardModal: React.FC<CardModalProps> = ({
  card,
  columns,
  onClose,
  onUpdateCard,
  onDeleteCard,
}) => {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [columnId, setColumnId] = useState(card.columnId);
  const [tag, setTag] = useState(card.tag);

  // Manual time log inputs
  const [logHours, setLogHours] = useState('');
  const [logMinutes, setLogMinutes] = useState('');

  const tagOptions = ['STRATEGY', 'DESIGN', 'DEVELOPMENT', 'MARKETING', 'CONCEPT'];

  // Keep state synced with prop changes
  useEffect(() => {
    setTitle(card.title);
    setDescription(card.description);
    setColumnId(card.columnId);
    setTag(card.tag);
  }, [card]);

  const handleSave = () => {
    onUpdateCard({
      ...card,
      title: title.trim() || card.title,
      description: description.trim(),
      columnId,
      tag,
    });
  };

  const handleLogManualTime = (minutesToAdd: number) => {
    if (minutesToAdd <= 0) return;
    const updated = {
      ...card,
      timeTrackedMinutes: card.timeTrackedMinutes + minutesToAdd,
    };
    onUpdateCard(updated);
    // Visual log feedback
    setLogHours('');
    setLogMinutes('');
  };

  const handleCustomTimeLog = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseInt(logHours) || 0;
    const m = parseInt(logMinutes) || 0;
    const totalMins = h * 60 + m;
    if (totalMins > 0) {
      handleLogManualTime(totalMins);
    }
  };

  const formatTotalTime = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}h ${mins}m`;
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Backdrop Closer */}
      <div className="absolute inset-0 cursor-default" onClick={() => { handleSave(); onClose(); }} />

      {/* Modal content */}
      <div className="glass-modal w-full max-w-lg rounded-3xl p-6 relative z-10 flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#c2410c]">
            <Clock className="w-5 h-5" />
            <h2 className="text-lg font-extrabold text-slate-800 m-0">Task Details</h2>
          </div>
          <button
            onClick={() => { handleSave(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex flex-col gap-5">
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              className="glass-input text-sm font-semibold px-4 py-3 rounded-2xl w-full text-slate-800"
              placeholder="Task title..."
            />
          </div>

          {/* Status (Column) & Tag side-by-side */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layout className="w-3.5 h-3.5 text-slate-400" />
                <span>Column</span>
              </label>
              <select
                value={columnId}
                onChange={(e) => {
                  setColumnId(e.target.value);
                  // Trigger direct save
                  onUpdateCard({
                    ...card,
                    columnId: e.target.value,
                    title: title.trim() || card.title,
                    description: description.trim(),
                    tag,
                  });
                }}
                className="glass-input text-xs font-bold text-slate-700 p-3 rounded-2xl cursor-pointer outline-none w-full"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>Tag</span>
              </label>
              <select
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
                  // Trigger direct save
                  onUpdateCard({
                    ...card,
                    tag: e.target.value,
                    title: title.trim() || card.title,
                    description: description.trim(),
                    columnId,
                  });
                }}
                className="glass-input text-xs font-bold text-slate-700 p-3 rounded-2xl cursor-pointer outline-none w-full"
              >
                {tagOptions.map((tagOpt) => (
                  <option key={tagOpt} value={tagOpt}>
                    {tagOpt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleSave}
              rows={3}
              className="glass-input text-xs font-medium px-4 py-3.5 rounded-2xl w-full text-slate-700 resize-none leading-relaxed"
              placeholder="What is this task about?"
            />
          </div>

          {/* Time Tracking Section */}
          <div className="border-t border-slate-100 pt-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Time Tracked</span>
              <span className="text-sm font-extrabold text-slate-800 bg-[#c2410c]/5 px-3 py-1 rounded-full border border-[#c2410c]/10">
                {formatTotalTime(card.timeTrackedMinutes)}
              </span>
            </div>

            {/* Quick manual logging presets */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Quick Log Presets</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleLogManualTime(15)}
                  className="py-2.5 rounded-xl border border-slate-200 hover:border-[#c2410c]/30 hover:bg-[#c2410c]/[0.02] text-xs font-bold text-slate-600 hover:text-[#c2410c] transition cursor-pointer"
                >
                  +15m
                </button>
                <button
                  onClick={() => handleLogManualTime(30)}
                  className="py-2.5 rounded-xl border border-slate-200 hover:border-[#c2410c]/30 hover:bg-[#c2410c]/[0.02] text-xs font-bold text-slate-600 hover:text-[#c2410c] transition cursor-pointer"
                >
                  +30m
                </button>
                <button
                  onClick={() => handleLogManualTime(60)}
                  className="py-2.5 rounded-xl border border-slate-200 hover:border-[#c2410c]/30 hover:bg-[#c2410c]/[0.02] text-xs font-bold text-slate-600 hover:text-[#c2410c] transition cursor-pointer"
                >
                  +1h
                </button>
              </div>
            </div>

            {/* Custom Manual log form */}
            <form onSubmit={handleCustomTimeLog} className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Log Custom Duration</span>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Hours"
                  min="0"
                  value={logHours}
                  onChange={(e) => setLogHours(e.target.value)}
                  className="glass-input text-xs font-bold p-3 rounded-2xl w-full text-slate-700"
                />
                <input
                  type="number"
                  placeholder="Minutes"
                  min="0"
                  max="59"
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(e.target.value)}
                  className="glass-input text-xs font-bold p-3 rounded-2xl w-full text-slate-700"
                />
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold px-5 rounded-2xl transition cursor-pointer"
                >
                  Log
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-100 pt-4 mt-2 flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete this task?')) {
                onDeleteCard(card.id);
                onClose();
              }
            }}
            className="flex items-center gap-2 text-slate-400 hover:text-red-600 hover:bg-red-50/50 p-2 rounded-xl transition cursor-pointer text-xs font-bold"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Task</span>
          </button>

          <button
            onClick={() => {
              handleSave();
              onClose();
            }}
            className="bg-[#c2410c] hover:bg-[#a1350a] text-white text-xs font-extrabold px-6 py-3 rounded-xl transition cursor-pointer"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
