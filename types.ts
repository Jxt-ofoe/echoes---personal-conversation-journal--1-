
export interface JournalEntry {
  id: string;
  date: string;
  timestamp: number;
  person: string;
  myWords: string;
  theirWords: string;
  daySummary?: string; // New field for general journaling
  photo?: string; // Base64 encoded string
  reflection?: string; // Optional AI reflection
}

export type JournalAction = 
  | { type: 'ADD_ENTRY'; payload: JournalEntry }
  | { type: 'DELETE_ENTRY'; payload: string }
  | { type: 'UPDATE_ENTRY'; payload: JournalEntry }
  | { type: 'SET_ENTRIES'; payload: JournalEntry[] };
