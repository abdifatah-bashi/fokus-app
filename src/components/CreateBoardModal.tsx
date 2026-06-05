import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';

interface CreateBoardModalProps {
  onClose: () => void;
  onCreate: (name: string) => void;
}

export const CreateBoardModal: React.FC<CreateBoardModalProps> = ({
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Backdrop Closer */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      {/* Modal content */}
      <form
        onSubmit={handleSubmit}
        className="glass-modal w-full max-w-sm rounded-3xl p-6 relative z-10 flex flex-col gap-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#c2410c]">
            <FolderPlus className="w-5 h-5" />
            <h2 className="text-base font-extrabold text-slate-800 m-0">New Board</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Board Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-input text-sm font-semibold px-4 py-3 rounded-2xl w-full text-slate-800"
            placeholder="e.g. Work, Personal, Side Projects"
            autoFocus
            required
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-[#c2410c] hover:bg-[#a1350a] text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition cursor-pointer"
          >
            Create Board
          </button>
        </div>
      </form>
    </div>
  );
};
