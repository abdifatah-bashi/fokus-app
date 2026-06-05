export interface Card {
  id: string;
  columnId: string;
  title: string;
  description: string;
  timeTrackedMinutes: number;
  tag: string; // e.g. "STRATEGY", "DESIGN", "DEVELOPMENT", "MARKETING", "CONCEPT"
  order: number;
  createdAt: number;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

export interface Board {
  id: string;
  name: string;
  columns: Column[];
  cards: Card[];
}

export interface PomodoroSettings {
  workDuration: number; // in minutes
  breakDuration: number; // in minutes
  activeCardId: string | null;
}
