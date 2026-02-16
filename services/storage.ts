
import { JournalEntry } from '../types';

const STORAGE_KEY = 'echoes_journal_entries_v1';

export const storageService = {
  saveEntries: (entries: JournalEntry[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Failed to save to local storage:', error);
    }
  },

  loadEntries: (): JournalEntry[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      return JSON.parse(stored);
    } catch (error) {
      console.error('Failed to load from local storage:', error);
      return [];
    }
  }
};
