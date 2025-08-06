import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, Circle, BookOpen, Code, TrendingUp, Heart, Coffee, Brain, Dumbbell, Book, Droplets, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MotivationalMessage from "./motivational-message";
import RewardSystem from "./reward-system";

interface Task {
  id: string;
  title: string;
  points: number;
  completed: boolean;
  icon: any;
  emoji: string;
}

interface DailyTasksSectionProps {
  userId: string;
  selectedDate: Date;
}

const DAILY_TASKS: Omit<Task, 'completed'>[] = [
  { id: 'study', title: '1 hour study', points: 10, icon: BookOpen, emoji: '📚' },
  { id: 'programming', title: '1 hour programming', points: 10, icon: Code, emoji: '🧑‍💻' },
  { id: 'trading', title: '3 hours trading/work', points: 10, icon: TrendingUp, emoji: '📈' },
  { id: 'prayers', title: 'Five daily prayers', points: 5, icon: Heart, emoji: '🙏' },
  { id: 'selfcare', title: '10 min self-care', points: 3, icon: Coffee, emoji: '☕' },
  { id: 'learning', title: '15 min learning something new', points: 5, icon: Brain, emoji: '🧠' },
  { id: 'exercise', title: '30 min exercise', points: 5, icon: Dumbbell, emoji: '🏃' },
  { id: 'quran', title: '10 min Quran reading', points: 3, icon: Book, emoji: '📖' },
  { id: 'coldshower', title: '10 min cold shower', points: 3, icon: Droplets, emoji: '🚿' },
];

const TOTAL_POSSIBLE_POINTS = DAILY_TASKS.reduce((sum, task) => sum + task.points, 0);

