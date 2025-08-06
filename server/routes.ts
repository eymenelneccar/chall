import type { Express } from "express";
import { createServer, type Server } from "http";
import { memStorage as storage } from "./storage";
import { insertDailyTasksSchema, insertBeforeAfterEntrySchema, TASK_POINTS, TOTAL_POSSIBLE_POINTS } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize eymen user and tracking
  const eymenUser = await storage.createUser({ username: "eymen", password: "eymen123" });
  const challengeStartDate = new Date(2025, 7, 5); // August 5, 2025
  const today = new Date();
  const daysDiff = Math.floor((today.getTime() - challengeStartDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  await storage.createHabitTracking({
    userId: eymenUser.id,
    challengeStartDate,
    currentDay: Math.max(1, daysDiff),
    totalPoints: 1247,
    currentLevel: 5,
    currentStreak: 12,
    longestStreak: 15,
    rewardsEarned: 24,
  });

  // API Routes
  app.get("/api/user/eymen", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("eymen");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/habit-tracking/:userId", async (req, res) => {
    try {
      const tracking = await storage.getHabitTracking(req.params.userId);
      if (!tracking) {
        return res.status(404).json({ message: "Habit tracking not found" });
      }
      res.json(tracking);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/daily-tasks/:userId/:date", async (req, res) => {
    try {
      const tasks = await storage.getDailyTasks(req.params.userId, req.params.date);
      if (!tasks) {
        // Create default tasks for the day
        const defaultTasks = {
          userId: req.params.userId,
          date: new Date(req.params.date),
          tasks: {
            study: false,
            programming: false,
            trading: false,
            prayers: false,
            selfCare: false,
            learning: false,
            exercise: false,
            quran: false,
            coldShower: false,
          },
          pointsEarned: 0,
          completed: false,
        };
        const created = await storage.createDailyTasks(defaultTasks);
        return res.json(created);
      }
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/daily-tasks/:userId/:date", async (req, res) => {
    try {
      const validation = insertDailyTasksSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request body" });
      }

      const data = validation.data;
      let pointsEarned = 0;
      
      if (data.tasks) {
        Object.entries(data.tasks).forEach(([task, completed]) => {
          if (completed && task in TASK_POINTS) {
            pointsEarned += TASK_POINTS[task as keyof typeof TASK_POINTS];
          }
        });
      }

      const updateData = {
        ...data,
        pointsEarned,
        completed: pointsEarned === TOTAL_POSSIBLE_POINTS,
      };

      const updated = await storage.updateDailyTasks(req.params.userId, req.params.date, updateData);
      
      // Update habit tracking with new points and rewards
      const tracking = await storage.getHabitTracking(req.params.userId);
      if (tracking) {
        const oldPoints = updated.pointsEarned - pointsEarned;
        const pointsDiff = pointsEarned - oldPoints;
        const newTotalPoints = tracking.totalPoints + pointsDiff;
        
        // Calculate new rewards earned (every 50 points = 1 reward)
        const oldRewards = Math.floor(tracking.totalPoints / 50);
        const newRewards = Math.floor(newTotalPoints / 50);
        const rewardsEarned = newRewards;
        
        await storage.updateHabitTracking(req.params.userId, {
          totalPoints: newTotalPoints,
          currentLevel: Math.floor(newTotalPoints / 200) + 1,
          rewardsEarned: rewardsEarned,
        });
      }

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/weekly-tasks/:userId/:startDate/:endDate", async (req, res) => {
    try {
      const tasks = await storage.getWeeklyTasks(
        req.params.userId,
        req.params.startDate,
        req.params.endDate
      );
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Manual tasks endpoints
  app.get("/api/manual-tasks/:userId/:date", async (req, res) => {
    try {
      const tasks = await storage.getManualTasks(req.params.userId, req.params.date);
      res.json(tasks || { tasks: [], totalPoints: 0 });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/manual-tasks/:userId/:date", async (req, res) => {
    try {
      const { tasks } = req.body;
      const totalPoints = tasks.reduce((sum: number, task: any) => 
        sum + (task.completed ? task.points : 0), 0
      );
      
      const updated = await storage.updateManualTasks(req.params.userId, req.params.date, {
        tasks,
        totalPoints,
      });
      
      // Update habit tracking with new points
      const tracking = await storage.getHabitTracking(req.params.userId);
      if (tracking) {
        const oldTasks = await storage.getManualTasks(req.params.userId, req.params.date);
        const oldPoints = oldTasks?.totalPoints || 0;
        const pointsDiff = totalPoints - oldPoints;
        const newTotalPoints = tracking.totalPoints + pointsDiff;
        
        const newRewards = Math.floor(newTotalPoints / 50);
        
        await storage.updateHabitTracking(req.params.userId, {
          totalPoints: newTotalPoints,
          currentLevel: Math.floor(newTotalPoints / 200) + 1,
          rewardsEarned: newRewards,
        });
      }

      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/before-after/:userId", async (req, res) => {
    try {
      const entries = await storage.getBeforeAfterEntries(req.params.userId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/before-after", async (req, res) => {
    try {
      const validation = insertBeforeAfterEntrySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request body" });
      }

      const entry = await storage.createBeforeAfterEntry(validation.data);
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/achievements/:userId", async (req, res) => {
    try {
      const achievements = await storage.getAchievements(req.params.userId);
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
