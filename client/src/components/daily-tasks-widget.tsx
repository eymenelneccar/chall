import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Plus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface ManualTask {
  id: string;
  text: string;
  completed: boolean;
  points: number;
}

interface DailyTasksWidgetProps {
  userId: string;
}

export default function DailyTasksWidget({ userId }: DailyTasksWidgetProps) {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const dateStr = selectedDate.toISOString().split('T')[0];

  const { data: manualTasks, isLoading } = useQuery({
    queryKey: ['/api/manual-tasks', userId, dateStr],
    queryFn: async () => {
      try {
        const response = await apiRequest('GET', `/api/manual-tasks/${userId}/${dateStr}`);
        return response.json();
      } catch (error) {
        return { tasks: [], totalPoints: 0 };
      }
    },
    enabled: !!userId,
  });

  const updateTasksMutation = useMutation({
    mutationFn: async (tasks: ManualTask[]) => {
      const response = await apiRequest('PUT', `/api/manual-tasks/${userId}/${dateStr}`, { tasks });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/manual-tasks', userId, dateStr] });
      queryClient.invalidateQueries({ queryKey: ['/api/habit-tracking', userId] });
    },
  });

  const handleTaskToggle = (taskId: string) => {
    const tasks = manualTasks?.tasks || [];
    const updatedTasks = tasks.map((task: ManualTask) => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    updateTasksMutation.mutate(updatedTasks);
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
          <div className="space-y-2">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-8 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tasks = manualTasks?.tasks || [];
  const completedTasks = tasks.filter((task: any) => task.completed).length;
  const totalPoints = manualTasks?.totalPoints || 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Daily Tasks</h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {completedTasks}/{tasks.length}
        </span>
      </div>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">لا توجد مهام لهذا اليوم</p>
        ) : (
          tasks.map((task: any) => (
            <div key={task.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${task.completed ? 'bg-green-500' : 'bg-gray-300'}`} />
                <span className={`text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-700'}`}>
                  {task.title}
                </span>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${task.completed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                +{task.points}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600 dark:text-gray-400">Progress</span>
          <span className="font-semibold text-primary">
            {totalPoints} pts
          </span>
        </div>
        <div className="mt-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1">
          <div 
            className="bg-primary rounded-full h-1 transition-all" 
            style={{ width: `${tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
}