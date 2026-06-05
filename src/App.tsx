import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Board } from './components/Board';
import { CardModal } from './components/CardModal';
import { CreateBoardModal } from './components/CreateBoardModal';
import { PomodoroTimer } from './components/PomodoroTimer';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Board as BoardType, Card as CardType } from './types';
import { BarChart3, Users, FolderArchive, ShieldCheck, Flame, Zap } from 'lucide-react';

const initialBoards: BoardType[] = [
  {
    id: 'board-work',
    name: 'Work Workspace',
    columns: [
      { id: 'col-1', title: 'TODO', order: 0 },
      { id: 'col-2', title: 'DOING', order: 1 },
      { id: 'col-3', title: 'DONE', order: 2 },
    ],
    cards: [
      {
        id: 'card-1',
        columnId: 'col-1',
        title: 'Brainstorm Features',
        description: 'Collaborate with product managers to outline core user workflows.',
        timeTrackedMinutes: 90,
        tag: 'STRATEGY',
        order: 0,
        createdAt: Date.now() - 3600000 * 24,
      },
      {
        id: 'card-2',
        columnId: 'col-1',
        title: 'User Flow Mapping',
        description: 'Map out the user onboarding flow and navigation tree.',
        timeTrackedMinutes: 45,
        tag: 'DESIGN',
        order: 1,
        createdAt: Date.now() - 3600000 * 18,
      },
      {
        id: 'card-3',
        columnId: 'col-2',
        title: 'Build React Prototype',
        description: 'Create a responsive, glassmorphic layout prototype using Tailwind CSS.',
        timeTrackedMinutes: 195,
        tag: 'DEVELOPMENT',
        order: 0,
        createdAt: Date.now() - 3600000 * 12,
      },
      {
        id: 'card-4',
        columnId: 'col-2',
        title: 'Competitor Analysis',
        description: 'Conduct design audits on similar task managers.',
        timeTrackedMinutes: 120,
        tag: 'MARKETING',
        order: 1,
        createdAt: Date.now() - 3600000 * 8,
      },
      {
        id: 'card-5',
        columnId: 'col-3',
        title: 'Brand Identity V1',
        description: 'Define typography, color palette, and premium aesthetics guidelines.',
        timeTrackedMinutes: 345,
        tag: 'CONCEPT',
        order: 0,
        createdAt: Date.now() - 3600000 * 4,
      },
    ],
  },
  {
    id: 'board-personal',
    name: 'Personal Space',
    columns: [
      { id: 'col-1', title: 'BACKLOG', order: 0 },
      { id: 'col-2', title: 'IN PROGRESS', order: 1 },
      { id: 'col-3', title: 'SHIPPED', order: 2 },
    ],
    cards: [
      {
        id: 'card-personal-1',
        columnId: 'col-1',
        title: 'Morning Workout Routine',
        description: 'Plan daily core strengthening and stretch routines.',
        timeTrackedMinutes: 30,
        tag: 'STRATEGY',
        order: 0,
        createdAt: Date.now(),
      },
      {
        id: 'card-personal-2',
        columnId: 'col-2',
        title: 'Read UX Design Book',
        description: 'Finish reading Chapters 3 and 4 of "Refactoring UI".',
        timeTrackedMinutes: 65,
        tag: 'DESIGN',
        order: 0,
        createdAt: Date.now() - 1200000,
      },
    ],
  },
];