export default function DailyTasksSection({ userId, selectedDate }: DailyTasksSectionProps) {
  const queryClient = useQueryClient();
  const [motivationModal, setMotivationModal] = useState<{
    isOpen: boolean;
    taskTitle: string;
    points: number;
  }>({ isOpen: false, taskTitle: "", points: 0 });
  
  const [rewardModal, setRewardModal] = useState<{
    isOpen: boolean;
    points: number;
  }>({ isOpen: false, points: 0 });
  
  const [lastRewardPoints, setLastRewardPoints] = useState(0);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPoints, setNewTaskPoints] = useState(5);
  
  const dateStr = selectedDate.toISOString().split('T')[0];
  const isToday = selectedDate.toDateString() === new Date().toDateString();
  const isFutureDate = selectedDate > new Date();
  
  const { data: dailyTasks } = useQuery({
    queryKey: ['/api/daily-tasks', userId, dateStr],
    enabled: !!userId,
  });

  // Get custom tasks
  const { data: customTasks } = useQuery({
    queryKey: ['/api/manual-tasks', userId, dateStr],
    enabled: !!userId,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, completed, isCustom = false }: { taskId: string; completed: boolean; isCustom?: boolean }) => {
      if (isCustom) {
        // Handle custom tasks
        const currentCustomTasks = (customTasks as any)?.tasks || [];
        const updatedCustomTasks = currentCustomTasks.map((task: any) => 
          task.id === taskId ? { ...task, completed } : task
        );
        
        const response = await fetch(`/api/manual-tasks/${userId}/${dateStr}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tasks: updatedCustomTasks }),
        });
        if (!response.ok) throw new Error('Failed to update custom task');
        return response.json();
      } else {
        // Handle default tasks
        const currentTasks = (dailyTasks as any)?.tasks || {};
        const updatedTasks = { ...currentTasks, [taskId]: completed };
        
        // Calculate points for default tasks only
        const defaultPoints = DAILY_TASKS.reduce((sum, task) => {
          return sum + (updatedTasks[task.id] ? task.points : 0);
        }, 0);
        
        // Add custom task points
        const customTaskPoints = (customTasks as any)?.tasks?.reduce((sum: number, task: any) => {
          return sum + (task.completed ? task.points : 0);
        }, 0) || 0;
        
        const totalPoints = defaultPoints + customTaskPoints;
        
        const response = await fetch(`/api/daily-tasks/${userId}/${dateStr}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            tasks: updatedTasks, 
            pointsEarned: totalPoints,
            completed: false // Never fully completed with custom tasks
          }),
        });
        if (!response.ok) throw new Error('Failed to update task');
        return response.json();
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/daily-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/manual-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/habit-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['/api/weekly-tasks'] });
      
      // Show motivational message if task was completed
      if (variables.completed) {
        let task;
        if (variables.isCustom) {
          task = (customTasks as any)?.tasks?.find((t: any) => t.id === variables.taskId);
        } else {
          task = DAILY_TASKS.find(t => t.id === variables.taskId);
        }
        
        if (task) {
          setMotivationModal({
            isOpen: true,
            taskTitle: task.title,
            points: task.points
          });
        }
      }
    },
  });

  const addCustomTaskMutation = useMutation({
    mutationFn: async (newTask: { title: string; points: number }) => {
      const currentCustomTasks = (customTasks as any)?.tasks || [];
      const taskWithId = {
        id: `custom_${Date.now()}`,
        title: newTask.title,
        points: newTask.points,
        completed: false
      };
      
      const updatedTasks = [...currentCustomTasks, taskWithId];
      
      const response = await fetch(`/api/manual-tasks/${userId}/${dateStr}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: updatedTasks }),
      });
      if (!response.ok) throw new Error('Failed to add custom task');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/manual-tasks'] });
      setNewTaskTitle("");
      setNewTaskPoints(5);
      setShowAddTask(false);
    },
  });

  const deleteCustomTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const currentCustomTasks = (customTasks as any)?.tasks || [];
      const updatedTasks = currentCustomTasks.filter((task: any) => task.id !== taskId);
      
      const response = await fetch(`/api/manual-tasks/${userId}/${dateStr}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: updatedTasks }),
      });
      if (!response.ok) throw new Error('Failed to delete custom task');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/manual-tasks'] });
    },
  });

  const toggleTask = (taskId: string, isCustom = false) => {
    if (isCustom) {
      const task = (customTasks as any)?.tasks?.find((t: any) => t.id === taskId);
      if (task) {
        updateTaskMutation.mutate({ taskId, completed: !task.completed, isCustom: true });
      }
    } else {
      const task = DAILY_TASKS.find(t => t.id === taskId);
      if (task) {
        const currentCompleted = (dailyTasks as any)?.tasks?.[taskId] || false;
        updateTaskMutation.mutate({ taskId, completed: !currentCompleted, isCustom: false });
      }
    }
  };

  const tasks: Task[] = DAILY_TASKS.map(task => ({
    ...task,
    completed: (dailyTasks as any)?.tasks?.[task.id] || false
  }));

  const customTasksList = (customTasks as any)?.tasks || [];
  const allTasks = [...tasks, ...customTasksList];
  
  const completedTasks = allTasks.filter(task => task.completed).length;
  const customTaskPoints = customTasksList.reduce((sum: number, task: any) => sum + (task.completed ? task.points : 0), 0);
  const defaultTaskPoints = (dailyTasks as any)?.pointsEarned || 0;
  const totalPoints = defaultTaskPoints + customTaskPoints;
  const totalPossiblePoints = TOTAL_POSSIBLE_POINTS + customTasksList.reduce((sum: number, task: any) => sum + task.points, 0);
  const completionPercentage = totalPossiblePoints > 0 ? (totalPoints / totalPossiblePoints) * 100 : 0;
  
  // Reward system disabled per user request

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {isToday ? "Today's Habits" : `Habits for ${selectedDate.toLocaleDateString()}`}
          </h3>
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => setShowAddTask(!showAddTask)}
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Progress:</span>
              <span className="font-semibold text-primary">{completedTasks}</span>
              <span className="text-gray-400">/</span>
              <span className="text-gray-600 dark:text-gray-300">{allTasks.length}</span>
            </div>
          </div>
        </div>

        {showAddTask && (
          <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">إضافة مهمة جديدة</h4>
            <div className="space-y-3">
              <Input
                placeholder="اسم المهمة..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="text-sm"
              />
              <div className="flex items-center space-x-3">
                <Input
                  type="number"
                  min="1"
                  max="20"
                  value={newTaskPoints}
                  onChange={(e) => setNewTaskPoints(parseInt(e.target.value) || 5)}
                  className="w-20 text-sm"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">نقاط</span>
                <Button 
                  onClick={() => {
                    if (newTaskTitle.trim()) {
                      addCustomTaskMutation.mutate({ title: newTaskTitle.trim(), points: newTaskPoints });
                    }
                  }}
                  disabled={!newTaskTitle.trim() || addCustomTaskMutation.isPending}
                  size="sm"
                >
                  إضافة
                </Button>
                <Button 
                  onClick={() => setShowAddTask(false)}
                  variant="outline"
                  size="sm"
                >
                  إلغاء
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {/* Default Tasks */}
          {DAILY_TASKS.map((task) => {
            const isCompleted = (dailyTasks as any)?.tasks?.[task.id] || false;
            const IconComponent = task.icon;
            
            return (
              <div
                key={task.id}
                className={cn(
                  "flex items-center justify-between p-4 rounded-xl border transition-all duration-200 cursor-pointer hover:shadow-md",
                  isCompleted
                    ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                    : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600"
                )}
                onClick={() => toggleTask(task.id, false)}
              >
                <div className="flex items-center space-x-4">
                  <button
                    className={cn(
                      "p-2 rounded-full transition-colors",
                      isCompleted
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-400 dark:text-gray-500"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      <Circle className="h-6 w-6" />
                    )}
                  </button>
                  
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{task.emoji}</span>
                    <IconComponent className={cn(
                      "h-5 w-5",
                      isCompleted ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"
                    )} />
                  </div>
                  
                  <div>
                    <h4 className={cn(
                      "font-medium",
                      isCompleted 
                        ? "text-green-800 dark:text-green-200 line-through" 
                        : "text-gray-900 dark:text-white"
                    )}>
                      {task.title}
                    </h4>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={cn(
                    "text-sm font-semibold",
                    isCompleted ? "text-green-600" : "text-gray-400"
                  )}>
                    {isCompleted ? "+" : ""}{task.points} pts
                  </span>
                </div>
              </div>
            );
          })}

          {/* Custom Tasks */}
          {customTasksList.map((task: any) => (
            <div
              key={task.id}
              className={cn(
                "flex items-center justify-between p-4 rounded-xl border transition-all duration-200 cursor-pointer hover:shadow-md",
                task.completed
                  ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                  : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600"
              )}
              onClick={() => toggleTask(task.id, true)}
            >
              <div className="flex items-center space-x-4">
                <button
                  className={cn(
                    "p-2 rounded-full transition-colors",
                    task.completed
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-gray-400 dark:text-gray-500"
                  )}
                >
                  {task.completed ? (
                    <CheckCircle className="h-6 w-6" />
                  ) : (
                    <Circle className="h-6 w-6" />
                  )}
                </button>
                
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">⭐</span>
                </div>
                
                <div>
                  <h4 className={cn(
                    "font-medium",
                    task.completed 
                      ? "text-blue-800 dark:text-blue-200 line-through" 
                      : "text-gray-900 dark:text-white"
                  )}>
                    {task.title}
                  </h4>
                  <span className="text-xs text-gray-500 dark:text-gray-400">مهمة مخصصة</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCustomTaskMutation.mutate(task.id);
                  }}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <span className={cn(
                  "text-sm font-semibold",
                  task.completed ? "text-blue-600" : "text-gray-400"
                )}>
                  {task.completed ? "+" : ""}{task.points} pts
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Points Today:</span>
            <span className="text-lg font-bold text-primary">
              {totalPoints} / {totalPossiblePoints}
            </span>
          </div>
          

          
          <div className="mt-2 bg-gray-200 dark:bg-gray-700 rounded-full h-3 relative overflow-hidden">
            <div 
              className={cn(
                "rounded-full h-3 transition-all duration-500",
                totalPoints >= 40 ? "bg-gradient-to-r from-green-500 to-blue-500" : "bg-primary"
              )}
              style={{ width: `${completionPercentage}%` }}
            />
            {/* Reward threshold markers */}
            <div className="absolute top-0 left-0 w-full h-full">
              <div 
                className="absolute top-0 w-0.5 h-full bg-yellow-500" 
                style={{ left: `${(40 / TOTAL_POSSIBLE_POINTS) * 100}%` }}
              />
              <div 
                className="absolute top-0 w-0.5 h-full bg-orange-500" 
                style={{ left: `${(45 / TOTAL_POSSIBLE_POINTS) * 100}%` }}
              />
              <div 
                className="absolute top-0 w-0.5 h-full bg-red-500" 
                style={{ left: `${(50 / TOTAL_POSSIBLE_POINTS) * 100}%` }}
              />
            </div>
          </div>
          

        </div>
      </div>

      {isFutureDate && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            💡 يمكنك التخطيط مسبقاً بإضافة مهام للأيام القادمة
          </p>
        </div>
      )}
      
      <MotivationalMessage
        isOpen={motivationModal.isOpen}
        onClose={() => setMotivationModal({ isOpen: false, taskTitle: "", points: 0 })}
        taskTitle={motivationModal.taskTitle}
        points={motivationModal.points}
      />
      

    </div>
  );
}