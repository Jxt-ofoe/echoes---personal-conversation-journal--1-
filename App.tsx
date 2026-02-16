
import React, { useState, useEffect } from 'react';
import { JournalEntry } from './types';
import { storageService } from './services/storage';
import JournalForm from './components/JournalForm';
import JournalEntryCard from './components/JournalEntryCard';
import { BookText, Search, Ghost, Moon, Sun } from 'lucide-react';

const App: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('echoes_theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Handle dark mode side effects
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('echoes_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('echoes_theme', 'light');
    }
  }, [darkMode]);

  // Load entries on mount
  useEffect(() => {
    const stored = storageService.loadEntries();
    setEntries(stored.sort((a, b) => b.timestamp - a.timestamp));
    setIsLoaded(true);
  }, []);

  // Save entries when state changes
  useEffect(() => {
    if (isLoaded) {
      storageService.saveEntries(entries);
    }
  }, [entries, isLoaded]);

  const handleAddEntry = (entry: JournalEntry) => {
    setEntries(prev => [entry, ...prev]);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleUpdateEntry = (updatedEntry: JournalEntry) => {
    setEntries(prev => prev.map(e => (e.id === updatedEntry.id ? updatedEntry : e)));
  };

  const filteredEntries = entries.filter(entry => 
    entry.person.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.myWords.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.theirWords.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (entry.daySummary && entry.daySummary.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#fcfcf9] dark:bg-slate-900 transition-colors duration-300 selection:bg-indigo-100 dark:selection:bg-indigo-900 pb-20">
      {/* Navigation / Header */}
      <header className="sticky top-0 z-10 bg-[#fcfcf9]/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BookText className="text-slate-800 dark:text-slate-200" size={24} />
            <h1 className="serif text-2xl font-semibold text-slate-800 dark:text-slate-200 tracking-tight">Echoes</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest hidden sm:block">
              Private Journal
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-12">
        {/* Intro */}
        <section className="mb-12 text-center sm:text-left">
          <h2 className="serif text-4xl text-slate-800 dark:text-slate-100 mb-4 leading-tight italic">Capture the threads of connection.</h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed max-w-xl">
            A quiet space for your days and dialogues. Stored securely on your device.
          </p>
        </section>

        {/* Form Section */}
        <JournalForm onSave={handleAddEntry} />

        {/* Timeline Section */}
        <div className="mt-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h3 className="serif text-3xl text-slate-800 dark:text-slate-200 font-medium italic">Timeline</h3>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600" size={18} />
              <input
                type="text"
                placeholder="Search memories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 dark:text-slate-200 rounded-full text-sm focus:ring-2 focus:ring-slate-100 dark:focus:ring-slate-700 outline-none w-full sm:w-64 transition-all shadow-sm"
              />
            </div>
          </div>

          {filteredEntries.length > 0 ? (
            <div className="space-y-4">
              {filteredEntries.map(entry => (
                <JournalEntryCard 
                  key={entry.id} 
                  entry={entry} 
                  onDelete={handleDeleteEntry}
                  onUpdate={handleUpdateEntry}
                />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 shadow-sm transition-colors duration-300">
              <Ghost className="mx-auto text-slate-100 dark:text-slate-800 mb-4" size={48} />
              <p className="text-slate-400 dark:text-slate-500 font-medium">
                {searchTerm ? "No memories match your search." : "No entries yet. Your timeline awaits."}
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-20 border-t border-slate-100 dark:border-slate-800 pt-12 pb-12 transition-colors duration-300">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="flex justify-center space-x-6 mb-4">
            <span className="h-1.5 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-full"></span>
            <span className="h-1.5 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-full"></span>
            <span className="h-1.5 w-1.5 bg-slate-200 dark:bg-slate-700 rounded-full"></span>
          </div>
          <p className="text-slate-400 dark:text-slate-500 text-xs uppercase tracking-[0.2em] font-medium">
            Local device storage • Offline ready
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
