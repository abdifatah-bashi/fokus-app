import React from 'react';
import { Home, BarChart2, Users, Archive, Plus, Trash2, Folder } from 'lucide-react';
import type { Board } from '../types';

interface SidebarProps {
  boards: Board[];
  activeBoardId: string;
  onSelectBoard: (boardId: string) => void;
  onCreateBoard: () => void;
  onDeleteBoard: (boardId: string) => void;
  onQuickCreateTask: () => void;
  currentTab: 'home' | 'analytics' | 'team' | 'archive';
  onSelectTab: (tab: 'home' | 'analytics' | 'team' | 'archive') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  boards,
  activeBoardId,
  onSelectBoard,
  onCreateBoard,
  onDeleteBoard,
  onQuickCreateTask,
  currentTab,
  onSelectTab,
}) => {
  return (
    <aside className="w-64 glass-sidebar h-screen flex flex-col justify-between p-6 shrink-0 z-10 select-none">
      <div className="flex flex-col gap-8">
        {/* Logo Section */}
        <div className="flex flex-col">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 m-0">Fokus</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Productivity Workspace</p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1.5">
          <button
            onClick={() => onSelectTab('home')}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
              currentTab === 'home'
                ? 'sidebar-link-active'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          {/* Boards Header */}
          <div className="mt-4 px-3 py-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>My Boards</span>
            <button
              onClick={onCreateBoard}
              className="p-1 rounded-md hover:bg-slate-200 hover:text-slate-700 transition cursor-pointer"
              title="Create new board"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Boards list */}
          <div className="flex flex-col gap-1 max-h-[220px] overflow-y-auto pr-1">
            {boards.length === 0 ? (
              <p className="text-xs text-slate-400 px-3.5 py-2 italic">No boards created</p>
            ) : (
              boards.map((board) => (
                <div
                  key={board.id}
                  className={`group flex items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium cursor-pointer transition-all duration-200 ${
                    activeBoardId === board.id && currentTab === 'home'
                      ? 'bg-slate-900/5 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  onClick={() => {
                    onSelectTab('home');
                    onSelectBoard(board.id);
                  }}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Folder className="w-4 h-4 shrink-0 text-slate-400" />
                    <span className="truncate">{board.name}</span>
                  </div>
                  {boards.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Are you sure you want to delete board "${board.name}"?`)) {
                          onDeleteBoard(board.id);
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-red-600 transition cursor-pointer"
                      title="Delete board"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Mock Pages */}
          <div className="mt-4 border-t border-slate-200/50 pt-4 flex flex-col gap-1.5">
            <button
              onClick={() => onSelectTab('analytics')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                currentTab === 'analytics'
                  ? 'sidebar-link-active'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Analytics</span>
              <span className="ml-auto text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-normal">Mock</span>
            </button>

            <button
              onClick={() => onSelectTab('team')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                currentTab === 'team'
                  ? 'sidebar-link-active'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Team</span>
              <span className="ml-auto text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-normal">Mock</span>
            </button>

            <button
              onClick={() => onSelectTab('archive')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                currentTab === 'archive'
                  ? 'sidebar-link-active'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Archive className="w-4 h-4" />
              <span>Archive</span>
              <span className="ml-auto text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-normal">Mock</span>
            </button>
          </div>
        </nav>
      </div>

      {/* New Task Action Button */}
      <button
        onClick={onQuickCreateTask}
        className="w-full bg-[#c2410c] hover:bg-[#a1350a] active:bg-[#802a07] text-white py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 shadow-md shadow-orange-950/10 hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[1px] flex items-center justify-center gap-2 cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>New Task</span>
      </button>
    </aside>
  );
};
