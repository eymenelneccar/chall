import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const habitTracking = pgTable("habit_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  challengeStartDate: timestamp("challenge_start_date").notNull(),
  currentDay: integer("current_day").notNull().default(1),
  totalPoints: integer("total_points").notNull().default(0),
  currentLevel: integer("current_level").notNull().default(1),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  rewardsEarned: integer("rewards_earned").notNull().default(0),
});

export const dailyTasks = pgTable("daily_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: timestamp("date").notNull(),
  tasks: json("tasks").$type<{
    study: boolean;
    programming: boolean;
    trading: boolean;
    prayers: boolean;
    selfCare: boolean;
    learning: boolean;
    exercise: boolean;
    quran: boolean;
    coldShower: boolean;
  }>().notNull(),
  pointsEarned: integer("points_earned").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
});

export const beforeAfterEntries = pgTable("before_after_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  day: integer("day").notNull(),
  date: timestamp("date").notNull(),
  photo: text("photo"),
  mentalState: integer("mental_state").notNull(),
  energyLevel: integer("energy_level").notNull(),
  notes: text("notes").notNull(),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  achievementType: text("achievement_type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  unlockedAt: timestamp("unlocked_at").notNull(),
});

export const manualTasksTable = pgTable("manual_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: text("date").notNull(),
  tasks: json("tasks").$type<Array<{
    id: string;
    text: string;
    completed: boolean;
    points: number;
  }>>().notNull().default([]),
  totalPoints: integer("total_points").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertHabitTrackingSchema = createInsertSchema(habitTracking).omit({
  id: true,
});

export const insertDailyTasksSchema = createInsertSchema(dailyTasks).omit({
  id: true,
});

export const insertBeforeAfterEntrySchema = createInsertSchema(beforeAfterEntries).omit({
  id: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
});

// Table aliases for easier imports
export const usersTable = users;
export const habitTrackingTable = habitTracking;
export const dailyTasksTable = dailyTasks;
export const weeklyTasksTable = dailyTasks; // Using dailyTasks table for weekly queries
export const beforeAfterTable = beforeAfterEntries;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertHabitTracking = z.infer<typeof insertHabitTrackingSchema>;
export type HabitTracking = typeof habitTracking.$inferSelect;
export type InsertDailyTasks = z.infer<typeof insertDailyTasksSchema>;
export type DailyTasks = typeof dailyTasks.$inferSelect;
export type InsertBeforeAfterEntry = z.infer<typeof insertBeforeAfterEntrySchema>;
export type BeforeAfterEntry = typeof beforeAfterEntries.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;

export const TASK_POINTS = {
  study: 10,
  programming: 10,
  trading: 10,
  prayers: 5,
  selfCare: 3,
  learning: 5,
  exercise: 5,
  quran: 3,
  coldShower: 3,
} as const;

export const TOTAL_POSSIBLE_POINTS = Object.values(TASK_POINTS).reduce((sum, points) => sum + points, 0);