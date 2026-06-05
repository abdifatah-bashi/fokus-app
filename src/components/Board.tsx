import React, { useState } from 'react';
import { Plus, X, MoreHorizontal } from 'lucide-react';
import type { Card as CardType, Column } from '../types';
import { Card } from './Card';

interface BoardProps {
  columns: Column[];
  cards: CardType[];
  activeTimerCardId: string | null;
  onUpdateColumnTitle: (colId: string, newTitle: string) => void;
  onAddCard: (colId: string, title: string, tag: string) => void;
  onCardClick: (cardId: string) => void;
  onStartTimer: (cardId: string) => void;
  onDragStart: (e: React.DragEvent, cardId: string) => void;
  onDragOver: (e: React.DragEvent, colId: string) => void;
  onDrop: (e: React.DragEvent, colId: string) => void;
}

export const Board: React.FC<BoardProps> = ({
  columns,
  cards,
  activeTimerCardId,
  onUpdateColumnTitle,
  onAddCard,
  onCardClick,
  onStartTimer,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  // Column-specific state for inline task creators
  const [activeCreatorColId, setActiveCreatorColId] = useState<string | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardTag, setNewCardTag] = useState('STRATEGY');

  // Column renaming state
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [tempColTitle, setTempColTitle] = useState('');

  // Drag over column state to apply styles
  const [hoveredColId, setHoveredColId] = useState<string | null>(null);

  const handleStartRename = (col: Column) => {
    setEditingColId(col.id);
    setTempColTitle(col.title);
  };

  const handleSaveRename = (colId: string) => {
    if (tempColTitle.trim()) {
      onUpdateColumnTitle(colId, tempColTitle.trim().toUpperCase());
    }
    setEditingColId(null);
  };

  const handleKeyDownRename = (e: React.KeyboardEvent, colId: string) => {
    if (e.key === 'Enter') {
      handleSaveRename(colId);
    } else if (e.key === 'Escape') {
      setEditingColId(null);
    }
  };

  const handleCreateCard = (colId: string) => {
    if (newCardTitle.trim()) {
      onAddCard(colId, newCardTitle.trim(), newCardTag);
      setNewCardTitle('');
      setActiveCreatorColId(null);
    }
  };

  const handleKeyDownCreate = (e: React.KeyboardEvent, colId: string) => {
    if (e.key === 'Enter') {
      handleCreateCard(colId);
    }
  };

  const getColCards = (colId: string) => {
    return cards
      .filter((c) => c.columnId === colId)
      .sort((a, b) => a.order - b.order);
  };

  // Tag options to quick select in inline form
  const tagOptions = ['STRATEGY', 'DESIGN', 'DEVELOPMENT', 'MARKETING', 'CONCEPT'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start w-full min-h-[calc(100vh-160px)] pb-12">
      {columns.map((column) => {
        const colCards = getColCards(column.id);
        const isHovered = hoveredColId === column.id;

        return (
          <div
            key={column.id}
            onDragOver={(e) => {
              e.preventDefault(); // allow drop
              setHoveredColId(column.id);
              onDragOver(e, column.id);
            }}
            onDragLeave={() => {
              setHoveredColId(null);
            }}
            onDrop={(e) => {
              setHoveredColId(null);
              onDrop(e, column.id);
            }}
            className={`glass-panel p-5 rounded-3xl flex flex-col gap-4 min-h-[500px] transition-all duration-300 ${
              isHovered ? 'bg-slate-900/[0.04] scale-[1.005] ring-2 ring-[#c2410c]/10' : ''
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 max-w-[80%]">
                {editingColId === column.id ? (
                  <input
                    type="text"
                    value={tempColTitle}
                    onChange={(e) => setTempColTitle(e.target.value)}
                    onBlur={() => handleSaveRename(column.id)}
                    onKeyDown={(e) => handleKeyDownRename(e, column.id)}
                    className="glass-input font-bold text-sm tracking-wider uppercase px-2 py-0.5 rounded-lg w-full text-slate-800"
                    autoFocus
                  />
                ) : (
                  <h3
                    onDoubleClick={() => handleStartRename(column)}
                    className="font-extrabold text-[14px] text-slate-800 tracking-wider uppercase cursor-pointer hover:text-slate-900 flex items-center gap-1.5"
                    title="Double click to rename column"
                  >
                    {column.title}
                  </h3>
                )}
                <span className="text-[11px] font-bold text-slate-400 bg-slate-900/5 px-2 py-0.5 rounded-full select-none">
                  {colCards.length}
                </span>
              </div>
              <button className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-900/5 transition cursor-pointer">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Cards List container */}
            <div className="flex flex-col gap-3 min-h-[100px] overflow-y-auto max-h-[550px] pr-1">
              {colCards.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-200 rounded-2xl select-none">
                  <p className="text-xs font-semibold text-slate-400">Empty column</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Drag tasks here or click below to add</p>
                </div>
              ) : (
                colCards.map((card) => (
                  <Card
                    key={card.id}
                    card={card}
                    isActiveTimerCard={activeTimerCardId === card.id}
                    onCardClick={onCardClick}
                    onStartTimer={(e, cardId) => {
                      e.stopPropagation();
                      onStartTimer(cardId);
                    }}
                    onDragStart={onDragStart}
                  />
                ))
              )}
            </div>

            {/* Inline task creator */}
            {activeCreatorColId === column.id ? (
              <div className="glass-card p-3.5 rounded-2xl border border-[#c2410c]/20 flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Task title..."
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  onKeyDown={(e) => handleKeyDownCreate(e, column.id)}
                  className="glass-input text-xs font-semibold p-2.5 rounded-xl w-full text-slate-800"
                  autoFocus
                />
                
                <div className="flex items-center justify-between">
                  <select
                    value={newCardTag}
                    onChange={(e) => setNewCardTag(e.target.value)}
                    className="text-[10px] font-bold text-slate-600 bg-slate-100 border-none rounded-lg p-1.5 cursor-pointer outline-none hover:bg-slate-200 transition"
                  >
                    {tagOptions.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setActiveCreatorColId(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleCreateCard(column.id)}
                      className="bg-[#c2410c] hover:bg-[#a1350a] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  setActiveCreatorColId(column.id);
                  setNewCardTitle('');
                }}
                className="w-full flex items-center justify-center gap-1.5 py-3 border border-dashed border-slate-300 hover:border-[#c2410c]/40 rounded-2xl text-xs font-bold text-slate-500 hover:text-[#c2410c] hover:bg-[#c2410c]/[0.02] transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
