import { DailyTasks, HabitTracking, BeforeAfterEntry } from "@shared/schema";

const STORAGE_KEYS = {
  HABIT_TRACKING: 'habit-tracking',
  DAILY_TASKS: 'daily-tasks',
  BEFORE_AFTER: 'before-after-entries',
} as const;

export class LocalStorage {
  static setHabitTracking(userId: string, data: HabitTracking): void {
    const key = `${STORAGE_KEYS.HABIT_TRACKING}-${userId}`;
    localStorage.setItem(key, JSON.stringify(data));
  }

  static getHabitTracking(userId: string): HabitTracking | null {
    const key = `${STORAGE_KEYS.HABIT_TRACKING}-${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  static setDailyTasks(userId: string, date: string, data: DailyTasks): void {
    const key = `${STORAGE_KEYS.DAILY_TASKS}-${userId}-${date}`;
    localStorage.setItem(key, JSON.stringify(data));
  }

  static getDailyTasks(userId: string, date: string): DailyTasks | null {
    const key = `${STORAGE_KEYS.DAILY_TASKS}-${userId}-${date}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  static addBeforeAfterEntry(userId: string, entry: BeforeAfterEntry): void {
    const key = `${STORAGE_KEYS.BEFORE_AFTER}-${userId}`;
    const existing = localStorage.getItem(key);
    const entries: BeforeAfterEntry[] = existing ? JSON.parse(existing) : [];
    entries.push(entry);
    localStorage.setItem(key, JSON.stringify(entries));
  }

  static getBeforeAfterEntries(userId: string): BeforeAfterEntry[] {
    const key = `${STORAGE_KEYS.BEFORE_AFTER}-${userId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }
}
