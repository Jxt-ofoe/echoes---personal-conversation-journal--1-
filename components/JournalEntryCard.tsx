
import React, { useState } from 'react';
import { JournalEntry } from '../types';
import { Trash2, Sparkles, Loader2, Quote, X, Check, Sun } from 'lucide-react';
import { getConversationReflection } from '../services/ai';

interface JournalEntryCardProps {
  entry: JournalEntry;
  onDelete: (id: string) => void;
  onUpdate: (entry: JournalEntry) => void;
}

const JournalEntryCard: React.FC<JournalEntryCardProps> = ({ entry, onDelete, onUpdate }) => {
  const [isReflecting, setIsReflecting] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const handleReflect = async () => {
    if (isReflecting || entry.reflection) return;
    setIsReflecting(true);
    try {
      const reflection = await getConversationReflection(entry);
      onUpdate({ ...entry, reflection });
    } catch (err) {
      console.error(err);
    } finally {
      setIsReflecting(false);
    }
  };

  const confirmDelete = () => {
    onDelete(entry.id);
    setIsConfirmingDelete(false);
  };

  const hasConversation = entry.myWords || entry.theirWords || (entry.person && entry.person !== "Me");

  return (
    <div className="group relative bg-white dark:bg-slate-800 rounded-2xl p-8 mb-8 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all duration-300">
      <div className="flex justify-between items-start mb-6">
        <div>
          <span className="text-sm font-medium text-slate-400 dark:text-slate-500 mb-1 block">{entry.date}</span>
          <h3 className="serif text-2xl text-slate-800 dark:text-slate-200 font-medium italic">
            {hasConversation ? `Memory with ${entry.person}` : "Today's Reflections"}
          </h3>
        </div>
        
        <div className="flex items-center">
          {isConfirmingDelete ? (
            <div className="flex items-center bg-red-50 dark:bg-red-900/20 rounded-full px-3 py-1 animate-in fade-in zoom-in duration-200">
              <span className="text-xs font-bold text-red-500 mr-3 uppercase tracking-wider">Delete?</span>
              <button
                onClick={confirmDelete}
                className="text-red-500 hover:text-red-700 transition-colors p-1 mr-1"
                title="Confirm delete"
              >
                <Check size={18} />
              </button>
              <button
                onClick={() => setIsConfirmingDelete(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
                title="Cancel"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsConfirmingDelete(true)}
              className="text-slate-300 dark:text-slate-600 hover:text-red-400 dark:hover:text-red-400 transition-colors p-2"
              title="Delete memory"
            >
              <Trash2 size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {entry.daySummary && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Sun size={14} className="text-amber-400" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">The Day</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg serif italic">
              {entry.daySummary}
            </p>
          </div>
        )}

        {hasConversation && (
          <div className="space-y-6 pt-4 border-t border-slate-50 dark:border-slate-700/50">
            <div className="flex gap-4">
              <div className="mt-1">
                <Quote size={24} className="text-slate-200 dark:text-slate-700 rotate-180" />
              </div>
              <div className="flex-1">
                <span className="block text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Me</span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed italic">
                  {entry.myWords || "..."}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="mt-1">
                <Quote size={24} className="text-slate-200 dark:text-slate-700" />
              </div>
              <div className="flex-1">
                <span className="block text-xs font-bold text-teal-400 uppercase tracking-widest mb-1">{entry.person}</span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {entry.theirWords || "..."}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {entry.photo && (
        <div className="mt-8 rounded-xl overflow-hidden border border-slate-50 dark:border-slate-700">
          <img src={entry.photo} alt="Journal memory" className="w-full h-auto max-h-[500px] object-cover" />
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {entry.reflection ? (
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 flex-1 border-l-4 border-indigo-200 dark:border-indigo-900 italic text-slate-500 dark:text-slate-400 text-sm">
            <div className="flex items-center gap-2 mb-1 text-indigo-400 font-medium not-italic uppercase text-[10px] tracking-widest">
              <Sparkles size={12} />
              Reflection
            </div>
            "{entry.reflection}"
          </div>
        ) : (
          <button
            onClick={handleReflect}
            disabled={isReflecting}
            className="flex items-center space-x-2 text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors text-sm font-medium"
          >
            {isReflecting ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Sparkles size={16} />
            )}
            <span>{isReflecting ? 'Processing...' : 'Private Reflection'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default JournalEntryCard;