function App() {
  const [boards, setBoards] = useLocalStorage<BoardType[]>('fokus-boards', initialBoards);
  const [activeBoardId, setActiveBoardId] = useLocalStorage<string>('fokus-active-board', initialBoards[0].id);
  const [currentTab, setCurrentTab] = useState<'home' | 'analytics' | 'team' | 'archive'>('home');

  // Modals
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [showCreateBoardModal, setShowCreateBoardModal] = useState(false);

  // Global Pomodoro Timer state
  const [timerWorkDuration, setTimerWorkDuration] = useLocalStorage<number>('fokus-timer-work', 25);
  const [timerBreakDuration, setTimerBreakDuration] = useLocalStorage<number>('fokus-timer-break', 5);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerTimeRemaining, setTimerTimeRemaining] = useState(timerWorkDuration * 60);
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');
  const [timerActiveCardId, setTimerActiveCardId] = useLocalStorage<string | null>('fokus-timer-active-card', null);

  const activeBoard = boards.find((b: BoardType) => b.id === activeBoardId) || boards[0];

  // Board CRUD operations
  const handleSelectBoard = (boardId: string) => {
    setActiveBoardId(boardId);
  };

  const handleCreateBoard = (name: string) => {
    const newBoard: BoardType = {
      id: `board-${Date.now()}`,
      name,
      columns: [
        { id: 'col-1', title: 'TODO', order: 0 },
        { id: 'col-2', title: 'DOING', order: 1 },
        { id: 'col-3', title: 'DONE', order: 2 },
      ],
      cards: [],
    };
    setBoards([...boards, newBoard]);
    setActiveBoardId(newBoard.id);
  };

  const handleDeleteBoard = (boardId: string) => {
    const nextBoards = boards.filter((b: BoardType) => b.id !== boardId);
    setBoards(nextBoards);
    if (activeBoardId === boardId && nextBoards.length > 0) {
      setActiveBoardId(nextBoards[0].id);
    }
  };

  const handleUpdateColumnTitle = (colId: string, newTitle: string) => {
    setBoards((prevBoards) =>
      prevBoards.map((b: BoardType) => {
        if (b.id !== activeBoardId) return b;
        return {
          ...b,
          columns: b.columns.map((c) => (c.id === colId ? { ...c, title: newTitle } : c)),
        };
      })
    );
  };

  // Card Operations
  const handleAddCard = (colId: string, title: string, tag: string) => {
    const newCard: CardType = {
      id: `card-${Date.now()}`,
      columnId: colId,
      title,
      description: '',
      timeTrackedMinutes: 0,
      tag,
      order: activeBoard.cards.filter((c: CardType) => c.columnId === colId).length,
      createdAt: Date.now(),
    };

    setBoards((prevBoards) =>
      prevBoards.map((b: BoardType) => {
        if (b.id !== activeBoardId) return b;
        return {
          ...b,
          cards: [...b.cards, newCard],
        };
      })
    );
  };

  const handleQuickCreateTask = () => {
    // Adds task to TODO column of active board
    handleAddCard('col-1', 'New Dynamic Task', 'STRATEGY');
    alert('Quick task added to TODO! Click on the card to edit its details.');
  };

  const handleUpdateCard = (updatedCard: CardType) => {
    setBoards((prevBoards) =>
      prevBoards.map((b: BoardType) => {
        if (b.id !== activeBoardId) return b;
        return {
          ...b,
          cards: b.cards.map((c: CardType) => (c.id === updatedCard.id ? updatedCard : c)),
        };
      })
    );
  };

  const handleDeleteCard = (cardId: string) => {
    setBoards((prevBoards) =>
      prevBoards.map((b: BoardType) => {
        if (b.id !== activeBoardId) return b;
        return {
          ...b,
          cards: b.cards.filter((c: CardType) => c.id !== cardId),
        };
      })
    );
    if (timerActiveCardId === cardId) {
      setTimerActiveCardId(null);
    }
  };

  // Time logging
  const handleLogTime = (cardId: string, minutes: number) => {
    setBoards((prevBoards) =>
      prevBoards.map((b: BoardType) => {
        return {
          ...b,
          cards: b.cards.map((c: CardType) => {
            if (c.id === cardId) {
              return {
                ...c,
                timeTrackedMinutes: c.timeTrackedMinutes + minutes,
              };
            }
            return c;
          }),
        };
      })
    );
  };

  const handleStartTimerFromCard = (cardId: string) => {
    setTimerActiveCardId(cardId);
    setTimerMode('work');
    setTimerTimeRemaining(timerWorkDuration * 60);
    setTimerRunning(true);
  };

  // Custom Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    e.dataTransfer.setData('text/plain', cardId);
  };

  const handleDragOver = (e: React.DragEvent, _colId: string) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetColId: string) => {
    const cardId = e.dataTransfer.getData('text/plain');
    if (!cardId) return;

    setBoards((prevBoards) =>
      prevBoards.map((b: BoardType) => {
        if (b.id !== activeBoardId) return b;

        const cardToMove = b.cards.find((c: CardType) => c.id === cardId);
        if (!cardToMove) return b;
        if (cardToMove.columnId === targetColId) return b;

        const otherCards = b.cards.filter((c: CardType) => c.id !== cardId);
        const colCards = otherCards.filter((c: CardType) => c.columnId === targetColId);
        const maxOrder = colCards.reduce((max: number, c: CardType) => Math.max(max, c.order), -1);

        const updatedCard = {
          ...cardToMove,
          columnId: targetColId,
          order: maxOrder + 1,
        };

        return {
          ...b,
          cards: [...otherCards, updatedCard],
        };
      })
    );
  };

  // Stats for active board
  const totalTasks = activeBoard.cards.length;
  const completedTasks = activeBoard.cards.filter((c: CardType) => c.columnId === 'col-3').length;
  const totalTimeSpent = activeBoard.cards.reduce((sum: number, c: CardType) => sum + c.timeTrackedMinutes, 0);

  return (
    <div className="flex min-h-screen bg-[#fafaf9] text-slate-800">
      {/* Left Sidebar */}
      <Sidebar
        boards={boards}
        activeBoardId={activeBoardId}
        onSelectBoard={handleSelectBoard}
        onCreateBoard={() => setShowCreateBoardModal(true)}
        onDeleteBoard={handleDeleteBoard}
        onQuickCreateTask={handleQuickCreateTask}
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto max-h-screen relative">
        {/* Header Bar */}
        <header className="flex items-center justify-between pb-6 border-b border-slate-100 mb-8">
          <div className="flex flex-col">
            <h2 className="text-xl font-extrabold text-slate-900 m-0 uppercase tracking-wide">
              {currentTab === 'home' ? activeBoard.name : `${currentTab} Workspace`}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {currentTab === 'home' 
                ? `${totalTasks} Active Tasks | ${completedTasks} Completed` 
                : `Productivity & deep work analytics`}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4">
            <div className="glass-card px-4 py-2 rounded-2xl flex items-center gap-2 border border-slate-200/50">
              <Zap className="w-4 h-4 text-[#c2410c]" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Focus Time</span>
                <span className="text-xs font-extrabold text-slate-800 mt-0.5">
                  {Math.floor(totalTimeSpent / 60)}h {totalTimeSpent % 60}m
                </span>
              </div>
            </div>
            <div className="glass-card px-4 py-2 rounded-2xl flex items-center gap-2 border border-slate-200/50">
              <Flame className="w-4 h-4 text-orange-500" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Streak</span>
                <span className="text-xs font-extrabold text-slate-800 mt-0.5">4 Days</span>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Selector Contents */}
        {currentTab === 'home' && (
          <Board
            columns={activeBoard.columns}
            cards={activeBoard.cards}
            activeTimerCardId={timerActiveCardId}
            onUpdateColumnTitle={handleUpdateColumnTitle}
            onAddCard={handleAddCard}
            onCardClick={setSelectedCardId}
            onStartTimer={handleStartTimerFromCard}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        )}

        {currentTab === 'analytics' && (
          <div className="flex flex-col gap-6">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-slate-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Productivity Score</span>
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-800">92%</span>
                  <span className="text-xs font-bold text-emerald-600">+4.5% vs last week</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-2 font-medium">
                  Your work ratio shows a solid progress spike in core coding tasks.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-slate-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Tasks</span>
                  <BarChart3 className="w-5 h-5 text-sky-500" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-800">{completedTasks}</span>
                  <span className="text-xs font-bold text-slate-500">out of {totalTasks} total</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-2 font-medium">
                  Tasks are transitioning from DOING to DONE at a stable velocity.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-slate-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Pomodoros</span>
                  <Flame className="w-5 h-5 text-[#c2410c]" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-800">18 Sessions</span>
                  <span className="text-xs font-bold text-[#c2410c]">Deep focus active</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-2 font-medium">
                  You logged average work cycles of 4.5 hours per day this workspace cycle.
                </p>
              </div>
            </div>

            {/* Custom SVG Graph */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-100 flex flex-col gap-4">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">Daily Focus Hours</h3>
              <div className="h-64 w-full flex items-end justify-between gap-4 pt-8">
                {[
                  { day: 'Mon', hrs: 3.5 },
                  { day: 'Tue', hrs: 5.0 },
                  { day: 'Wed', hrs: 4.2 },
                  { day: 'Thu', hrs: 6.5 },
                  { day: 'Fri', hrs: 5.5 },
                  { day: 'Sat', hrs: 2.0 },
                  { day: 'Sun', hrs: 1.5 },
                ].map((d, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <div className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.hrs}h
                    </div>
                    <div 
                      className="w-full bg-[#c2410c]/10 group-hover:bg-[#c2410c]/30 rounded-xl transition-all duration-300 relative overflow-hidden"
                      style={{ height: `${(d.hrs / 8) * 100}%` }}
                    >
                      <div className="absolute inset-x-0 bottom-0 bg-[#c2410c] h-full transition-transform origin-bottom duration-500" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentTab === 'team' && (
          <div className="glass-panel p-6 rounded-3xl border border-slate-100 flex flex-col gap-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <Users className="w-5 h-5 text-indigo-500" />
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">Workspace Collaboration</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: 'Abdi (You)', role: 'Workspace Owner', status: 'Deep Focus', statusColor: 'bg-[#c2410c] pulse-timer', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80' },
                { name: 'Jessica Miller', role: 'UI/UX Designer', status: 'On Break', statusColor: 'bg-emerald-500', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80' },
                { name: 'Marcus Chen', role: 'Frontend Engineer', status: 'Offline', statusColor: 'bg-slate-300', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=80&h=80&q=80' },
              ].map((member, idx) => (
                <div key={idx} className="glass-card p-5 rounded-2xl border border-slate-100 flex flex-col gap-4 items-center text-center">
                  <div className="relative">
                    <img src={member.avatar} alt={member.name} className="w-16 h-16 rounded-full border-2 border-white shadow-md" />
                    <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${member.statusColor}`} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-800">{member.name}</h4>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">{member.role}</p>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-900/5 px-3 py-1 rounded-full">
                    {member.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentTab === 'archive' && (
          <div className="glass-panel p-6 rounded-3xl border border-slate-100 flex flex-col gap-4">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <FolderArchive className="w-5 h-5 text-slate-500" />
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">Archived Tasks</h3>
            </div>
            <div className="flex flex-col items-center justify-center py-20">
              <FolderArchive className="w-12 h-12 text-slate-300 stroke-[1.5]" />
              <p className="text-sm font-bold text-slate-400 mt-3">Archive is empty</p>
              <p className="text-xs text-slate-400 mt-1">Completed items logged on boards remain active for history.</p>
            </div>
          </div>
        )}

        {/* Global floating Pomodoro timer widget */}
        <PomodoroTimer
          cards={activeBoard.cards}
          activeCardId={timerActiveCardId}
          onSelectActiveCard={setTimerActiveCardId}
          onLogTime={handleLogTime}
          isRunning={timerRunning}
          setIsRunning={setTimerRunning}
          timeRemaining={timerTimeRemaining}
          setTimeRemaining={setTimerTimeRemaining}
          mode={timerMode}
          setMode={setTimerMode}
          workDuration={timerWorkDuration}
          setWorkDuration={setTimerWorkDuration}
          breakDuration={timerBreakDuration}
          setBreakDuration={setTimerBreakDuration}
        />
      </main>

      {/* Card Details & Time Logging Modal */}
      {selectedCardId && (
        <CardModal
          card={activeBoard.cards.find((c: CardType) => c.id === selectedCardId)!}
          columns={activeBoard.columns}
          onClose={() => setSelectedCardId(null)}
          onUpdateCard={handleUpdateCard}
          onDeleteCard={handleDeleteCard}
        />
      )}

      {/* Create Board Modal */}
      {showCreateBoardModal && (
        <CreateBoardModal
          onClose={() => setShowCreateBoardModal(false)}
          onCreate={handleCreateBoard}
        />
      )}
    </div>
  );
}

export default App;
