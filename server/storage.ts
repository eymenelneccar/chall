import { type User, type InsertUser, type HabitTracking, type InsertHabitTracking, type DailyTasks, type InsertDailyTasks, type BeforeAfterEntry, type InsertBeforeAfterEntry, type Achievement, type InsertAchievement } from "@shared/schema";
import { randomUUID } from "crypto";
// Use in-memory storage instead of database

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getHabitTracking(userId: string): Promise<HabitTracking | undefined>;
  createHabitTracking(tracking: InsertHabitTracking): Promise<HabitTracking>;
  updateHabitTracking(userId: string, tracking: Partial<HabitTracking>): Promise<HabitTracking>;

  getDailyTasks(userId: string, date: string): Promise<DailyTasks | undefined>;
  createDailyTasks(tasks: InsertDailyTasks): Promise<DailyTasks>;
  updateDailyTasks(userId: string, date: string, tasks: Partial<DailyTasks>): Promise<DailyTasks>;
  getWeeklyTasks(userId: string, startDate: string, endDate: string): Promise<DailyTasks[]>;

  getBeforeAfterEntries(userId: string): Promise<BeforeAfterEntry[]>;
  createBeforeAfterEntry(entry: InsertBeforeAfterEntry): Promise<BeforeAfterEntry>;

  getAchievements(userId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  // Manual Tasks
  getManualTasks(userId: string, date: string): Promise<any | null>;
  updateManualTasks(userId: string, date: string, data: { tasks: any[], totalPoints: number }): Promise<any | null>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private habitTracking: Map<string, HabitTracking>;
  private dailyTasks: Map<string, DailyTasks>;
  private beforeAfterEntries: Map<string, BeforeAfterEntry>;
  private achievements: Map<string, Achievement>;
  private manualTasks: Map<string, any>;

  constructor() {
    this.users = new Map();
    this.habitTracking = new Map();
    this.dailyTasks = new Map();
    this.beforeAfterEntries = new Map();
    this.achievements = new Map();
    this.manualTasks = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getHabitTracking(userId: string): Promise<HabitTracking | undefined> {
    return Array.from(this.habitTracking.values()).find(
      (tracking) => tracking.userId === userId,
    );
  }

  async createHabitTracking(tracking: InsertHabitTracking): Promise<HabitTracking> {
    const id = randomUUID();
    const habitTrack: HabitTracking = { 
      id,
      userId: tracking.userId,
      challengeStartDate: tracking.challengeStartDate,
      currentDay: tracking.currentDay ?? 1,
      totalPoints: tracking.totalPoints ?? 0,
      currentLevel: tracking.currentLevel ?? 1,
      currentStreak: tracking.currentStreak ?? 0,
      longestStreak: tracking.longestStreak ?? 0,
      rewardsEarned: tracking.rewardsEarned ?? 0,
    };
    this.habitTracking.set(id, habitTrack);
    return habitTrack;
  }

  async updateHabitTracking(userId: string, updates: Partial<HabitTracking>): Promise<HabitTracking> {
    const existing = await this.getHabitTracking(userId);
    if (!existing) {
      throw new Error("Habit tracking not found");
    }
    const updated = { ...existing, ...updates };
    this.habitTracking.set(existing.id, updated);
    return updated;
  }

  async getDailyTasks(userId: string, date: string): Promise<DailyTasks | undefined> {
    return Array.from(this.dailyTasks.values()).find(
      (tasks) => tasks.userId === userId && tasks.date.toISOString().split('T')[0] === date,
    );
  }

  async createDailyTasks(tasks: InsertDailyTasks): Promise<DailyTasks> {
    const id = randomUUID();
    const dailyTask: DailyTasks = { 
      id,
      userId: tasks.userId,
      date: tasks.date,
      tasks: tasks.tasks,
      pointsEarned: tasks.pointsEarned ?? 0,
      completed: tasks.completed ?? false,
    };
    this.dailyTasks.set(id, dailyTask);
    return dailyTask;
  }

  async updateDailyTasks(userId: string, date: string, updates: Partial<DailyTasks>): Promise<DailyTasks> {
    const existing = await this.getDailyTasks(userId, date);
    if (!existing) {
      throw new Error("Daily tasks not found");
    }
    const updated = { ...existing, ...updates };
    this.dailyTasks.set(existing.id, updated);
    return updated;
  }

  async getWeeklyTasks(userId: string, startDate: string, endDate: string): Promise<DailyTasks[]> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    return Array.from(this.dailyTasks.values()).filter(
      (tasks) => {
        const taskDate = new Date(tasks.date);
        return tasks.userId === userId && taskDate >= start && taskDate <= end;
      }
    );
  }

  async getBeforeAfterEntries(userId: string): Promise<BeforeAfterEntry[]> {
    return Array.from(this.beforeAfterEntries.values())
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => a.day - b.day);
  }

  async createBeforeAfterEntry(entry: InsertBeforeAfterEntry): Promise<BeforeAfterEntry> {
    const id = randomUUID();
    const beforeAfter: BeforeAfterEntry = { 
      id,
      userId: entry.userId,
      day: entry.day,
      date: entry.date,
      photo: entry.photo ?? null,
      mentalState: entry.mentalState,
      energyLevel: entry.energyLevel,
      notes: entry.notes,
    };
    this.beforeAfterEntries.set(id, beforeAfter);
    return beforeAfter;
  }

  async getAchievements(userId: string): Promise<Achievement[]> {
    return Array.from(this.achievements.values())
      .filter((achievement) => achievement.userId === userId)
      .sort((a, b) => b.unlockedAt.getTime() - a.unlockedAt.getTime());
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const id = randomUUID();
    const ach: Achievement = { ...achievement, id };
    this.achievements.set(id, ach);
    return ach;
  }

  // Manual Tasks Methods (using memory)
  async getManualTasks(userId: string, date: string): Promise<any | null> {
    const key = `${userId}-${date}`;
    return this.manualTasks.get(key) || null;
  }

  async updateManualTasks(userId: string, date: string, data: { tasks: any[], totalPoints: number }): Promise<any | null> {
    const key = `${userId}-${date}`;
    const task = {
      id: randomUUID(),
      userId,
      date,
      tasks: data.tasks,
      totalPoints: data.totalPoints,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.manualTasks.set(key, task);
    return task;
  }
}

export const memStorage = new MemStorage();
export const storage = memStorage;